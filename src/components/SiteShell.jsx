import { useEffect, useRef, useState } from 'react';
import { contact, getContent, getUi, languages, toSimplified } from '../content/site';
import { readPreference, savePreference } from '../lib/preferences';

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
  return <button className={`button ${className}`} type="button" onClick={() => navigate(to)}>{children}<Icon name="arrow" size={16} /></button>;
}

function LanguageSwitch({ language, setLanguage }) {
  return <div className="language-switch" aria-label="Language selector">{languages.map(({ code, label }) => <button type="button" className={language === code ? 'active' : ''} onClick={() => setLanguage(code)} key={code} aria-pressed={language === code}>{label}</button>)}</div>;
}

export function Header({ navigate, language, setLanguage }) {
  const [open, setOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [condensed, setCondensed] = useState(false);
  const headerRef = useRef(null);
  const desktopTrigger = useRef(null);
  const mobileTrigger = useRef(null);
  const content = getContent(language);
  const copy = getUi(language);
  const go = (to) => { setOpen(false); setMobileOpen(false); navigate(to); };
  const closeSoon = () => window.setTimeout(() => { if (!headerRef.current?.matches(':hover') && !headerRef.current?.matches(':focus-within')) setOpen(false); }, 120);
  useEffect(() => {
    let frame = 0;
    const update = () => { setCondensed(window.scrollY > 12); frame = 0; };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(update); };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => { window.removeEventListener('scroll', onScroll); if (frame) cancelAnimationFrame(frame); };
  }, []);
  useEffect(() => {
    if (!open && !mobileOpen) return;
    const onKey = (event) => {
      if (event.key !== 'Escape') return;
      setOpen(false);
      setMobileOpen(false);
      (mobileOpen ? mobileTrigger : desktopTrigger).current?.focus();
    };
    const onPointerDown = (event) => {
      if (headerRef.current?.contains(event.target)) return;
      setOpen(false);
      setMobileOpen(false);
    };
    window.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onPointerDown);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onPointerDown);
    };
  }, [open, mobileOpen]);

  const closeWhenFocusLeaves = (event) => {
    if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) {
      setOpen(false);
      setMobileOpen(false);
    }
  };

  return <header className={`site-header${condensed ? ' is-scrolled' : ''}`} ref={headerRef} onMouseLeave={closeSoon} onBlur={closeWhenFocusLeaves}>
    <div className="nav-wrap">
      <button type="button" className="brand" onClick={() => go('/')} aria-label="WINFO home"><img src="/logo.png" alt="WINFO Business Solutions Ltd" /></button>
      <nav className="desktop-nav" aria-label="Primary navigation">
        <button type="button" className={`nav-service ${open ? 'is-open' : ''}`} ref={desktopTrigger} onMouseEnter={() => setOpen(true)}
          onClick={() => setOpen((expanded) => !expanded)}
          onKeyDown={(event) => {
            if (event.key !== 'ArrowDown') return;
            event.preventDefault();
            setOpen(true);
            requestAnimationFrame(() => headerRef.current?.querySelector('#desktop-services-menu button')?.focus());
          }}
          aria-controls={open ? 'desktop-services-menu' : undefined} aria-expanded={open}>{copy.services} <Icon name="chevron" size={15} /></button>
        <button type="button" onClick={() => go('/#process')}>{copy.ourApproach}</button>
        <button type="button" onClick={() => go('/pricing')}>{copy.pricingNav}</button>
        <button type="button" onClick={() => go('/cases')}>{copy.casesNav}</button>
        <button type="button" onClick={() => go('/about')}>{copy.aboutNav}</button>
        <button type="button" onClick={() => go('/contact')}>{copy.contactNav}</button>
      </nav>
      <LanguageSwitch language={language} setLanguage={setLanguage} />
      <a className="button header-cta" href={consultationUrl(copy.initialConsultation, language)} target="_blank" rel="noreferrer">{copy.freeConsultation} <Icon name="arrowCircle" size={18} /></a>
      <button type="button" className="menu-toggle" ref={mobileTrigger} onClick={() => setMobileOpen((expanded) => !expanded)} aria-label={mobileOpen ? copy.closeMenu : copy.menu} aria-controls={mobileOpen ? 'mobile-navigation' : undefined} aria-expanded={mobileOpen}><Icon name={mobileOpen ? 'close' : 'menu'} /></button>
    </div>
    {open && <MegaMenu groups={content.serviceGroups} label={copy.services} go={go} />}
    {mobileOpen && <MobileMenu groups={content.serviceGroups} copy={copy} language={language} setLanguage={setLanguage} go={go} />}
  </header>;
}

function MegaMenu({ groups, label, go }) { return <div id="desktop-services-menu" className="mega-menu" role="navigation" aria-label={label}><div className="mega-grid">{groups.map((group) => <div key={group.title} className="mega-group"><p>{group.title}</p>{group.items.map((item) => <button type="button" onClick={() => go(item.to)} key={item.title}><strong>{item.title}</strong><span>{item.description}</span><Icon name="arrow" size={15} /></button>)}</div>)}</div></div>; }

function MobileMenu({ groups, copy, language, setLanguage, go }) {
  const [serviceOpen, setServiceOpen] = useState(false);
  return <nav id="mobile-navigation" className="mobile-menu" aria-label={copy.menu}>
    <div className="mobile-menu-head"><LanguageSwitch language={language} setLanguage={setLanguage} /></div>
    <button type="button" className="mobile-services" onClick={() => setServiceOpen((expanded) => !expanded)}
      aria-controls={serviceOpen ? 'mobile-service-groups' : undefined} aria-expanded={serviceOpen}>
      {copy.services}<Icon name="chevron" size={16} />
    </button>
    {serviceOpen && <div id="mobile-service-groups">{groups.map((group) =>
      <div key={group.title} className="mobile-group">
        <span>{group.title}</span>
        {group.items.map((item) => <button type="button" onClick={() => go(item.to)} key={item.title}>
          {item.title}<Icon name="arrow" size={15} />
        </button>)}
      </div>
    )}</div>}
    {[
      [copy.ourApproach, '/#process'],
      [copy.pricingNav, '/pricing'],
      [copy.casesNav, '/cases'],
      [copy.aboutNav, '/about'],
      [copy.contactNav, '/contact'],
    ].map(([label, path]) => (
      <button type="button" key={path} onClick={() => go(path)}>{label}<Icon name="arrow" size={15} /></button>
    ))}
    <a className="button" href={consultationUrl(copy.initialConsultation, language)} target="_blank" rel="noreferrer">{copy.freeConsultation} <Icon name="arrowCircle" size={18} /></a>
  </nav>;
}

export function Footer({ navigate, language, openCookieSettings }) {
  const copy = getUi(language);
  const localize = (value) => language === 'zh-Hans' ? toSimplified(value) : value;
  return <footer className="site-footer"><div className="footer-main"><div><img src="/logo.png" alt="WINFO Business Solutions Ltd" className="footer-logo" /><p>{copy.footerLine}</p></div><div><h2>{copy.core}</h2><button type="button" onClick={() => navigate('/company-registration/hong-kong-resident')}>{language === 'en' ? 'Hong Kong company setup' : localize('香港公司註冊')}</button><button type="button" onClick={() => navigate('/company-registration/mainland-resident')}>{language === 'en' ? 'Mainland founder setup' : localize('內地人士註冊香港公司')}</button><button type="button" onClick={() => navigate('/bud-fund')}>{language === 'en' ? 'Government BUD Fund support' : localize('政府BUD Fund資助')}</button><button type="button" onClick={() => navigate('/services/science-park')}>{language === 'en' ? 'Science Park funding' : localize('科學園資助及進駐')}</button><button type="button" onClick={() => navigate('/services/compliance')}>{language === 'en' ? 'Compliance support' : localize('合規與營運')}</button></div><div><h2>{copy.contactDetails}</h2><a href={`tel:${contact.phone.replace(/\s/g, '')}`}>{contact.phone}</a><a href={`mailto:${contact.email}`}>{contact.email}</a><address>{language === 'zh-Hans' ? localize(contact.address) : contact.address}</address><button type="button" onClick={() => navigate('/pricing')}>{copy.pricingNav}</button><button type="button" onClick={() => navigate('/cases')}>{copy.casesNav}</button><button type="button" onClick={() => navigate('/about')}>{copy.aboutNav}</button><button type="button" onClick={() => navigate('/contact')}>{copy.contactNav}</button></div></div><div className="footer-bottom"><span>© {new Date().getFullYear()} WINFO Business Solutions Ltd. {copy.rights}</span><div><button type="button" onClick={() => navigate('/privacy-policy')}>{copy.privacyTitle}</button><button type="button" onClick={() => navigate('/terms-of-use')}>{copy.termsTitle}</button><button type="button" onClick={openCookieSettings}>{copy.cookieSettings}</button></div></div></footer>;
}

function CookieNotice({ language, visible, setVisible }) {
  const copy = getUi(language);
  const [temporary, setTemporary] = useState(false);
  const save = (choice) => {
    if (savePreference('winfo-cookie-choice', choice)) setVisible(false);
    else setTemporary(true);
  };
  if (!visible) return null;
  if (temporary) return <aside className="cookie-notice" aria-label={copy.cookieTitle}><p role="status">{copy.cookieTemporary}</p><button type="button" className="button" onClick={() => { setTemporary(false); setVisible(false); }}>{copy.cookieClose}</button></aside>;
  return <aside className="cookie-notice" aria-label={copy.cookieTitle}><strong>{copy.cookieTitle}</strong><p>{copy.cookieText}</p><div><button type="button" className="button" onClick={() => save('essential')}>{copy.cookieAccept}</button><button type="button" onClick={() => save('rejected')}>{copy.cookieReject}</button></div></aside>;
}

function AdvisorWidget({ language }) {
  const copy = getUi(language);
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    const onDown = (event) => { if (!ref.current?.contains(event.target)) setOpen(false); };
    const onKey = (event) => { if (event.key === 'Escape') setOpen(false); };
    document.addEventListener('pointerdown', onDown);
    window.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('pointerdown', onDown); window.removeEventListener('keydown', onKey); };
  }, []);
  return <div className={`advisor${open ? ' open' : ''}`} ref={ref}>
    <div className="advisor-panel" role="dialog" aria-label={copy.advisorTitle}>
      <strong>{copy.advisorTitle}</strong>
      <p>{copy.advisorText}</p>
      <small className="advisor-note">{copy.advisorAvatarNote}</small>
      <a className="button" href={consultationUrl(copy.initialConsultation, language)} target="_blank" rel="noreferrer">{copy.whatsappEnquiry} <Icon name="arrow" size={15} /></a>
    </div>
    <button type="button" className="advisor-fab" aria-expanded={open} aria-label={copy.whatsappEnquiry} onClick={() => setOpen(!open)}>
      <span className="advisor-avatar" aria-hidden="true"><img src="/images/avatars/advisor-clean.jpg" alt="" /></span>
      {copy.whatsappEnquiry}
    </button>
  </div>;
}

function StickyConsultBar({ navigate, language }) {
  const copy = getUi(language);
  return <div className="sticky-consult">
    <a className="button" href={consultationUrl(copy.initialConsultation, language)} target="_blank" rel="noreferrer"><Icon name="chat" size={15} />{copy.dockWhatsApp}</a>
    <button type="button" className="button button-secondary" onClick={() => navigate('/contact#contact-enquiry')}>{copy.dockEnquiry}</button>
  </div>;
}

export function SiteShell({ children, navigate, path, language, setLanguage }) {
  const copy = getUi(language);
  const [cookieVisible, setCookieVisible] = useState(() => !['essential', 'rejected'].includes(readPreference('winfo-cookie-choice')));
  return <><Header navigate={navigate} path={path} language={language} setLanguage={setLanguage} />{children}<Footer navigate={navigate} language={language} openCookieSettings={() => setCookieVisible(true)} /><StickyConsultBar navigate={navigate} language={language} /><AdvisorWidget language={language} /><CookieNotice language={language} visible={cookieVisible} setVisible={setCookieVisible} /></>;
}
