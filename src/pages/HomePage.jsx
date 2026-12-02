import { getContent, getExtendedContent, getUi, toSimplified } from '../content/site';
import { ServiceFinder } from '../components/ServiceFinder';
import { Icon, LinkButton, consultationUrl } from '../components/SiteShell';
import { FAQ, GoogleRatingSection, Reveal, SectionHeading, TestimonialSection } from '../components/Sections';
import './home-page.css';

const homeCopy = {
  en: {
    heroTitle: ['Set up in Hong Kong.', 'Plan your funding.'],
    heroText: 'Get help with Hong Kong company registration, ongoing compliance and bank financing applications. Start with the documents, costs and next steps that apply to you.',
    registrationAction: 'Explore company registration',
    financingAction: 'Explore business financing',
    servicesTitle: 'From setting up to growing your business',
    financingLink: 'Hong Kong business financing',
    financingTopic: 'Hong Kong business financing advisory',
    financingTitle: 'Prepare for a Hong Kong bank loan',
    financingText: 'Discuss how much working capital you need and when you need it. We help you compare financing options and organise supporting documents such as invoices, settlement reports and bank statements.',
    financingDecision: 'The bank decides whether to approve your application and sets the loan amount and terms.',
    consultationTitle: 'Speak with a WINFO adviser',
    consultationText: 'Tell us what you are working on and when you need help. We will explain the services, documents and fees relevant to your situation.',
    checklist: 'Company registration checklist',
    industries: [
      ['Cross-border e-commerce', 'Inventory, fulfilment and timing gaps between platform payouts.'],
      ['Construction and engineering', 'Project materials, payroll and cash flow between progress payments.'],
      ['Restaurants and catering', 'Fit-out, equipment and day-to-day operating expenses.'],
      ['Import and export trade', 'Supplier payments, stock and the timing of customer receipts.'],
    ],
  },
  'zh-Hant': {
    heroTitle: ['成立香港公司，', '籌備企業融資。'],
    heroText: '由香港公司註冊、秘書及合規，到銀行融資申請，WINFO 顧問協助你理清所需文件、費用同下一步。',
    registrationAction: '查看公司註冊方案',
    financingAction: '了解企業融資',
    servicesTitle: '從公司成立到業務拓展',
    financingLink: '香港企業融資顧問',
    financingTopic: '香港企業融資顧問服務',
    financingTitle: '準備香港銀行貸款申請',
    financingText: '先了解你需要幾多周轉資金、幾時需要，再協助你比較融資方案，整理發票、平台結算紀錄及銀行月結單等申請文件。',
    financingDecision: '是否獲批、貸款額及條款均由銀行決定。',
    consultationTitle: '同 WINFO 顧問傾一傾',
    consultationText: '話畀我哋知你想處理嘅事同預計時間，我哋會解釋適合嘅服務、所需文件同費用。',
    checklist: '公司註冊文件清單',
    industries: [
      ['跨境電商', '備貨、物流支出及平台回款週期的資金周轉。'],
      ['建築及工程', '材料、人手開支及工程分期收款之間的周轉。'],
      ['餐廳及餐飲', '裝修、設備及日常營運開支。'],
      ['進出口貿易', '供應商貨款、庫存及客戶賬期。'],
    ],
  },
};

export function HomePage({ navigate, language }) {
  const content = getContent(language);
  const extended = getExtendedContent(language);
  const copy = getUi(language);
  const localize = (value) => language === 'zh-Hans' ? toSimplified(value) : value;
  const home = homeCopy[language] || localize(homeCopy['zh-Hant']);
  const financingUrl = consultationUrl(home.financingTopic, language);
  const principles = language === 'en'
    ? [['Needs assessment and structure planning', 'Assess the nature of the business, operating scale and compliance requirements to match the most suitable corporate structure and statutory filing approach.'], ['Dedicated adviser follow-up and document review', 'A dedicated adviser manages the work end to end and rigorously reviews statutory documents and filing materials, so every submission meets regulatory requirements.'], ['Delivery and ongoing compliance follow-up', 'After documents are delivered and filed, we set out the compliance and operational milestones that follow, so the company keeps running on solid ground.']]
    : localize([['需求評估與架構規劃', '深度評估業務性質、營運規模與合規要件，精準匹配最適切的企業架構與法定申辦方案。'], ['專屬顧問跟進與文件審核', '指派專業顧問一對一全程跟進，嚴格覆核法定文件與申辦資料，確保每項提交均符合法規要求。'], ['交付與持續合規跟進', '完成文件交付及備案後，同步梳理後續合規與營運節點，確保企業在成立後持續穩健運作。']]);
  const process = language === 'en'
    ? [['01', 'Needs diagnosis', 'Analyse the business background, current position, timing and the decision that needs to be made'], ['02', 'Fee clarity', 'Set out the service scope, required documents, responsibilities and fees before work begins'], ['03', 'Documents and application handling', 'Coordinate information, signing, submission and important checkpoints in the agreed sequence'], ['04', 'Handover and ongoing support', 'Close the current work and organise the next compliance or growth step']]
    : localize([['01', '需求診斷', '剖析業務背景、現況、時間表，以及真正需要作出的決定'], ['02', '費用釐清', '在開始前說清服務範圍、所需文件、各方責任和費用'], ['03', '文件與申請處理', '按已確認的步驟協調資料、簽署、提交及重要節點'], ['04', '交付及持續支援', '完成目前工作後，整理後續合規或拓展的下一步']]);
  const faq = copy.homeFaq;
  const growLinks = language === 'en'
    ? [['Apply for the BUD Fund', '/bud-fund'], ['Audit, tax and company upkeep', '/services/compliance'], ['Cross-border and technology landing', '/services/cross-border']]
    : [[content.homeServices[1].title, '/bud-fund'], [content.homeServices[2].title, '/services/compliance'], [content.homeServices[3].title, '/services/cross-border']];

  const journeys = [
    {
      image: '/images/journey-start.webp',
      title: copy.journeyStartTitle,
      description: copy.journeyStartText,
      links: [
        [copy.journeyLocalLink, '/company-registration/hong-kong-resident'],
        [copy.journeyMainlandLink, '/company-registration/mainland-resident'],
      ],
    },
    {
      image: '/images/journey-grow.webp',
      title: copy.journeyGrowTitle,
      description: copy.journeyGrowText,
      links: [[home.financingLink, '#financing'], ...growLinks],
    },
  ];

  return <>
    <a className="skip-link" href="#main-content">{language === 'en' ? 'Skip to content' : localize('跳至主要內容')}</a>
    <section className="winfo-home-hero" aria-labelledby="winfo-home-title">
      <div className="container winfo-home-hero-inner">
        <div className="winfo-home-hero-copy">
          <p className="winfo-home-kicker">{copy.heroKicker}</p>
          <h1 id="winfo-home-title">{home.heroTitle.map((line) => <span key={line}>{line}</span>)}</h1>
          <p className="winfo-home-lead">{home.heroText}</p>
          <div className="winfo-home-actions">
            <a className="button winfo-home-primary" href="#services">{home.registrationAction}<Icon name="arrow" size={16} /></a>
            <a className="button winfo-home-secondary" href="#financing">{home.financingAction}<Icon name="arrow" size={16} /></a>
          </div>
        </div>
        <div className="winfo-home-hero-image">
          <img src="/images/winfo-home-advisory.webp" width="1280" height="960" alt="" fetchPriority="high" />
        </div>
      </div>
    </section>

    <div className="winfo-home-proof">
      <ul className="container">
        {copy.trust.map((item) => <li key={item}><Icon name="check" size={16} />{item}</li>)}
      </ul>
    </div>

    <section id="services" className="section winfo-home-services" aria-labelledby="winfo-services-title" tabIndex={-1}>
      <div className="container">
        <div className="winfo-home-section-heading">
          <p className="winfo-home-kicker">{copy.coreServices}</p>
          <h2 id="winfo-services-title">{home.servicesTitle}</h2>
        </div>
        <div className="winfo-home-journeys">
          {journeys.map(({ image, title, description, links }) => (
            <article className="winfo-home-journey" key={title}>
              <div className="winfo-home-journey-image"><img src={image} alt="" loading="lazy" /></div>
              <div className="winfo-home-journey-copy">
                <h3>{title}</h3>
                <p>{description}</p>
                <ul className="winfo-home-journey-links">
                  {links.map(([label, to]) => (
                    <li key={to}>
                      <a href={to} onClick={to === '#financing' ? undefined : (event) => {
                        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
                        event.preventDefault();
                        navigate(to);
                      }}>{label}<Icon name="arrow" size={17} /></a>
                    </li>
                  ))}
                </ul>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>

    <section id="financing" className="section winfo-home-financing" aria-labelledby="winfo-financing-title" tabIndex={-1}>
      <div className="container winfo-home-financing-layout">
        <div className="winfo-home-financing-copy">
          <p className="winfo-home-kicker">{home.financingLink}</p>
          <h2 id="winfo-financing-title">{home.financingTitle}</h2>
          <p>{home.financingText}</p>
          <a className="button winfo-home-financing-action" href={financingUrl} target="_blank" rel="noreferrer"><Icon name="chat" size={18} />{copy.whatsappEnquiry}</a>
          <p className="winfo-home-financing-note">{home.financingDecision}</p>
        </div>
        <ul className="winfo-home-industries">
          {home.industries.map(([title, text]) => <li key={title}><h3>{title}</h3><p>{text}</p></li>)}
        </ul>
      </div>
    </section>

    <ServiceFinder language={language} navigate={navigate} />

    <section id="why-winfo" className="section why-section"><div className="container"><SectionHeading label={copy.valueLabel} title={copy.valueTitle} /><div className="value-list">{principles.map(([title, text], index) => <Reveal className="value-item" key={title} delay={index * 80}><b>0{index + 1}</b><div><h3>{title}</h3><p>{text}</p></div></Reveal>)}</div></div></section>

    <section id="process" className="section process-section"><div className="container"><SectionHeading label={copy.collaboration} title={copy.processTitle} /><ol className="steps">{process.map(([number, title, text], index) => <Reveal as="li" key={number} delay={index * 80}><span>{number}</span><h3>{title}</h3><p>{text}</p></Reveal>)}</ol></div></section>

    <TestimonialSection language={language} testimonials={extended.testimonials} />
    <GoogleRatingSection language={language} />
    <FAQ items={faq} title={copy.homeFaqTitle} language={language} />
    <section id="consultation" className="consultation-panel winfo-home-consultation" aria-labelledby="winfo-consultation-title">
      <div className="container consultation-grid">
        <div>
          <h2 id="winfo-consultation-title">{home.consultationTitle}</h2>
          <p>{home.consultationText}</p>
        </div>
        <div className="winfo-home-contact-actions">
          <a className="button" href={consultationUrl(copy.initialConsultation, language)} target="_blank" rel="noreferrer"><Icon name="chat" size={18} />{copy.whatsappEnquiry}</a>
          <LinkButton to="/contact#contact-enquiry" navigate={navigate} className="button-secondary">{copy.enquiryCta}</LinkButton>
          <a className="winfo-home-checklist" href="/company-registration/hong-kong-resident#documents">{home.checklist}<Icon name="arrow" size={16} /></a>
          <small className="winfo-home-contact-note">{copy.noSensitive}</small>
        </div>
      </div>
    </section>
  </>;
}
