import { getContent, getExtendedContent, getUi, toSimplified } from '../content/site';
import { ServiceFinder } from '../components/ServiceFinder';
import { SiteLink } from '../components/SiteLink';
import { Icon, LinkButton, consultationUrl } from '../components/SiteShell';
import { ConsultationPanel, FAQ, GoogleRatingSection, FinalCta, Reveal, SectionHeading, TestimonialSection } from '../components/Sections';

function ServiceJourney({ image, title, summary, links, navigate }) {
  return <Reveal as="article" className="journey">
    <div className="journey-intro">
      <div className="journey-body">
        <h3>{title}</h3>
        <p>{summary}</p>
      </div>
      <div className="journey-media">
        <picture>
          <source type="image/webp" srcSet={image.replace('.jpg', '.webp')} />
          <img src={image} alt="" loading="lazy" decoding="async" />
        </picture>
      </div>
    </div>
    <ul className="journey-links">
      {links.map(([label, to]) => <li key={to}>
        <SiteLink className="journey-link" to={to} navigate={navigate}>
          <span>{label}</span>
          <span className="journey-arrow"><Icon name="arrow" size={16} /></span>
        </SiteLink>
      </li>)}
    </ul>
  </Reveal>;
}

export function HomePage({ navigate, language }) {
  const content = getContent(language);
  const extended = getExtendedContent(language);
  const copy = getUi(language);
  const localize = (value) => language === 'zh-Hans' ? toSimplified(value) : value;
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

  const registrationLinks = [
    [copy.journeyLocalLink, '/company-registration/hong-kong-resident'],
    [copy.journeyMainlandLink, '/company-registration/mainland-resident'],
  ];

  return <>
    <a className="skip-link" href="#main-content">{language === 'en' ? 'Skip to content' : localize('跳至主要內容')}</a>
    <section className="home-hero">
      <picture className="hero-image">
        <source type="image/webp" media="(max-width: 600px)" srcSet="/images/home-skyline-mobile.webp" />
        <source type="image/webp" srcSet="/images/home-skyline.webp" />
        <img src="/Main_banner.jpg" alt="" width="1920" height="1280" fetchPriority="high" />
      </picture>
      <div className="hero-overlay" />
      <div className="container hero-content">
        <p className="hero-kicker">{copy.heroKicker}</p>
        <h1>{copy.heroTitle}</h1>
        <p className="hero-lead">{copy.heroLead}</p>
        <div className="hero-actions"><a className="button" href={consultationUrl(copy.initialConsultation, language)} target="_blank" rel="noreferrer">{copy.freeConsultation} <Icon name="arrow" size={16} /></a><LinkButton to="#services" navigate={navigate} className="button-ghost">{copy.exploreServices}</LinkButton></div>
        <ul className="hero-proof">{copy.trust.map((item) => <li key={item}>{item}</li>)}</ul>
      </div>
    </section>

    <section id="services" className="section home-services">
      <div className="container">
        <SectionHeading label={copy.coreServices}
          title={language === 'en' ? 'What does your business need next?' : localize('下一步，你的企業需要甚麼？')}
          text={copy.servicesText} />
        <div className="journeys">
          <ServiceJourney image="/images/journey-start.jpg" title={copy.journeyStartTitle}
            summary={copy.journeyStartText} links={registrationLinks} navigate={navigate} />
          <ServiceJourney image="/images/journey-grow.jpg" title={copy.journeyGrowTitle}
            summary={copy.journeyGrowText} links={growLinks} navigate={navigate} />
        </div>
      </div>
    </section>

    <ServiceFinder language={language} navigate={navigate} />

    <section id="why-winfo" className="section why-section"><div className="container"><SectionHeading label={copy.valueLabel} title={copy.valueTitle} /><div className="value-list">{principles.map(([title, text], index) => <Reveal className="value-item" key={title} delay={index * 80}><b>0{index + 1}</b><div><h3>{title}</h3><p>{text}</p></div></Reveal>)}</div></div></section>

    <section id="process" className="section process-section">
      <div className="container">
        <SectionHeading label={copy.collaboration} title={copy.processTitle} />
        <ol className="steps" role="list">
          {process.map(([number, title, text]) => (
            <li key={number}>
              <span aria-hidden="true">{number}</span>
              <h3>{title}</h3>
              <p>{text}</p>
            </li>
          ))}
        </ol>
        <LinkButton to="/pricing" navigate={navigate} className="button-light process-pricing">{copy.pricingNav}</LinkButton>
      </div>
    </section>

    <TestimonialSection language={language} testimonials={extended.testimonials} />
    <GoogleRatingSection language={language} />
    <section className="section inquiry-section"><div className="container inquiry-layout inquiry-single"><div><SectionHeading label={copy.initialConsultation} title={copy.enquiryTitle} text={copy.enquiryText} /><LinkButton to="/contact#contact-enquiry" navigate={navigate} className="inquiry-start">{copy.enquiryCta}</LinkButton></div></div></section>
    <FAQ items={faq} title={copy.homeFaqTitle} language={language} />
    <ConsultationPanel navigate={navigate} language={language} label={copy.homeCtaLabel} title={copy.homeCtaTitle} text={copy.homeCtaText} whatsappLabel={copy.homeCtaWhatsapp} documentsLabel={copy.homeCtaDocuments} documentsTarget="/company-registration/hong-kong-resident#documents" />
    <FinalCta language={language} />
  </>;
}
