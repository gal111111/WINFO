import test from 'node:test';
import assert from 'node:assert/strict';
import { contactEnquiryUrl, enquiryServiceFromSearch, enquiryServices } from '../src/lib/enquiryService.js';

test('service links keep the selected service through direct navigation', () => {
  for (const service of enquiryServices) {
    const url = new URL(contactEnquiryUrl(service), 'https://winfo.hk');
    assert.equal(url.pathname, '/contact/');
    assert.equal(url.hash, '#contact-enquiry');
    assert.equal(enquiryServiceFromSearch(url.search), service);
  }
});

test('generic and ambiguous links start without a specific service', () => {
  for (const query of ['', '?utm_source=newsletter', '?service=unknown', '?service=bud&service=compliance']) {
    assert.equal(enquiryServiceFromSearch(query), 'unsure');
  }
});

test('changing the service replaces the old value and preserves other parameters', () => {
  const query = '?utm_source=newsletter&service=bud&service=compliance';
  assert.equal(contactEnquiryUrl('science-park', query), '/contact/?utm_source=newsletter&service=science-park#contact-enquiry');
  assert.equal(contactEnquiryUrl('unsure', query), '/contact/?utm_source=newsletter#contact-enquiry');
});
