const navigation = [
  { label: "Discover", href: "#featured" },
  { label: "Categories", href: "#categories" },
  { label: "Our story", href: "#about" },
];

export function SiteHeader() {
  return (
    <header className="site-header">
      <div className="page-container">
        <div className="header-main">
          <a className="brand" href="#home" aria-label="Bechedaw home">
            <span className="brand-mark" aria-hidden="true">
              B
            </span>
            <span>bechedaw</span>
            <span className="brand-period" aria-hidden="true">
              .
            </span>
          </a>

          <nav className="desktop-nav" aria-label="Main navigation">
            {navigation.map((item) => (
              <a key={item.label} href={item.href}>
                {item.label}
              </a>
            ))}
          </nav>

          <a className="button button-header" href="#featured">
            Start exploring <span aria-hidden="true">↗</span>
          </a>
        </div>
        <nav className="mobile-nav" aria-label="Mobile navigation">
          {navigation.map((item) => (
            <a key={item.label} href={item.href}>
              {item.label}
            </a>
          ))}
        </nav>
      </div>
    </header>
  );
}
