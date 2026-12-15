import { lazy, Suspense, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { SiteShell } from './components/SiteShell';
import { HomePage } from './pages/HomePage';
import { IncorporationPage } from './pages/IncorporationPage';
import { BudFundPage } from './pages/BudFundPage';
import { LegalPage } from './pages/LegalPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { ContentPage } from './pages/ContentPage';
import { ScienceParkPage } from './pages/ScienceParkPage';
import { FinancingCalculatorPage } from './pages/FinancingCalculatorPage';
import { getUi, toSimplified } from './content/site';
import { canonicalUrl, pageMetadata } from './content/pageMetadata';
import { initialLanguage, savePreference } from './lib/preferences';
import { financingPath } from './lib/financingCalculator';
import './styles.css';
import './components/service-surfaces.css';
import './components/home-hero.css';
import './components/advisory.css';

const CompanyRegistrationWizard = lazy(async () => {
  const { CompanyRegistrationWizard } = await import('./pages/CompanyRegistrationWizard');
  return { default: CompanyRegistrationWizard };
});

const loadingRegistration = {
  en: 'Loading the company registration form…',
  'zh-Hant': '正在載入公司註冊表格…',
  'zh-Hans': '正在载入公司注册表格…',
};

const routes = {
  '/': { component: HomePage, key: 'home' },
  '/company-registration/hong-kong-resident': { component: IncorporationPage, kind: 'local', key: 'local' },
  '/company-registration/mainland-resident': { component: IncorporationPage, kind: 'mainland', key: 'mainland' },
  '/start/company-registration': { component: CompanyRegistrationWizard, key: 'registrationStart', standalone: true },
  '/bud-fund': { component: BudFundPage, key: 'bud' },
  '/pricing': { component: ContentPage, kind: 'pricing', key: 'pricing' },
  [financingPath]: { component: FinancingCalculatorPage, key: 'financingCalculator' },
  '/cases': { component: ContentPage, kind: 'cases', key: 'cases' },
  '/about': { component: ContentPage, kind: 'about', key: 'about' },
  '/contact': { component: ContentPage, kind: 'contact', key: 'contact' },
  '/services/compliance': { component: ContentPage, kind: 'maintenance', key: 'maintenance' },
  '/services/cross-border': { component: ContentPage, kind: 'crossBorder', key: 'crossBorder' },
  '/services/science-park': { component: ScienceParkPage, key: 'sciencePark' },
  '/privacy-policy': { component: LegalPage, kind: 'privacy', key: 'privacy' },
  '/terms-of-use': { component: LegalPage, kind: 'terms', key: 'terms' },
};

function scrollToAnchor(anchor) {
  const target = document.getElementById(anchor);
  if (!target) return;
  const details = target.closest('details');
  if (details) details.open = true;
  target.scrollIntoView({
    behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    block: 'start',
  });
}

function useRoute() {
  const getLocation = () => ({
    path: window.location.pathname.replace(/\/$/, '') || '/',
    search: window.location.search,
  });
  const [location, setLocation] = useState(getLocation);
  useEffect(() => { const onPopState = () => setLocation(getLocation()); window.addEventListener('popstate', onPopState); return () => window.removeEventListener('popstate', onPopState); }, []);
  const navigate = (to, { replace = false } = {}) => {
    const [nextPath = '', anchor] = to.split('#');
    if (!nextPath && anchor) { scrollToAnchor(anchor); return; }
    const targetPath = nextPath || '/';
    const method = replace ? 'replaceState' : 'pushState';
    window.history[method]({}, '', anchor ? `${targetPath}#${anchor}` : targetPath);
    setLocation(getLocation());
    if (replace) return;
    if (!anchor) window.scrollTo({ top: 0, behavior: 'instant' });
    else if (location.path === getLocation().path) requestAnimationFrame(() => scrollToAnchor(anchor));
  };
  useEffect(() => {
    const anchor = window.location.hash.slice(1);
    if (!anchor) return undefined;
    const frame = requestAnimationFrame(() => scrollToAnchor(anchor));
    return () => cancelAnimationFrame(frame);
  }, [location.path]);
  return [location, navigate];
}

function App() {
  const [{ path, search }, navigate] = useRoute();
  const [language, setLanguage] = useState(initialLanguage);
  const route = routes[path];
  const copy = getUi(language);
  useEffect(() => { savePreference('winfo-language', language); document.documentElement.lang = language; }, [language]);
  useEffect(() => {
    if (language !== 'zh-Hans') return undefined;
    const frame = requestAnimationFrame(() => {
      const walker = document.createTreeWalker(document.getElementById('root'), NodeFilter.SHOW_TEXT);
      const nodes = [];
      while (walker.nextNode()) nodes.push(walker.currentNode);
      nodes.forEach((node) => { node.nodeValue = toSimplified(node.nodeValue); });
    });
    return () => cancelAnimationFrame(frame);
  }, [language, path]);
  useEffect(() => {
    const [title, description] = pageMetadata[path] || [copy.notFound, copy.notFoundText];
    document.title = title;
    document.querySelector('meta[name="description"]')?.setAttribute('content', description);
    document.querySelector('link[rel="canonical"]')?.setAttribute('href', canonicalUrl(path));
    document.querySelector('meta[property="og:url"]')?.setAttribute('content', canonicalUrl(path));
    document.querySelector('meta[property="og:title"]')?.setAttribute('content', title);
    document.querySelector('meta[property="og:description"]')?.setAttribute('content', description);
  }, [path, copy]);
  const Page = route?.component || NotFoundPage;
  if (route?.standalone) {
    return <Suspense fallback={<main className="container section" role="status">{loadingRegistration[language]}</main>}>
      <Page navigate={navigate} language={language} setLanguage={setLanguage} />
    </Suspense>;
  }
  return <SiteShell key={language} navigate={navigate} path={path} language={language} setLanguage={setLanguage}>
    {homeNotice => <main id="main-content" tabIndex="-1">
      <Page navigate={navigate} kind={route?.kind} language={language} setLanguage={setLanguage}
        search={search} homeNotice={homeNotice} />
    </main>}
  </SiteShell>;
}

export default App;

createRoot(document.getElementById('root')).render(<App />);
