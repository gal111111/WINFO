import test from 'node:test';
import assert from 'node:assert/strict';
import { createEnquiryReference, isEnquiryReference, isValidEnquiryContact, submitEnquiry } from '../src/lib/enquiry.js';
import { onRequestPost } from '../functions/api/enquiry.js';
import { initialWizardData, restoreWizardDraft, validateWizardStep, wizardEnquiryBrief } from '../src/features/company-registration/wizardModel.js';
import { wizardCopy } from '../src/features/company-registration/wizardContent.js';

test('a rejected provider acknowledgement cannot be displayed as success', async t => {
  for (const result of [{ ok: false }, { error: 'rejected' }, { errors: [{ message: 'invalid' }] }, { next: '' }, {}, null, []]) {
    t.mock.method(globalThis, 'fetch', async () => Response.json(result));
    await assert.rejects(submitEnquiry({}, { endpoint: '/api/enquiry' }), /not_confirmed/);
    t.mock.restoreAll();
  }
});

test('accepted provider responses preserve the notification payload and reply address', async t => {
  let body;
  t.mock.method(globalThis, 'fetch', async (_, request) => {
    body = JSON.parse(request.body);
    return Response.json({ ok: true });
  });
  const result = await submitEnquiry({ type: 'general', name: 'Sample', contact: 'qa@example.invalid', consent: true }, { endpoint: '/test' });
  assert.equal(result.ok, true);
  assert.equal(isEnquiryReference(result.reference), true);
  assert.equal(body['查詢編號'], result.reference);
  assert.ok(body.subject.includes(result.reference));
  assert.ok(!body.subject.includes('qa@example.invalid'));
  assert.equal(body['稱呼'], 'Sample');
  assert.equal(body._replyto, 'qa@example.invalid');
  assert.equal(body['同意私隱政策'], '是');
});

test('a retry keeps the same reference in the provider payload and receipt', async t => {
  const reference = createEnquiryReference();
  assert.notEqual(createEnquiryReference(), reference);
  const requests = [];
  t.mock.method(globalThis, 'fetch', async (_, { body }) => {
    requests.push(JSON.parse(body));
    return requests.length === 1
      ? Response.json({ error: 'temporary' }, { status: 503 })
      : Response.json({ next: 'https://formspree.io/thanks' });
  });
  const options = { endpoint: '/test', reference };
  await assert.rejects(submitEnquiry({ type: 'bud-eligibility' }, options), /delivery_failed/);
  const result = await submitEnquiry({ type: 'bud-eligibility' }, options);
  assert.equal(result.reference, reference);
  assert.deepEqual(requests.map(body => body['查詢編號']), [reference, reference]);
});

test('the site endpoint includes the same reference in the Resend email', async t => {
  let email;
  t.mock.method(globalThis, 'fetch', async (url, request) => {
    if (url === '/api/enquiry') {
      return onRequestPost({
        request: new Request('https://winfo.hk/api/enquiry', request),
        env: { RESEND_API_KEY: 'test', ENQUIRY_RECIPIENT: 'winfo@example.invalid', ENQUIRY_FROM_EMAIL: 'site@example.invalid' },
      });
    }
    assert.equal(url, 'https://api.resend.com/emails');
    email = JSON.parse(request.body);
    return Response.json({ id: 'test' });
  });
  const { reference } = await submitEnquiry({
    type: 'company-registration', name: 'QA', contact: 'qa@example.invalid',
    service: 'Company registration', consent: true, message: 'QA enquiry',
  }, { endpoint: '/api/enquiry' });
  assert.ok(email.subject.includes(reference));
  assert.ok(email.text.includes(reference));
  assert.ok(email.text.includes('QA enquiry'));
  assert.equal(email.reply_to, 'qa@example.invalid');
});

test('a stalled provider request settles with an error', async t => {
  t.mock.method(globalThis, 'fetch', (_, { signal }) => new Promise((resolve, reject) => {
    signal.addEventListener('abort', () => reject(new DOMException('Aborted', 'AbortError')));
  }));
  await assert.rejects(submitEnquiry({}, { endpoint: '/test', timeoutMs: 10 }), { name: 'AbortError' });
});

test('contact validation accepts international numbers and rejects empty or invalid answers', () => {
  for (const value of ['qa@example.invalid', '+852 6651 5286', '+86 138 0000 0000', '+44 (20) 7946-0958']) assert.equal(isValidEnquiryContact(value), true, value);
  for (const value of ['', '   ', 'not-a-contact', '123', '1234567890123456']) assert.equal(isValidEnquiryContact(value), false, value);
  assert.deepEqual(validateWizardStep(4, { name: ' ', contact: 'invalid', consent: false }), ['name', 'contact', 'consent']);
});

test('existing draft data is normalized before building the enquiry brief', () => {
  const restored = restoreWizardDraft(JSON.stringify({ companyNames: null, name: null, message: 42, needsAddress: 'false' }));
  assert.equal(restored.name, '');
  assert.equal(restored.message, '');
  assert.equal(restored.needsAddress, false);
  assert.equal(restored.companyNames.length, 3);
});

test('the brief retains complete answers in every supported language', () => {
  const data = { ...initialWizardData('mainland'), companyNames: ['Sample Trading', '', ''], business: 'Technology consulting', timing: 'within-month', existingCompany: 'no', needsBanking: true, name: 'QA Sample', contact: 'qa@example.invalid', message: '補充資料 '.repeat(400), consent: true };
  for (const copy of Object.values(wizardCopy)) {
    const brief = wizardEnquiryBrief(data, copy);
    for (const value of [data.companyNames[0], data.business, data.contact, data.message.trim(), copy.fields.needsBanking, copy.timings[data.timing]]) assert.ok(brief.includes(value));
  }
});
