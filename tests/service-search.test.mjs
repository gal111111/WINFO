import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Converter } from 'opencc-js';
import { searchServices } from '../src/lib/serviceSearch.js';
import { serviceFinderCopy } from '../src/content/serviceFinder.js';
import { enquiryServices } from '../src/lib/enquiryService.js';

const pages = [
  { title: 'Audit', to: '/services/compliance' },
  { title: 'BUD Fund', to: '/bud-fund' },
  { title: 'Bookkeeping', to: '/services/compliance' },
  { title: 'Compare fees', to: '/pricing' },
];
test('service search normalises punctuation, full-width text and ranks the exact service first', () => {
  assert.deepEqual(searchServices(pages, 'ＢＵＤ fund'), [pages[1]]);
  assert.deepEqual(searchServices(pages, 'Book-keeping'), [pages[2]]);
  assert.deepEqual(searchServices(pages, '價錢'), [pages[3]]);
  assert.equal(searchServices(pages, '  ').length, 3);
  assert.deepEqual(searchServices(pages, 'unknown'), []);
});
test('the registration search prompt finds both founder plans across Chinese scripts', () => {
  const convert = Converter({ from: 'tw', to: 'cn' });
  const registration = [
    { title: 'Company setup for HK residents', to: '/company-registration/hong-kong-resident' },
    { title: 'Company setup for mainland founders', to: '/company-registration/mainland-resident' },
  ];
  for (const query of ['公司註冊', '香港公司注册', '香港開公司', '注册香港公司', 'company registration']) {
    assert.deepEqual(searchServices([...pages, ...registration], query, convert), registration, query);
  }
});
test('each checklist provides a specific enquiry topic and three unique prompts', () => {
  for (const content of Object.values(serviceFinderCopy)) {
    for (const option of content.options) {
      assert.ok(enquiryServices.includes(option.service));
      assert.equal(new Set(option.items).size, 3);
    }
  }
});
