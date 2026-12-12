import { Fragment, useId, useState } from 'react';
import { getUi, toSimplified } from '../content/site';
import { serviceFinderCopy } from '../content/serviceFinder';
import { contactEnquiryUrl, enquiryServiceLabel } from '../lib/enquiryService';
import { Icon, consultationUrl } from './SiteShell';
import { SiteLink } from './SiteLink';
import { Reveal, SectionHeading } from './Sections';

const servicePhotos = {
  setup: '/images/journey-start.webp',
  bud: '/images/finder-bud-hero.webp',
  compliance: '/images/finder-compliance-desk.webp',
  'cross-border': '/images/finder-cross-border.webp',
};

export function ServiceFinder({ language, navigate }) {
  const baseCopy = language === 'en' ? serviceFinderCopy.en : serviceFinderCopy['zh-Hant'];
  const copy = language === 'zh-Hans' ? toSimplified(baseCopy) : baseCopy;
  const ui = getUi(language);
  const [selected, setSelected] = useState('setup');
  const [ready, setReady] = useState({});
  const checked = ready[selected] || [];
  function toggle(item) {
    setReady({ ...ready, [selected]: checked.includes(item) ? checked.filter(entry => entry !== item) : [...checked, item] });
  }
  const resultId = useId();
  const current = copy.options.find(option => option.id === selected);
  const result = (
    <div id={resultId} className="finder-result">
      <img className="finder-photo" src={servicePhotos[selected]} alt="" loading="lazy" decoding="async" />
      <h3>{current.title}</h3>
      <span className="finder-progress" role="status">
        {language === 'en' ? 'Prepared' : language === 'zh-Hans' ? '已准备' : '已準備'}　{checked.length} / {current.items.length}
      </span>
      <ul className="finder-checks">
        {current.items.map(item => <li key={item}>
          <label><input type="checkbox" checked={checked.includes(item)} onChange={() => toggle(item)} />{item}</label>
        </li>)}
      </ul>
      <div className="finder-contact">
        <a className="button" href={consultationUrl(enquiryServiceLabel(ui, current.service), language)}
          target="_blank" rel="noreferrer"><Icon name="chat" size={17} />{ui.whatsappEnquiry}</a>
        <SiteLink to={contactEnquiryUrl(current.service)} navigate={navigate}>{ui.dockEnquiry}</SiteLink>
      </div>
      <div className="finder-links">
          {current.links.map(link => (
            <SiteLink className="finder-detail" key={link.to} to={link.to} navigate={navigate}>
              {link.label}<Icon name="arrow" size={16} />
            </SiteLink>
          ))}
          {current.id === 'setup' && <SiteLink className="finder-fees" to="/pricing#compare-fees" navigate={navigate}>
            {copy.compareFees}<Icon name="arrow" size={16} />
          </SiteLink>}
      </div>
    </div>
  );

  return (
    <section className="finder-section" id="service-finder" aria-label={copy.question}>
      <div className="container finder-layout">
        <SectionHeading title={copy.title} text={copy.text} />
        <Reveal as="fieldset" className="intent-finder">
          <legend className="sr-only">{copy.question}</legend>
          <p className="sr-only" role="status">{current?.title}</p>
          <div className="finder" style={{ '--finder-option-count': copy.options.length }}>
            {copy.options.map(option => (
              <Fragment key={option.id}>
                <label className={`finder-choice${selected === option.id ? ' active' : ''}`}>
                  <input type="radio" name={resultId} value={option.id} aria-controls={resultId}
                    checked={selected === option.id} onChange={event => {
                      const choice = event.currentTarget.parentElement;
                      setSelected(option.id);
                      if (window.matchMedia('(max-width: 720px)').matches) {
                        requestAnimationFrame(() => choice.scrollIntoView({ block: 'start', behavior: 'instant' }));
                      }
                    }} />
                  <span>{option.label}</span><Icon name="chevron" size={16} />
                </label>
                {selected === option.id && result}
              </Fragment>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
