import { ServiceSearch } from './ServiceSearch';
import { financingPath } from '../lib/financingCalculator';
import { useEffect, useRef, useState } from 'react';
import { contact, getContent, getUi, languages, toSimplified } from '../content/site';
import { readPreference, savePreference } from '../lib/preferences';
import { SiteLink } from './SiteLink';

export function Icon({ name, size = 20 }) {
  const paths = {
    arrow: <path d="M4 12h15m-6-6 6 6-6 6" />, menu: <path d="M4 7h16M4 12h16M4 17h16" />, close: <path d="m6 6 12 12M18 6 6 18" />,
    chevron: <path d="m7 10 5 5 5-5" />, check: <path d="m5 12 4.2 4L19 6.5" />, chat: <path d="M20 11.5a7.5 7.5 0 0 1-10.8 6.7L4 20l1.9-4.7A7.5 7.5 0 1 1 20 11.5Z" />,
    arrowCircle: <><circle cx="12" cy="12" r="9" /><path d="M8.4 12h7.2m-3.3-3.3L15.6 12l-3.3 3.3" /></>,
  };
  return <svg className="icon" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}

export function consultationUrl(topic = 'initial consultation', language = 'en') {
  const localizedTopic = language === 'zh-Hans' ? toSimplified(topic) : topic;
  const greeting = language === 'en' ? `Hello, I would like to learn about WINFO's ${topic}.` : `你好，我想了解 WINFO 的${localizedTopic}`;
  return `${contact.whatsapp}?text=${encodeURIComponent(greeting)}`;
}

export function LinkButton({ to, navigate, children, className = '', external = false }) {
  if (external) return <a className={`button ${className}`} href={to} target="_blank" rel="noreferrer">{children}<Icon name="arrow" size={16} /></a>;
  return <SiteLink className={`button ${className}`} to={to} navigate={navigate}>{children}<Icon name="arrow" size={16} /></SiteLink>;
}

function LanguageSwitch({ language, setLanguage }) {
  return <div className="language-switch" aria-label="Language selector">{languages.map(({ code, label }) => <button type="button" className={language === code ? 'active' : ''} onClick={() => setLanguage(code)} key={code} aria-pressed={language === code}>{label}</button>)}</div>;
}

function primaryLinks(copy) {
  return [
    [copy.ourApproach, '/#process'],
    [copy.pricingNav, '/pricing'],
    [copy.casesNav, '/cases'],
    [copy.aboutNav, '/about'],
    [copy.contactNav, '/contact'],
  ];
}

export function Header({ navigate, path, language, setLanguage }) {
  const [menuMode, setMenuMode] = useState(null);
  const open = Boolean(menuMode);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [condensed, setCondensed] = useState(false);
  const headerRef = useRef(null);
  const desktopTrigger = useRef(null);
  const desktopMenu = useRef(null);
  const mobileTrigger = useRef(null);
  const { serviceGroups } = getContent(language);
  const copy = getUi(language);
  const financingLabel = language === 'en' ? 'Financing calculator'
    : language === 'zh-Hans' ? '企业融资试算' : '企業融資試算';
  const currentService = serviceGroups.flatMap(group => group.items).find(item => item.to === path);

  const go = (to) => {
    setMenuMode(null);
    setMobileOpen(false);
    navigate(to);
  };

  useEffect(() => {
    let frame = 0;
    const update = () => { setCondensed(window.scrollY > 12); frame = 0; };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => { window.removeEventListener('scroll', onScroll); if (frame) cancelAnimationFrame(frame); };
  }, []);

  useEffect(() => {
    if (!open && !mobileOpen) return;
    const onKey = (event) => {
      if (event.key !== 'Escape') return;
      setMenuMode(null);
      setMobileOpen(false);
      (mobileOpen ? mobileTrigger : desktopTrigger).current?.focus();
    };
    const onPointerDown = (event) => {
      if (headerRef.current?.contains(event.target)) return;
      setMenuMode(null);
      setMobileOpen(false);
    };
    const breakpoint = window.matchMedia('(max-width: 1080px)');
    const closeMenus = () => { setMenuMode(null); setMobileOpen(false); };
    window.addEventListener('keydown', onKey);
    window.addEventListener('popstate', closeMenus);
    document.addEventListener('pointerdown', onPointerDown);
    breakpoint.addEventListener('change', closeMenus);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('popstate', closeMenus);
      document.removeEventListener('pointerdown', onPointerDown);
      breakpoint.removeEventListener('change', closeMenus);
    };
  }, [open, mobileOpen]);

  const closeWhenFocusLeaves = (event) => {
    if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) {
      setMenuMode(null);
      setMobileOpen(false);
    }
  };

  const closeHoveredMenu = () => {
    if (!desktopMenu.current?.contains(document.activeElement)) setMenuMode(null);
  };

  return <header className={`site-header${path === '/' ? ' is-home' : ''}${condensed ? ' is-scrolled' : ''}${mobileOpen ? ' is-mobile-menu-open' : ''}`} ref={headerRef}
    onPointerLeave={event => { if (event.pointerType === 'mouse') closeHoveredMenu(); }} onBlur={closeWhenFocusLeaves}>
    <div className="nav-wrap">
      <SiteLink className="brand" to="/" navigate={go} aria-label="WINFO home">
        <img src="/logo.png" alt="WINFO Business Solutions Ltd" />
      </SiteLink>
      <nav className="desktop-nav" aria-label="Primary navigation">
        <button type="button" className={`nav-service${open ? ' is-open' : ''}${currentService ? ' is-current' : ''}`}
          ref={desktopTrigger} onPointerEnter={event => { if (event.pointerType === 'mouse') setMenuMode(mode => mode || 'hover'); }}
          onClick={() => setMenuMode(mode => mode === 'click' ? null : 'click')}
          onKeyDown={(event) => {
            if (event.key !== 'ArrowDown') return;
            event.preventDefault();
            setMenuMode('click');
            requestAnimationFrame(() => desktopMenu.current?.querySelector('a')?.focus());
          }}
          aria-controls={open ? 'desktop-services-menu' : undefined} aria-expanded={open}>
          {copy.services} <Icon name="chevron" size={15} />
        </button>
        {open && <MegaMenu menuRef={desktopMenu} groups={serviceGroups} copy={copy} currentService={currentService} go={go} />}
        {primaryLinks(copy).map(([label, to]) => <SiteLink key={to} to={to} navigate={go}
          aria-current={path === to ? 'page' : undefined} onPointerEnter={closeHoveredMenu}>{label}</SiteLink>)}
      </nav>
      <ServiceSearch language={language} groups={serviceGroups} pages={[[financingLabel, financingPath], ...primaryLinks(copy)]}
        closeMenu={() => { setMenuMode(null); setMobileOpen(false); }} navigate={go} />
      <LanguageSwitch language={language} setLanguage={setLanguage} />
      <a className="button header-cta" href={consultationUrl(copy.initialConsultation, language)} target="_blank" rel="noreferrer">{copy.freeConsultation} <Icon name="arrowCircle" size={18} /></a>
      <button type="button" className="menu-toggle" ref={mobileTrigger} onClick={() => setMobileOpen(expanded => !expanded)} aria-label={mobileOpen ? copy.closeMenu : copy.menu} aria-controls={mobileOpen ? 'mobile-navigation' : undefined} aria-expanded={mobileOpen}><Icon name={mobileOpen ? 'close' : 'menu'} /></button>
    </div>
    {mobileOpen && <MobileMenu groups={serviceGroups} copy={copy} path={path} currentService={currentService}
      language={language} setLanguage={setLanguage} go={go} />}
  </header>;
}

function MegaMenu({ menuRef, groups, copy, currentService, go }) {
  return <div id="desktop-services-menu" className="mega-menu" ref={menuRef}>
    <div className="mega-grid">
      {groups.map(group => <div key={group.title} className="mega-group">
        <p>{group.title}</p>
        {group.items.map(item => <SiteLink to={item.to} navigate={go} key={item.title}
          aria-current={currentService === item ? 'page' : undefined}>
          <strong>{item.title}</strong>
          <span>{item.description}</span>
          <Icon name="arrow" size={16} />
        </SiteLink>)}
      </div>)}
    </div>
    <div className="mega-actions">
      <SiteLink to="/#services" navigate={go}>{copy.exploreServices}<Icon name="arrow" size={16} /></SiteLink>
      <SiteLink to="/contact#contact-enquiry" navigate={go}>{copy.dockEnquiry}<Icon name="chat" size={17} /></SiteLink>
    </div>
  </div>;
}

function MobileMenu({ groups, copy, path, currentService, language, setLanguage, go }) {
  const [serviceOpen, setServiceOpen] = useState(() => Boolean(currentService));
  return <nav id="mobile-navigation" className="mobile-menu" aria-label={copy.menu}>
    <div className="mobile-menu-head"><LanguageSwitch language={language} setLanguage={setLanguage} /></div>
    <button type="button" className="mobile-services" onClick={() => setServiceOpen(expanded => !expanded)}
      aria-controls={serviceOpen ? 'mobile-service-groups' : undefined} aria-expanded={serviceOpen}>
      {copy.services}<Icon name="chevron" size={16} />
    </button>
    {serviceOpen && <div id="mobile-service-groups">{groups.map(group =>
      <div key={group.title} className="mobile-group">
        <span>{group.title}</span>
        {group.items.map(item => <SiteLink to={item.to} navigate={go} key={item.title}
          aria-current={currentService === item ? 'page' : undefined}>
          {item.title}<Icon name="arrow" size={15} />
        </SiteLink>)}
      </div>
    )}</div>}
    {primaryLinks(copy).map(([label, to]) => <SiteLink className="mobile-nav-link" key={to} to={to} navigate={go}
      aria-current={path === to ? 'page' : undefined}>{label}<Icon name="arrow" size={15} /></SiteLink>)}
    <a className="button" href={consultationUrl(copy.initialConsultation, language)} target="_blank" rel="noreferrer">{copy.freeConsultation} <Icon name="arrowCircle" size={18} /></a>
  </nav>;
}

export function Footer({ navigate, language, openCookieSettings }) {
  const copy = getUi(language);
  const localize = (value) => language === 'zh-Hans' ? toSimplified(value) : value;
  return <footer className="site-footer"><div className="footer-main"><div><img src="/logo.png" alt="WINFO Business Solutions Ltd" className="footer-logo" /><p>{copy.footerLine}</p></div><div><h2>{copy.core}</h2><SiteLink to="/company-registration/hong-kong-resident" navigate={navigate}>{language === 'en' ? 'Hong Kong company setup' : localize('香港公司註冊')}</SiteLink><SiteLink to="/company-registration/mainland-resident" navigate={navigate}>{language === 'en' ? 'Mainland founder setup' : localize('內地人士註冊香港公司')}</SiteLink><SiteLink to="/bud-fund" navigate={navigate}>{language === 'en' ? 'Government BUD Fund support' : localize('政府BUD Fund資助')}</SiteLink><SiteLink to="/services/science-park" navigate={navigate}>{language === 'en' ? 'Science Park funding' : localize('科學園資助及進駐')}</SiteLink><SiteLink to="/services/compliance" navigate={navigate}>{language === 'en' ? 'Compliance support' : localize('合規與營運')}</SiteLink></div><div><h2>{copy.contactDetails}</h2><a href={`tel:${contact.phone.replace(/\s/g, '')}`}>{contact.phone}</a><a href={`mailto:${contact.email}`}>{contact.email}</a><address>{language === 'zh-Hans' ? localize(contact.address) : contact.address}</address><SiteLink to="/pricing" navigate={navigate}>{copy.pricingNav}</SiteLink><SiteLink to="/cases" navigate={navigate}>{copy.casesNav}</SiteLink><SiteLink to="/about" navigate={navigate}>{copy.aboutNav}</SiteLink><SiteLink to="/contact" navigate={navigate}>{copy.contactNav}</SiteLink></div></div><div className="footer-bottom"><span>© {new Date().getFullYear()} WINFO Business Solutions Ltd. {copy.rights}</span><div><SiteLink to="/privacy-policy" navigate={navigate}>{copy.privacyTitle}</SiteLink><SiteLink to="/terms-of-use" navigate={navigate}>{copy.termsTitle}</SiteLink><button type="button" onClick={openCookieSettings}>{copy.cookieSettings}</button></div></div></footer>;
}

function CookieNotice({ language, setVisible }) {
  const copy = getUi(language);
  const [temporary, setTemporary] = useState(false);
  const save = (choice) => {
    if (savePreference('winfo-cookie-choice', choice)) setVisible(false);
    else setTemporary(true);
  };
  if (temporary) return <aside className="cookie-notice" aria-label={copy.cookieTitle}><p role="status">{copy.cookieTemporary}</p><button type="button" className="button" onClick={() => { setTemporary(false); setVisible(false); }}>{copy.cookieClose}</button></aside>;
  return <aside className="cookie-notice" aria-label={copy.cookieTitle}><strong>{copy.cookieTitle}</strong><p>{copy.cookieText}</p><div><button type="button" className="button" onClick={() => save('essential')}>{copy.cookieAccept}</button><button type="button" onClick={() => save('rejected')}>{copy.cookieReject}</button></div></aside>;
}

function AdvisorWidget({ language, navigate }) {
  const copy = getUi(language);
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const trigger = useRef(null);
  useEffect(() => {
    if (!open) return;
    const onDown = (event) => { if (!ref.current?.contains(event.target)) setOpen(false); };
    const onKey = (event) => {
      if (event.key !== 'Escape') return;
      if (ref.current?.contains(document.activeElement)) trigger.current?.focus();
      setOpen(false);
    };
    document.addEventListener('pointerdown', onDown);
    window.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('pointerdown', onDown); window.removeEventListener('keydown', onKey); };
  }, [open]);
  return <div className={`advisor${open ? ' open' : ''}`} ref={ref}>
    <button type="button" className="advisor-fab" ref={trigger} aria-expanded={open}
      aria-controls={open ? 'advisor-options' : undefined} aria-label={copy.whatsappEnquiry}
      onClick={() => setOpen(value => !value)}>
      <span className="advisor-avatar" aria-hidden="true"><img src="/images/avatars/advisor-clean.jpg" alt="" /></span>
      {copy.whatsappEnquiry}
    </button>
    {open && <section className="advisor-panel" id="advisor-options" aria-labelledby="advisor-title">
      <strong id="advisor-title">{copy.advisorTitle}</strong>
      <p>{copy.advisorText}</p>
      <small className="advisor-note">{copy.advisorAvatarNote}</small>
      <div className="advisor-actions">
        <a className="button" href={consultationUrl(copy.initialConsultation, language)} target="_blank" rel="noreferrer">{copy.whatsappEnquiry}<Icon name="arrow" size={16} /></a>
        <SiteLink className="advisor-form" to="/contact#contact-enquiry" navigate={(to) => { setOpen(false); navigate(to); }}>
          {copy.dockEnquiry}<Icon name="arrow" size={16} />
        </SiteLink>
      </div>
    </section>}
  </div>;
}

function StickyConsultBar({ navigate, language }) {
  const copy = getUi(language);
  return <div className="sticky-consult">
    <a className="button" href={consultationUrl(copy.initialConsultation, language)} target="_blank" rel="noreferrer"><Icon name="chat" size={15} />{copy.dockWhatsApp}</a>
    <SiteLink className="button button-secondary" to="/contact#contact-enquiry" navigate={navigate}>{copy.dockEnquiry}</SiteLink>
  </div>;
}

// The first screen already has contact buttons. Keep the dock off the
// calculator, checklist and contact form while they are in use.
function FloatingContact({ path, language, navigate }) {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const panels = document.querySelectorAll('main > .home-hero, main > .detail-hero, #service-finder, #contact-enquiry, #consultation');
    if (!panels.length || !window.IntersectionObserver) {
      setVisible(true);
      return;
    }
    const onScreen = new Set();
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) onScreen.add(entry.target);
        else onScreen.delete(entry.target);
      }
      setVisible(onScreen.size === 0);
    });
    panels.forEach(panel => observer.observe(panel));
    return () => observer.disconnect();
  }, [path]);
  return <div className="contact-layer" data-visible={visible}>
    <StickyConsultBar navigate={navigate} language={language} />
    <AdvisorWidget language={language} navigate={navigate} />
  </div>;
}

export function SiteShell({ children, navigate, path, language, setLanguage }) {
  const [cookieVisible, setCookieVisible] = useState(() => !['essential', 'rejected'].includes(readPreference('winfo-cookie-choice')));
  const [settingsOpen, setSettingsOpen] = useState(false);
  const inline = (path === '/' || path === '/pricing') && !settingsOpen;
  const notice = cookieVisible && <CookieNotice language={language}
    setVisible={visible => { setCookieVisible(visible); setSettingsOpen(false); }} />;

  return <>
    <Header navigate={navigate} path={path} language={language} setLanguage={setLanguage} />
    {children(inline ? notice : null)}
    <Footer navigate={navigate} language={language} openCookieSettings={() => {
      setSettingsOpen(true);
      setCookieVisible(true);
    }} />
    <FloatingContact key={path} path={path} language={language} navigate={navigate} />
    {!inline && notice}
  </>;
}
