import { useEffect, useRef, useState } from 'react';
import { toSimplified } from '../content/site';
import { searchServices } from '../lib/serviceSearch';
import { SiteLink } from './SiteLink';

export function ServiceSearch({ language, groups, pages, navigate, closeMenu }) {
  const dialog = useRef(null);
  const field = useRef(null);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(false);
  const en = language === 'en';
  const t = (english, chinese) => en ? english : language === 'zh-Hans' ? toSimplified(chinese) : chinese;
  const title = t('Search WINFO', '搜尋 WINFO 服務');
  const entries = [...groups.flatMap(group => group.items), ...pages.map(([title, to]) => ({ title, to }))];
  const results = active ? searchServices(entries, query, toSimplified) : [];

  function open() {
    closeMenu();
    setActive(true);
    setQuery('');
    dialog.current.showModal();
    field.current.focus();
    dialog.current.querySelector('ul').scrollTop = 0;
  }
  useEffect(() => {
    function shortcut(event) {
      if (!(event.metaKey || event.ctrlKey) || event.key.toLowerCase() !== 'k'
          || event.isComposing || event.target.closest('input, textarea, select, [contenteditable]')) return;
      event.preventDefault();
      open();
    }
    document.addEventListener('keydown', shortcut);
    return () => document.removeEventListener('keydown', shortcut);
  });

  function onKey(event) {
    if (event.isComposing || event.nativeEvent.isComposing) return;
    const links = Array.from(dialog.current.querySelectorAll('a'));
    if (event.key === 'Enter' && event.target === field.current && query.trim()) {
      event.preventDefault();
      links[0]?.click();
      return;
    }
    if (!['ArrowUp', 'ArrowDown'].includes(event.key) || !links.length) return;
    event.preventDefault();
    const index = links.indexOf(event.target);
    const next = event.key === 'ArrowDown' ? index + 1 : index === -1 ? links.length - 1 : index - 1;
    (links[next] || field.current).focus();
  }

  return <>
    <button className="service-search-open" type="button" aria-label={title} aria-haspopup="dialog"
      aria-keyshortcuts="Control+k Meta+k" onClick={open} title={title}>
      <svg width="21" height="21" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8">
        <circle cx="10.5" cy="10.5" r="7.2"/><path d="m16 16 5 5" strokeLinecap="round"/>
      </svg>
    </button>
    <dialog ref={dialog} className="service-search" onClose={() => setActive(false)} aria-label={title} onKeyDown={onKey}
      onClick={event => { if (event.target === dialog.current) dialog.current.close(); }}>
      <div>
        <div className="search-head">
          <input type="search" ref={field} aria-label={title} placeholder={t('Search setup, BUD, fees…', '搜尋公司註冊、BUD、收費…')}
            value={query} onChange={event => { setQuery(event.target.value); dialog.current.querySelector('ul').scrollTop = 0; }} />
          <button type="button" aria-label={t('Close search', '關閉搜尋')} onClick={() => dialog.current.close()}>×</button>
        </div>
        <p role="status">{query.trim() ? t(`${results.length} results`, `找到 ${results.length} 項結果`) : t('Services & resources', '服務及實用資料')}</p>
        <ul>
          {(results.length ? results : [{ title: t('Ask an adviser', '直接向顧問查詢'), to: '/contact#contact-enquiry' }]).map(item =>
            <li key={item.to}>
              <SiteLink to={item.to} navigate={to => { dialog.current.close(); navigate(to); }}>
                <span>{item.title}{item.description && <small>{item.description}</small>}</span><span aria-hidden="true">↗</span>
              </SiteLink>
            </li>
          )}
        </ul>
      </div>
    </dialog>
  </>;
}
