import { Fragment, useId, useState } from 'react';
import { toSimplified } from '../content/site';
import { serviceFinderCopy } from '../content/serviceFinder';
import { Icon } from './SiteShell';
import { Reveal, SectionHeading } from './Sections';

export function ServiceFinder({ language, navigate }) {
  const baseCopy = language === 'en' ? serviceFinderCopy.en : serviceFinderCopy['zh-Hant'];
  const copy = language === 'zh-Hans' ? toSimplified(baseCopy) : baseCopy;
  const [selected, setSelected] = useState(null);
  const resultId = useId();
  const current = copy.options.find(option => option.id === selected);
  const followLink = (event, to) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    event.preventDefault();
    navigate(to);
  };
  const result = (
    <div id={resultId} className={`finder-result${current ? '' : ' finder-result-empty'}`}>
      <h3>{current?.title || copy.emptyTitle}</h3>
      <p>{current?.text || copy.emptyText}</p>
      {current && (
        <div className="finder-links">
          {current.links.map(link => (
            <a className="button button-light" key={link.to} href={link.to}
              onClick={event => followLink(event, link.to)}>
              {link.label}<Icon name="arrow" size={16} />
            </a>
          ))}
        </div>
      )}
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
                    checked={selected === option.id} onChange={() => setSelected(option.id)} />
                  <span>{option.label}</span><Icon name="chevron" size={16} />
                </label>
                {selected === option.id && result}
              </Fragment>
            ))}
            {!current && result}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
