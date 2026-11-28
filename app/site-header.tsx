export function SiteHeader({ page }: { page: 'tu-vi' | 'kinh-dich' }) {
  const isIChing = page === 'kinh-dich';
  return (
    <header className="topbar">
      <a className="brand" href="/">
        <span className="seal" aria-hidden="true">{isIChing ? '易' : '紫'}</span>
        <span><b>TỬ VI 247</b><small>LẬP LÁ SỐ · TRA CỨU · KHÁM PHÁ</small></span>
      </a>
      <nav className="main-nav" aria-label="Điều hướng chính">
        <a className="nav-link" href="/" aria-current={isIChing ? undefined : 'page'}>Tử Vi</a>
        <a className="nav-link" href="/kinh-dich/" aria-current={isIChing ? 'page' : undefined}>Kinh Dịch</a>
      </nav>
      <span className="top-note">{isIChing ? 'Công cụ Kinh Dịch tiếng Việt' : 'Công cụ Tử Vi Đẩu Số tiếng Việt'}</span>
    </header>
  );
}
