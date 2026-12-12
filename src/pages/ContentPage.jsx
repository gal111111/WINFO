import { FeeEstimate } from '../components/FeeEstimate';
import { contact, formatPrice, getExtendedContent, getUi, pricingData, toSimplified } from '../content/site';
import { Icon, LinkButton, consultationUrl } from '../components/SiteShell';
import { SiteLink } from '../components/SiteLink';
import { Breadcrumb, Checklist, ConsultationPanel, ContactInquiry, FinalCta, HeroMedia, SectionHeading, TestimonialSection } from '../components/Sections';
import { contactEnquiryUrl, enquiryServiceFromSearch, enquiryServiceLabel } from '../lib/enquiryService';

const zh = (language, value) => (language === 'zh-Hans' ? toSimplified(value) : value);

const crumbs = {
  pricing: { en: 'Pricing', zh: '價格方案' },
  cases: { en: 'Engagement scenarios', zh: '案例方向' },
  about: { en: 'About WINFO', zh: '關於 WINFO' },
  contact: { en: 'Contact', zh: '聯絡我們' },
  maintenance: { en: 'Compliance and operations', zh: '合規與營運' },
  crossBorder: { en: 'Cross-border and technology landing', zh: '跨境與科技落地' },
};

const HERO_IMAGES = { about: '/about-office.jpg', cases: '/about-office.jpg', crossBorder: '/cross-border.jpg', maintenance: '/compliance-desk.jpg', contact: '/address-mail.jpg' };

const CONTENT_SERVICES = { maintenance: 'compliance', crossBorder: 'cross-border' };

export function ContentPage({ kind, navigate, language, search, homeNotice }) {
  const copy = getUi(language);
  const extended = getExtendedContent(language);
  const page = extended.pages[kind];
  const isPricing = kind === 'pricing';
  const isContact = kind === 'contact';
  const contentService = CONTENT_SERVICES[kind];
  const service = enquiryServiceFromSearch(search);
  const topicService = isContact ? service : contentService;
  let topic = page.label;
  if (topicService) topic = topicService === 'unsure' ? copy.initialConsultation : enquiryServiceLabel(copy, topicService);
  const crumb = language === 'en' ? crumbs[kind].en : crumbs[kind].zh;
  const heroImage = HERO_IMAGES[kind];

  if (isPricing) return <PricingPage navigate={navigate} language={language} page={page} copy={copy} homeNotice={homeNotice} />;

  return <>
    <section className={`detail-hero content-hero${heroImage ? ' has-media' : ''}`}>{heroImage && <HeroMedia image={heroImage} />}<div className="container">
      <Breadcrumb current={crumb} navigate={navigate} language={language} />
      <div className="content-hero-copy"><p className="hero-kicker">{page.label}</p><h1>{page.title}</h1><p>{page.lead}</p><div className="hero-actions"><a className="button" href={consultationUrl(topic, language)} target="_blank" rel="noreferrer">{isContact ? (language === 'en' ? 'Ask a professional adviser' : zh(language, '諮詢專業顧問')) : copy.freeConsultation} <Icon name="arrow" size={16} /></a></div></div>
    </div></section>
    <section className="section"><div className="container"><SectionHeading label={page.label} title={isPricing ? (language === 'en' ? 'Choose a conversation, not a generic package.' : zh(language, '先選一個對話方向\n不用硬套套餐')) : isContact ? (language === 'en' ? 'Start your business planning, wherever you are' : zh(language, '隨時隨地\n開展您的商業佈局')) : (language === 'en' ? 'A clear working framework.' : zh(language, '清楚的服務框架'))} text={isPricing ? page.note : isContact ? (language === 'en' ? 'Choose the contact route that suits you; a dedicated business adviser will support every step.' : zh(language, '依您的偏好選擇聯絡途徑，專業企業顧問將全程協助您每一步。')) : page.lead} />
      <div className={`content-card-grid ${isPricing ? 'pricing-grid' : ''}`}>{page.cards.map(([title, text, items]) => <article key={title}><span>{page.label}</span><h2>{title}</h2><p>{text}</p>{items && <Checklist dark items={items} />}{isContact && title.includes('WhatsApp') && <a className="inline-link" href={consultationUrl(topic, language)} target="_blank" rel="noreferrer">{copy.whatsappEnquiry} <Icon name="arrow" size={15} /></a>}{isContact && (title === 'Email' || title === '電郵' || title === '电邮' || title === '邮箱') && <a className="inline-link" href={`mailto:${contact.email}`}>{contact.email} <Icon name="arrow" size={15} /></a>}{isContact && (title === 'Hong Kong office' || title === '香港辦公室' || title === '香港办公室') && <a className="inline-link" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(text)}`} target="_blank" rel="noreferrer">{language === 'en' ? 'Open in Maps' : zh(language, '在地圖中查看')} <Icon name="arrow" size={15} /></a>}</article>)}</div>
      <p className="page-note">{page.note}</p></div></section>
    <TestimonialSection language={language} testimonials={extended.testimonials} compact />
    {isContact ? <>
      <ContactActions language={language} navigate={navigate} topic={topic} />
      <ContactInquiry language={language} service={service} topic={topic} onServiceChange={(next) => navigate(contactEnquiryUrl(next, search), { replace: true })} />
    </> : <ConsultationPanel language={language} navigate={navigate} topic={topic} enquiryService={contentService} documentsTarget={contentService ? null : contactEnquiryUrl()} documentsLabel={copy.enquiryCta} />}
    <FinalCta language={language} topic={topic} />
  </>;
}

function PricingPage({ navigate, language, page, copy, homeNotice }) {
  const isEnglish = language === 'en';
  const plans = [
    {
      label: copy.priceLocalLabel,
      price: pricingData.local,
      description: isEnglish
        ? 'For founders who are ready to prepare a Hong Kong company setup.'
        : '為準備成立香港公司的本地人士而設',
      items: isEnglish
        ? ['Company setup information preparation', 'Document preparation and filing coordination', 'Clear next-step guidance']
        : ['整理公司成立所需資料', '協調文件準備及提交', '清楚說明下一步安排'],
      to: '/company-registration/hong-kong-resident#registration-inquiry',
    },
    {
      label: copy.priceMainlandLabel,
      price: pricingData.mainland,
      description: isEnglish
        ? 'For mainland founders preparing documents for a Hong Kong company.'
        : '為準備跨境文件及成立香港公司的內地人士而設',
      items: isEnglish
        ? ['Cross-border document preparation guidance', 'Company setup and filing coordination', 'Clear document follow-up']
        : ['跨境文件準備方向', '協調公司成立及提交程序', '清楚跟進所需文件'],
      to: '/company-registration/mainland-resident#registration-inquiry',
    },
  ];
  const otherServices = isEnglish
    ? [['Annual compliance', 'Annual filing, renewal and ongoing operational support are scoped around your company’s actual position.', '/services/compliance'], ['BUD Fund support', 'Project eligibility, application preparation and coordination are quoted separately by scope.', '/bud-fund']]
    : [['年度合規與營運', '週年申報、續期及日常營運支援，會按公司實際情況釐清範圍', '/services/compliance'], ['BUD 申請支援', '項目資格、申請資料及協調工作，會按項目範圍另行報價', '/bud-fund']];

  return <>
    <section className="detail-hero content-hero pricing-hero"><div className="container">
      <Breadcrumb current={language === 'en' ? crumbs.pricing.en : crumbs.pricing.zh} navigate={navigate} language={language} />
      <div className="estimate-layout">
      <div className="pricing-hero-copy">
        <p className="hero-kicker">{page.label}</p>
        <h1>{isEnglish ? 'What will it cost to set up in Hong Kong?' : zh(language, '成立香港公司\n需要多少費用？')}</h1>
        <p>{isEnglish ? 'Choose a founder plan and see how a registered address changes the subtotal.' : zh(language, '選擇適合你的註冊方案，再按需要加選註冊地址及郵件代收，即可查看費用小計。')}</p>
        <div className="fee-jumps">
          <a href="#compare-fees">{isEnglish ? 'Compare setup plans' : zh(language, '比較成立方案')}<Icon name="arrow" size={16} /></a>
          <a href="#address-option">{copy.priceAddress}<Icon name="arrow" size={16} /></a>
        </div>
      </div>
      <FeeEstimate plans={plans} copy={copy} language={language} />
      </div>
    </div></section>
    {homeNotice}
    <section className="section pricing-plans" id="founder-plans"><div className="container">
      <SectionHeading title={isEnglish ? 'Company setup fees' : zh(language, '公司成立方案收費')} text={copy.priceDetails} />
      <div className="plan-grid">
        {plans.map(plan => <article className="plan-card" key={plan.to}>
          <h3>{plan.label}</h3>
          <strong className="fee-amount"><small>{pricingData.currency}</small>{plan.price.toLocaleString('en-HK')}</strong>
          <div className="fee-subtotal">
            <a href="#address-option">{isEnglish ? 'With address and mail handling' : zh(language, '連註冊地址及郵件代收')}</a>
            <b>{formatPrice(plan.price + pricingData.registeredAddress)}</b>
          </div>
          <p>{zh(language, plan.description)}</p>
          <Checklist dark items={zh(language, plan.items)} />
          <SiteLink to={plan.to} navigate={navigate} className="fee-enquiry" aria-label={`${copy.priceEnquiry} · ${plan.label}`}>
            {copy.priceEnquiry}<Icon name="arrow" size={17} />
          </SiteLink>
        </article>)}
      </div>
      <PlanComparison plans={plans} language={language} />
      <article className="address-addon-card" id="address-option"><div><span className="section-label">{copy.registeredAddressKicker}</span><h2>{copy.registeredAddressTitle}</h2><p>{copy.registeredAddressText}</p><div className="address-options"><span>{copy.registeredAddressItemOne}</span><span>{copy.registeredAddressItemTwo}</span></div></div><div><strong>{formatPrice(pricingData.registeredAddress)}</strong><p>{copy.registeredAddressNote}</p><LinkButton to="/company-registration/hong-kong-resident#registered-address" navigate={navigate} className="button button-secondary">{copy.registeredAddressCta}</LinkButton></div></article>
    </div></section>
    <section className="section other-services-section"><div className="container"><SectionHeading label={isEnglish ? 'Other business services' : zh(language, '其他企業服務')} title={isEnglish ? 'Support beyond company setup.' : zh(language, '公司成立之外\n我們也可以繼續支援')} text={isEnglish ? 'These services are scoped and quoted separately, so there is no confusion with the company setup plans above.' : zh(language, '以下服務會按實際範圍另行報價，不會與上述公司註冊方案混為一談')} /><div className="content-card-grid other-services-grid">{otherServices.map(([title, text, to]) => <article key={to}><span>{isEnglish ? 'By scope' : '按項目範圍'}</span><h2>{title}</h2><p>{text}</p><LinkButton to={to} navigate={navigate} className="inline-link">{isEnglish ? 'Explore the service' : '了解服務詳情'}</LinkButton></article>)}</div></div></section>
    <ConsultationPanel language={language} navigate={navigate} topic={page.label} documentsTarget="/contact#contact-enquiry" documentsLabel={copy.enquiryCta} />
    <FinalCta language={language} topic={page.label} />
  </>;
}

function PlanComparison({ plans, language }) {
  const english = language === 'en';
  const labels = english
    ? ['Compare the two founder plans', 'Plan details', 'Base fee', 'Preparation', 'Filing support', 'Follow-up']
    : zh(language, ['比較兩款公司成立方案', '方案內容', '基本收費', '資料準備', '申辦支援', '後續跟進']);
  const rows = [
    [labels[2], ...plans.map(plan => formatPrice(plan.price))],
    [english ? 'Subtotal with registered address and mail handling' : zh(language, '連註冊地址及郵件代收小計'),
      ...plans.map(plan => formatPrice(plan.price + pricingData.registeredAddress))],
    ...labels.slice(3).map((label, index) => [label, ...plans.map(plan => zh(language, plan.items[index]))]),
  ];

  return <details className="plan-comparison" open>
    <summary>{labels[0]} <Icon name="chevron" size={18} /></summary>
    <table id="compare-fees" aria-label={labels[0]}>
      <caption>{getUi(language).priceDetails}</caption>
      <thead>
        <tr><th scope="col">{labels[1]}</th>{plans.map(plan => <th scope="col" key={plan.to}>{plan.label}</th>)}</tr>
      </thead>
      <tbody>
        {rows.map(([label, ...values]) => <tr key={label}>
          <th scope="row">{label}</th>{values.map((value, index) => <td key={plans[index].to}>{value}</td>)}
        </tr>)}
      </tbody>
    </table>
  </details>;
}

function ContactActions({ language, navigate, topic }) {
  const copy = getUi(language);
  const isEn = language === 'en';
  const options = [
    {
      key: 'whatsapp',
      kicker: isEn ? 'Fastest route' : zh(language, '即時對話'),
      title: copy.whatsappEnquiry,
      text: isEn ? 'Tell us where you are on WhatsApp. We reply first with the service scope, what to prepare and the next step.' : zh(language, '在 WhatsApp 說說你的情況，我們會先回覆服務範圍、需要準備的資料和下一步'),
      cta: isEn ? 'Chat on WhatsApp' : zh(language, '在 WhatsApp 對話'),
      external: true,
      meta: contact.phone,
    },
    {
      key: 'form',
      kicker: isEn ? 'In your own time' : zh(language, '先整理資料'),
      title: isEn ? 'Fill in the enquiry form' : zh(language, '填寫查詢表'),
      text: isEn ? 'Share a few general details. We review them and reply through the contact method you provide.' : zh(language, '只需填寫一般資料，我們看過後會按你提供的聯絡方式回覆'),
      cta: isEn ? 'Go to the form' : zh(language, '填寫查詢表'),
      external: false,
      meta: isEn ? 'Do not include identity documents or bank records.' : zh(language, '請勿填寫身份證明或銀行文件'),
    },
  ];
  return <section className="section contact-choice" id="contact-choice"><div className="container">
    <SectionHeading label={isEn ? 'How to reach us' : zh(language, '聯絡方式')} title={isEn ? 'Talk now, or write it down first?' : zh(language, '想即時對話\n還是先整理好資料？')} text={isEn ? 'Both routes work. WhatsApp suits a quick question; the form suits sharing your background and timing in your own time.' : zh(language, '兩種都可以：WhatsApp 適合想盡快問清楚；查詢表適合先寫下背景和時間安排')} />
    <div className="choice-grid">{options.map((option) => <article className={`choice-card choice-${option.key}`} key={option.key}><span className="choice-kicker">{option.kicker}</span><h3>{option.title}</h3><p>{option.text}</p>{option.external ? <a className="button" href={consultationUrl(topic, language)} target="_blank" rel="noreferrer">{option.cta} <Icon name="arrow" size={16} /></a> : <LinkButton to="#contact-enquiry" navigate={navigate} className="button button-secondary">{option.cta}</LinkButton>}<small>{option.meta}</small></article>)}</div>
  </div></section>;
}
