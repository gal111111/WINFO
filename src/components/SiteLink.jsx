export function SiteLink({ to, navigate, children, ...attributes }) {
  function follow(event) {
    if (!navigate || event.defaultPrevented || event.button !== 0
      || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    navigate(to);
  }

  return <a {...attributes} href={to} onClick={follow}>{children}</a>;
}
