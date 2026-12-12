import { getUi, toSimplified } from '../content/site';
import { Icon, consultationUrl } from './SiteShell';
import { SiteLink } from './SiteLink';

const tools = [
  {
    to: '/start/company-registration',
    zh: ['成立香港公司', '開始準備註冊資料'],
    en: ['Company setup', 'Start your registration'],
    drawing: <path d="M3 27h26M6 27V9l13-5v23M19 13h7v14M10 13h1m3-1h1m-5 6h1m3-1h1m-5 6h1m3-1h1m7-5h1m-1 5h1" />,
  },
  {
    to: '/bud-fund#bud-documents',
    zh: ['BUD 專項基金', '查看申請文件'],
    en: ['BUD Fund', 'Check the documents'],
    drawing: <path d="M6 28V4h13l6 6v6M18 4v7h7M10 15h8m-8 5h5m-5 5h4M18 24l3 3 8-9" />,
  },
  {
    to: '/pricing#compare-fees',
    zh: ['收費比較', '對照公司註冊方案'],
    en: ['Compare fees', 'See what’s included'],
    drawing: <path d="M3 26h26M7 22v-8h6v8m5 0V9h6v13M3 10l15-6m-5-2 5 2-2 5" />,
  },
  {
    to: '/cases',
    zh: ['服務情境', '了解三種常見情況'],
    en: ['Service examples', 'Explore three scenarios'],
    drawing: <path d="M16 9Q10 5 3 7v18q7-2 13 2 6-4 13-2V7q-7-2-13 2v18M7 12l5 1m-5 4 5 1m8-5 5-1m-5 6 5-1" />,
  },
];

export function HomeHero({ language, navigate }) {
  const copy = getUi(language);
  const en = language === 'en';
  const local = value => language === 'zh-Hans' ? toSimplified(value) : value;
  const [firstLine, secondLine] = typeof copy.heroTitle === 'string' ? copy.heroTitle.split('\n') : [copy.heroTitle];

  return <section className="home-hero">
    <picture className="hero-image">
      <source type="image/webp" media="(max-width: 600px)" srcSet="/images/home-skyline-mobile.webp" />
      <source type="image/webp" srcSet="/images/home-skyline.webp" />
      <img src="/Main_banner.jpg" alt="" width="1920" height="1280" fetchPriority="high" />
    </picture>
    <div className="hero-overlay" />
    <div className="container hero-content">
      <p className="hero-kicker">{en ? 'Hong Kong business services' : local('盈豐商業服務　／　香港')}</p>
      <h1>{firstLine}{secondLine && <span>{secondLine}</span>}</h1>
      <p className="hero-lead">{en
        ? 'From Hong Kong company setup to BUD funding and annual filings, your WINFO adviser explains the documents, fees and deadlines upfront.'
        : local('由成立香港公司、申請 BUD 資助到審計報稅，專屬顧問先為你列明文件、費用和時間表。')}</p>
      <div className="hero-actions">
        <a className="button hero-consult" href={consultationUrl(copy.initialConsultation, language)} target="_blank" rel="noreferrer">
          <Icon name="chat" size={20} />{copy.freeConsultation}
        </a>
        <SiteLink className="hero-explore" to="#services" navigate={navigate}>
          {en ? 'Explore services' : local('瀏覽服務')} <Icon name="arrow" size={18} />
        </SiteLink>
      </div>
    </div>
    <nav aria-label={en ? 'Quick links' : local('常用服務')} className="container home-tools">
      {tools.map(tool => {
        const [title, hint] = en ? tool.en : local(tool.zh);
        return <SiteLink key={tool.to} to={tool.to} navigate={navigate}>
          <svg aria-hidden="true" width="32" height="32" viewBox="0 0 32 32" fill="none"
            stroke="currentColor" strokeWidth="1.65" strokeLinejoin="round" strokeLinecap="round">{tool.drawing}</svg>
          <span><strong>{title}</strong><small>{hint}</small></span>
          <Icon name="arrow" size={18} />
        </SiteLink>;
      })}
    </nav>
  </section>;
}
