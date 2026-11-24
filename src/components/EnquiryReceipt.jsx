import { useRef, useState } from 'react';
import { contact } from '../content/site';
import { Icon } from './SiteShell';

const translations = {
  en: {
    submitted: 'Enquiry submitted.',
    label: 'Enquiry reference',
    note: 'Save this number so we can find your enquiry when you follow up.',
    copy: 'Copy reference',
    copied: 'Reference copied.',
    manual: 'The reference is selected. You can copy it now.',
    whatsapp: 'Follow up on WhatsApp',
    message: 'Hello, I’d like to follow up on my WINFO website enquiry. Reference',
  },
  'zh-Hant': {
    submitted: '查詢已送出。',
    label: '查詢編號',
    note: '請保留這個編號，方便我們在你跟進時查找原有查詢。',
    copy: '複製編號',
    copied: '已複製查詢編號。',
    manual: '已選取查詢編號，你可以手動複製。',
    whatsapp: '透過 WhatsApp 跟進',
    message: '你好，我想跟進在 WINFO 網站提交的查詢。編號',
  },
  'zh-Hans': {
    submitted: '咨询已提交。',
    label: '咨询编号',
    note: '请保留这个编号，方便我们在你跟进时查找原有咨询。',
    copy: '复制编号',
    copied: '已复制咨询编号。',
    manual: '已选中咨询编号，你可以手动复制。',
    whatsapp: '通过 WhatsApp 跟进',
    message: '你好，我想跟进在 WINFO 网站提交的咨询。编号',
  },
};

export function EnquiryReceipt({ reference, language, children }) {
  const copy = translations[language] || translations.en;
  const [feedback, setFeedback] = useState('');
  const input = useRef(null);
  const text = `${copy.message} ${reference}`;
  const followUpUrl = `${contact.whatsapp}?text=${encodeURIComponent(text)}`;

  async function copyReference() {
    try {
      await navigator.clipboard.writeText(reference);
      setFeedback('copied');
    } catch {
      input.current?.focus();
      input.current?.select();
      setFeedback('manual');
    }
  }

  return (
    <div className="enquiry-receipt">
      <p role="status">{copy.submitted}</p>
      <label className="enquiry-receipt-field">
        <span>{copy.label}</span>
        <input ref={input} readOnly value={reference} dir="ltr" spellCheck={false} />
      </label>
      <p>{copy.note}</p>
      <div className="form-success-actions">
        <a className="button" href={followUpUrl} target="_blank" rel="noreferrer">
          {copy.whatsapp}<Icon name="arrow" size={16} />
        </a>
        <button type="button" className="button button-secondary" onClick={copyReference}>{copy.copy}</button>
        {children}
      </div>
      {feedback && <p aria-live="polite">{copy[feedback]}</p>}
    </div>
  );
}
