import { useState } from 'react';
import { formatPrice, pricingData, toSimplified } from '../content/site';
import { Icon, consultationUrl } from './SiteShell';

export function FeeEstimate({ plans, copy, language }) {
  const [selected, setSelected] = useState(0);
  const [address, setAddress] = useState(false);
  const plan = plans[selected];
  const total = plan.price + (address ? pricingData.registeredAddress : 0);
  const t = (en, zh) => language === 'en' ? en : language === 'zh-Hans' ? toSimplified(zh) : zh;
  const topic = [plan.label, address && copy.priceAddress].filter(Boolean).join(' + ');
  return <section className="fee-estimate" aria-labelledby="estimate-title">
    <h2 id="estimate-title">{t('Estimate setup fees', '公司註冊費用試算')}</h2>
    <div className="estimate-plans" role="group" aria-label={t('Founder plan', '註冊方案')}>
      {plans.map((item, index) => <button type="button" key={item.to}
        aria-pressed={index === selected} onClick={() => setSelected(index)}>{item.label}</button>)}
    </div>
    <div className="estimate-row">
      <span>{t('Base fee', '基本收費')}</span><strong>{formatPrice(plan.price)}</strong>
    </div>
    <label className="estimate-row estimate-choice">
      <input type="checkbox" checked={address} onChange={e => setAddress(e.target.checked)} />
      <span>{copy.priceAddress}</span><strong>+ {formatPrice(pricingData.registeredAddress)}</strong>
    </label>
    <div className="estimate-total">
      <output aria-live="polite">{t('Estimated subtotal', '預計小計')}<strong>{formatPrice(total)}</strong></output>
      <a className="button" target="_blank" rel="noreferrer" href={consultationUrl(topic, language)}>
        <Icon name="chat" size={17} />{t('Request a quote', '查詢正式報價')}
      </a>
    </div>
    <p>{copy.priceDetails}</p>
  </section>;
}
