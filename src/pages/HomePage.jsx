import { HomeHero } from '../components/HomeHero';
import { getContent, getExtendedContent, getUi, toSimplified, googleRating } from '../content/site';
import { ServiceFinder } from '../components/ServiceFinder';
import { SiteLink } from '../components/SiteLink';
import { Icon, LinkButton } from '../components/SiteShell';
import { ConsultationPanel, FAQ, GoogleRatingSection, Reveal, SectionHeading, TestimonialSection } from '../components/Sections';

function ServiceJourney({ image, title, summary, links, navigate }) {
  return <Reveal as="article" className={`service-feature ${image ? 'service-feature-photo' : 'service-feature-paper'}`}>
    {image
      ? <picture className="service-architecture">
          <source type="image/webp" srcSet={image.replace('.jpg', '.webp')} />
          <img src={image} alt="" loading="lazy" decoding="async" width="1600" height="1066" />
        </picture>
      : <div className="service-engraving" aria-hidden="true" />}
    <div className="service-feature-copy">
      <h3>{title}</h3>
      <p>{summary}</p>
    </div>
    <ul className="service-index">
      {links.map(([label, to]) => <li key={to}>
        <SiteLink to={to} navigate={navigate}>
          <span>{label}</span>
          <Icon name="arrow" size={19} />
        </SiteLink>
      </li>)}
    </ul>
  </Reveal>;
}

export function HomePage({ navigate, language, homeNotice }) {
  const content = getContent(language);
  const extended = getExtendedContent(language);
  const copy = getUi(language);
  const localize = (value) => language === 'zh-Hans' ? toSimplified(value) : value;
  const process = language === 'en'
    ? [
        ['01', 'Tell us about your plans', 'We clarify your goals, timing and what you have already prepared.'],
        ['02', 'Review an itemised quote', 'See our fees, government charges and third-party costs separately.'],
        ['03', 'Prepare the documents', 'Your adviser checks the paperwork with you and coordinates signing and submission.'],
        ['04', 'Receive your records', 'We explain what to keep, which dates matter and who will follow up.'],
      ]
    : localize([
        ['01', '了解你的業務', '先談主要業務、預計開始日期，以及你手上已有的資料。'],
        ['02', '逐項確認收費', '列明服務範圍，分開說明顧問費、政府規費及第三方費用。'],
        ['03', '核對及遞交文件', '專屬顧問與你逐份核對資料，協調簽署、遞交及補件。'],
        ['04', '交接文件，提醒重要日期', '逐項說明應保留的文件、下次申報日期及跟進安排。'],
      ]);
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
    <HomeHero language={language} navigate={navigate} />
    {homeNotice}

    <section id="services" className="section home-services">
      <div className="container">
        <SectionHeading label={copy.coreServices}
          title={language === 'en' ? 'What does your business need next?' : <><span className="service-title-lead">下一步，</span>{localize('你的企業需要甚麼？')}</>}
          text={copy.servicesText} />
        <div className="service-spread">
          <ServiceJourney image="/images/journey-grow.jpg" title={copy.journeyStartTitle}
            summary={copy.journeyStartText} links={registrationLinks} navigate={navigate} />
          <ServiceJourney title={copy.journeyGrowTitle}
            summary={copy.journeyGrowText} links={growLinks} navigate={navigate} />
        </div>
      </div>
    </section>

    <ServiceFinder language={language} navigate={navigate} />

    <div id="why-winfo" className="container home-standards">
      {copy.trust.map(item => <span key={item}><Icon name="check" size={18} />{item}</span>)}
    </div>

    <section id="process" className="section process-section">
      <div className="container">
        <SectionHeading label={copy.collaboration} title={language === 'en' ? 'From the first call to handover' : localize('由初步諮詢到文件交接')} />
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
    {googleRating.profileUrl && <GoogleRatingSection language={language} />}
    <FAQ items={faq} title={copy.homeFaqTitle} language={language} />
    <ConsultationPanel navigate={navigate} language={language} label={copy.initialConsultation}
      title={language === 'en' ? 'Talk to a Hong Kong adviser' : localize('與香港顧問談談你的計劃')}
      text={language === 'en' ? 'Tell us what you want to do and when. We’ll explain the documents and fees for your situation.' : localize('告訴我們你的業務和預計開始日期，顧問會按你的情況說明所需文件及費用。')}
      whatsappLabel={copy.whatsappEnquiry} documentsLabel={copy.dockEnquiry} documentsTarget="/contact#contact-enquiry" />
  </>;
}
