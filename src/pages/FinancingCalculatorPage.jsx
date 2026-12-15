import { useState } from 'react';
import { consultationUrl, Icon } from '../components/SiteShell';
import { toSimplified } from '../content/site';
import { facilityLimit, maximumTermMonths, repaymentEstimate } from '../lib/financingCalculator';
import './financing-calculator.css';

const money = new Intl.NumberFormat('en-HK', { maximumFractionDigits: 0 });
const currency = amount => `HK$ ${money.format(amount)}`;
const terms = [12, 24, 36, 48, 60, 72, 84, 96, 108, maximumTermMonths];
const comparisonTerms = [36, 60, 84, maximumTermMonths];
const amountPresets = [500_000, 1_000_000, 2_000_000, 5_000_000];
const schemeUrl = {
  en: 'https://www.hkmc.com.hk/eng/our_business/sme_financing_guarantee_scheme.html',
  zh: 'https://www.hkmc.com.hk/chi/our_business/sme_financing_guarantee_scheme.html',
};

const applicationChecklist = [
  ['Operating history', '營運年期', 'Check your Hong Kong business registration and operating history. The 80% Guarantee Product generally requires at least one year of business operations in Hong Kong at application.', '查閱商業登記及香港營運紀錄。八成信貸擔保產品要求企業在遞交申請時已在香港營運最少一年。'],
  ['Business records', '財務及營運資料', 'Identify recent business bank statements, financial statements and evidence of trading activity to discuss with the lender.', '先整理近期公司銀行月結單、財務報表及營運證明，方便與貸款機構核對。'],
  ['Use of funds', '資金用途與還款', 'Write down your planned use of funds, required date and what the business can afford to repay each month.', '列明資金用途、預計用款日期，以及公司每月可承擔的還款額。'],
];

export function FinancingCalculatorPage({ language }) {
  const [amount, setAmount] = useState('2000000');
  const [rate, setRate] = useState('5.2');
  const [months, setMonths] = useState(60);
  const [copyStatus, setCopyStatus] = useState('');
  const english = language === 'en';
  const t = (en, zh) => english ? en : language === 'zh-Hans' ? toSimplified(zh) : zh;
  const estimate = repaymentEstimate(Number(amount), rate === '' ? NaN : Number(rate), months);
  const termLabel = term => t(term === 12 ? '1 year' : `${term / 12} years`, `${term / 12} 年`);
  const updateAmount = value => { setAmount(value); setCopyStatus(''); };
  const updateRate = value => { setRate(value); setCopyStatus(''); };
  const updateTerm = value => { setMonths(value); setCopyStatus(''); };
  const consult = consultationUrl(t('SME financing preparation', '中小企融資準備'), language);

  async function copyEstimate() {
    if (!estimate) return;
    const lines = [
      t('WINFO financing estimate', 'WINFO 企業融資試算'),
      t(`Loan amount ${currency(Number(amount))}`, `貸款金額 ${currency(Number(amount))}`),
      t(`Fixed annual rate ${rate}% · ${months} months`, `假設固定年利率 ${rate}% · ${months} 個月`),
      t(`Estimated monthly repayment ${currency(estimate.monthly)}`, `預計每月供款 ${currency(estimate.monthly)}`),
      t('Illustration only. Excludes guarantee and other fees.', '僅供試算，未計擔保費及其他費用。'),
    ];
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopyStatus(t('Estimate copied.', '已複製試算結果。'));
    } catch {
      setCopyStatus(t('Unable to copy. You can select and copy the displayed amounts.', '未能複製，可選取畫面上的金額手動複製。'));
    }
  }

  return <div className="financing-page">
    <section className="financing-hero">
      <div className="container">
        <p className="financing-kicker">{t('WINFO · Hong Kong SME financing', 'WINFO · 香港中小企融資')}</p>
        <h1>{t('Business financing calculator', '商業流動性與銀行融資計算器')}</h1>
        <p>{t('Enter the amount your business needs and compare monthly repayments at different terms before you speak to a lender.', '輸入公司所需資金，試算每月供款及利息，再比較不同還款年期。')}</p>
        <a href="#financing-estimate" className="financing-hero-link">{t('Calculate repayments', '開始試算')} <span aria-hidden="true">↓</span></a>
      </div>
    </section>

    <section className="container financing-main" id="financing-estimate" aria-labelledby="financing-estimate-title">
      <div className="financing-card financing-inputs">
        <h2 id="financing-estimate-title">{t('Repayment assumptions', '設定試算條件')}</h2>
        <p>{t('The starting values are editable examples.', '以下數字為可調整的示例。')}</p>

        <label htmlFor="financing-amount">{t('Loan amount', '貸款金額')}</label>
        <div className="financing-field"><span>HK$</span>
          <input id="financing-amount" type="number" inputMode="decimal" min="1" max={facilityLimit}
            value={amount} onChange={event => updateAmount(event.target.value)} />
        </div>
        <div className="financing-presets" role="group" aria-label={t('Example amounts', '常用試算金額')}>
          {amountPresets.map(value => <button key={value} type="button" aria-pressed={Number(amount) === value}
            onClick={() => updateAmount(String(value))}>{currency(value)}</button>)}
        </div>

        <div className="financing-input-grid">
          <div>
            <label htmlFor="financing-rate">{t('Assumed fixed annual rate', '假設固定年利率')}</label>
            <div className="financing-field"><input id="financing-rate" type="number" inputMode="decimal" min="0" max="100" step="0.1"
              value={rate} onChange={event => updateRate(event.target.value)} /><span>%</span></div>
          </div>
          <div>
            <label htmlFor="financing-term">{t('Repayment term', '還款年期')}</label>
            <select id="financing-term" value={months} onChange={event => updateTerm(Number(event.target.value))}>
              {terms.map(term => <option key={term} value={term}>{termLabel(term)}</option>)}
            </select>
          </div>
        </div>

        <p className="financing-note">{t('Use your lender’s nominal annual rate if available. Equal monthly principal-and-interest repayments are assumed. Guarantee and other fees are excluded.', '如已有銀行報價，可輸入銀行的名義年利率。按每月等額償還本息計算，未計擔保費及其他費用。')}</p>
      </div>

      <div className="financing-card financing-result">
        <h2>{t('Estimated monthly repayment', '預計每月供款')}</h2>
        <div aria-live="polite" aria-atomic="true">
          <p className="financing-number">{estimate ? currency(estimate.monthly) : '—'}</p>
          {estimate ? <>
            <p className="financing-caption">{termLabel(months)} · {rate}% {t('fixed rate assumed', '假設固定利率')}</p>
            <div className="financing-bar" aria-hidden="true"><span style={{ width: `${Number(amount) / estimate.total * 100}%` }} /></div>
            <dl>
              <div><dt>{t('Principal', '本金')}</dt><dd>{currency(Number(amount))}</dd></div>
              <div><dt>{t('Total interest', '總利息')}</dt><dd>{currency(estimate.interest)}</dd></div>
              <div><dt>{t('Total repayment', '總還款')}</dt><dd>{currency(estimate.total)}</dd></div>
            </dl>
          </> : <p>{t('Enter a loan amount from HK$1 to HK$18 million and a rate from 0% to 100%.', '請輸入 HK$1 至 HK$1,800 萬的貸款金額，以及 0% 至 100% 的年利率。')}</p>}
        </div>
        <button className="financing-copy" type="button" disabled={!estimate} onClick={copyEstimate}>{t('Copy estimate', '複製試算結果')}</button>
        {copyStatus && <p className="financing-caption" role="status">{copyStatus}</p>}
      </div>
    </section>

    <div className="container financing-lower">
      <section className="financing-card" aria-labelledby="financing-comparison-title">
        <h2 id="financing-comparison-title">{t('Compare repayment terms', '比較還款年期')}</h2>
        <p>{t('Compare monthly repayments and total interest using the same loan amount and rate.', '按同一貸款金額和年利率，比較每月供款和總利息。')}</p>
        <table className="financing-comparison">
          <thead><tr><th scope="col">{t('Term', '年期')}</th><th scope="col">{t('Per month', '每月供款')}</th><th scope="col">{t('Total interest', '總利息')}</th></tr></thead>
          <tbody>{comparisonTerms.map(term => {
            const result = estimate && repaymentEstimate(Number(amount), Number(rate), term);
            return <tr key={term} className={term === months ? 'is-selected' : undefined}>
              <th scope="row"><button type="button" aria-pressed={term === months} onClick={() => updateTerm(term)}>{termLabel(term)}</button></th>
              <td>{result ? currency(result.monthly) : '—'}</td>
              <td>{result ? currency(result.interest) : '—'}</td>
            </tr>;
          })}</tbody>
        </table>
      </section>

      <section className="financing-card financing-checklist" aria-labelledby="financing-checklist-title">
        <h2 id="financing-checklist-title">{t('Prepare for a lender conversation', '申請前先準備')}</h2>
        <p>{t('If you are exploring the 80% Guarantee Product, review the official criteria and prepare the following.', '如考慮八成信貸擔保產品，可先查閱官方條件，再準備以下資料。')}</p>
        <ul>{applicationChecklist.map(([en, zh, description, descriptionZh]) => <li key={en}>
          <strong>{t(en, zh)}</strong><span>{t(description, descriptionZh)}</span>
        </li>)}</ul>
        <a className="financing-source" href={english ? schemeUrl.en : schemeUrl.zh} target="_blank" rel="noreferrer">{t('Official HKMC scheme information', '香港按揭證券公司官方計劃資料')} ↗</a>
      </section>

      <section className="financing-advice">
        <div>
          <h2>{t('Discuss your financing preparation with WINFO', '想了解公司融資要準備甚麼？')}</h2>
          <p>{t('Estimates are illustrations, not offers or eligibility decisions. Lenders determine terms and eligibility. For the guarantee scheme, you can apply directly to a participating lender.', '試算供規劃參考。實際息率、費用、額度、年期及資格由貸款機構審核。八成信貸擔保產品可直接向參與貸款機構申請。')}</p>
        </div>
        <a className="button financing-whatsapp" href={consult} target="_blank" rel="noreferrer"><Icon name="chat" size={19} /> {t('WhatsApp WINFO', 'WhatsApp 查詢')}</a>
      </section>
    </div>
  </div>;
}
