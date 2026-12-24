import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ChevronDown, Menu, X } from 'lucide-react';
import Logo from '../ui/Logo';
import { navLinks, externalLinks, partnershipPath } from '../../data/navigation';
import { industries } from '../../data/industries';
import { scrollToSection } from '../../utils/scroll';

export default function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [industriesOpen, setIndustriesOpen] = useState(false);
  const industriesMenuRef = useRef(null);
  const location = useLocation();
  const navigate = useNavigate();
  const isHome = location.pathname === '/';

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : '';
    setIndustriesOpen(false);
    return () => {
      document.body.style.overflow = '';
    };
  }, [menuOpen]);

  useEffect(() => {
    setMenuOpen(false);
    setIndustriesOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    // The mobile menu has its own Industries toggle, outside the desktop dropdown.
    if (!industriesOpen || menuOpen) return undefined;
    const onPointerDown = (event) => {
      if (!industriesMenuRef.current?.contains(event.target)) setIndustriesOpen(false);
    };
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setIndustriesOpen(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [industriesOpen, menuOpen]);

  useEffect(() => {
    if (!isHome) return;
    const hash = location.hash?.replace('#', '');
    if (!hash) return;
    const timer = window.setTimeout(() => scrollToSection(hash), 80);
    return () => window.clearTimeout(timer);
  }, [isHome, location.hash]);

  const goHome = () => {
    if (isHome) {
      scrollToSection('hero');
      setMenuOpen(false);
      return;
    }
    navigate('/');
    setMenuOpen(false);
  };

  const onPartnership = location.pathname === partnershipPath;

  const goToSection = (id) => {
    setMenuOpen(false);
    setIndustriesOpen(false);
    if (isHome) {
      scrollToSection(id);
      return;
    }
    navigate(`/#${id}`);
  };

  return (
    <header className={`fixed inset-x-0 top-0 z-50 bg-white ${scrolled ? 'border-b border-black/10' : ''}`}>
      <nav className="mx-auto flex h-16 w-full max-w-none items-center gap-3 pl-4 pr-5 sm:pl-5 sm:pr-6">
        <button
          type="button"
          onClick={goHome}
          className="inline-flex min-w-0 shrink-0 items-center gap-1.5"
          aria-label="Quantum Ledger Line home"
        >
          <Logo className="h-6 w-auto shrink-0" />
          <span className="brand-wordmark brand-wordmark-nav max-sm:hidden">Quantum Ledger Line</span>
        </button>

        <div className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-0.5 xl:flex 2xl:gap-1">
          {navLinks.map((link, i) =>
            link.menu === 'industries' ? (
              <div key={`${link.label}-${i}`} className="relative" ref={industriesMenuRef}>
                <button
                  type="button"
                  aria-expanded={industriesOpen}
                  aria-haspopup="menu"
                  onClick={() => setIndustriesOpen((open) => !open)}
                  className="inline-flex items-center gap-1 whitespace-nowrap rounded-md px-2 py-2 text-[12px] 2xl:px-2.5 font-medium text-[#1c1c1c] transition-colors hover:text-black"
                >
                  {link.label}
                  <ChevronDown className={`h-3.5 w-3.5 transition-transform ${industriesOpen ? 'rotate-180' : ''}`} />
                </button>
                {industriesOpen ? (
                  <div
                    role="menu"
                    className="absolute left-0 top-full z-50 mt-3 min-w-[220px] rounded-xl border border-black/10 bg-white py-1.5 shadow-lg"
                  >
                    {industries.map(({ name, slug, client, href }) => (
                      <Link
                        key={slug}
                        role="menuitem"
                        to={href || `/#industry-${slug}`}
                        onClick={() => setIndustriesOpen(false)}
                        className="block px-4 py-2 hover:bg-black/[0.04]"
                      >
                        <span className="block text-sm text-[#1c1c1c]">{name}</span>
                        <span className="block text-xs text-[#6b6b6b]">
                          {client}
                          {href ? ' story' : ''}
                        </span>
                      </Link>
                    ))}
                  </div>
                ) : null}
              </div>
            ) : link.href ? (
              <a
                key={`${link.label}-${i}`}
                href={link.href}
                className={`whitespace-nowrap rounded-md px-2 py-2 text-[12px] 2xl:px-2.5 font-medium transition-colors hover:text-black ${
                  location.pathname === link.href ? 'text-black' : 'text-[#1c1c1c]'
                }`}
              >
                {link.label}
              </a>
            ) : link.path ? (
              <Link
                key={`${link.label}-${i}`}
                to={link.path}
                className={`whitespace-nowrap rounded-md px-2 py-2 text-[12px] 2xl:px-2.5 font-medium transition-colors hover:text-black ${
                  location.pathname === link.path ? 'text-black' : 'text-[#1c1c1c]'
                }`}
              >
                {link.label}
              </Link>
            ) : (
              <button
                key={`${link.label}-${i}`}
                type="button"
                onClick={() => goToSection(link.id)}
                className="whitespace-nowrap rounded-md px-2 py-2 text-[12px] 2xl:px-2.5 font-medium text-[#1c1c1c] transition-colors hover:text-black"
              >
                {link.label}
              </button>
            )
          )}
        </div>

        <div className="ml-auto flex shrink-0 items-center gap-2">
          <a
            href={externalLinks.signin}
            className="hidden rounded-lg border border-[#e7e7e7] bg-white px-3.5 py-2 text-[12px] font-medium text-[#1c1c1c] sm:inline-flex"
          >
            Sign in
          </a>
          <span className="partner-cta-wrap partner-cta-wrap--nav partner-cta-wrap--desktop">
            <a
              href={partnershipPath}
              className={`partner-cta partner-cta--nav${onPartnership ? ' is-active' : ''}`}
              aria-current={onPartnership ? 'page' : undefined}
            >
              <span>Join Partnership</span>
            </a>
          </span>
          <button
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            aria-label="Toggle menu"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#e7e7e7] text-[#1c1c1c] xl:hidden"
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </nav>

      {menuOpen && (
        <div className="site-mobile-menu fixed inset-0 z-[60] flex flex-col bg-background xl:hidden">
          <div className="flex h-14 items-center justify-between px-6 sm:h-[3.75rem]">
            <button
              type="button"
              onClick={goHome}
              className="inline-flex min-w-0 items-center gap-2"
              aria-label="Quantum Ledger Line home"
            >
              <Logo className="h-6 w-auto shrink-0" />
              <span className="brand-wordmark brand-wordmark-nav">Quantum Ledger Line</span>
            </button>
            <button
              type="button"
              onClick={() => setMenuOpen(false)}
              aria-label="Close menu"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border text-foreground hover-elevate"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="flex flex-1 flex-col gap-1 overflow-y-auto px-6 pb-8 pt-4">
            {navLinks.map((link, i) =>
              link.menu === 'industries' ? (
                <div key={`mobile-${link.label}-${i}`}>
                  <button
                    type="button"
                    aria-expanded={industriesOpen}
                    onClick={() => setIndustriesOpen((open) => !open)}
                    className="flex w-full items-center justify-between rounded-xl px-4 py-4 text-left text-lg font-medium text-foreground hover-elevate"
                  >
                    {link.label}
                    <ChevronDown className={`h-5 w-5 transition-transform ${industriesOpen ? 'rotate-180' : ''}`} />
                  </button>
                  {industriesOpen
                    ? industries.map(({ name, slug, client, href }) => (
                        <Link
                          key={slug}
                          to={href || `/#industry-${slug}`}
                          onClick={() => setMenuOpen(false)}
                          className="flex items-baseline justify-between gap-4 rounded-xl px-4 py-3 pl-7 text-base text-foreground hover-elevate"
                        >
                          {name}
                          <span className="text-sm text-muted-foreground">{client}</span>
                        </Link>
                      ))
                    : null}
                </div>
              ) : link.href ? (
                <a
                  key={`mobile-${link.label}-${i}`}
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  className="rounded-xl px-4 py-4 text-left text-lg font-medium text-foreground hover-elevate"
                >
                  {link.label}
                </a>
              ) : link.path ? (
                <Link
                  key={`mobile-${link.label}-${i}`}
                  to={link.path}
                  onClick={() => setMenuOpen(false)}
                  className="rounded-xl px-4 py-4 text-left text-lg font-medium text-foreground hover-elevate"
                >
                  {link.label}
                </Link>
              ) : (
                <button
                  key={`mobile-${link.label}-${i}`}
                  type="button"
                  onClick={() => goToSection(link.id)}
                  className="rounded-xl px-4 py-4 text-left text-lg font-medium text-foreground hover-elevate"
                >
                  {link.label}
                </button>
              )
            )}
            <a
              href={externalLinks.signin}
              onClick={() => setMenuOpen(false)}
              className="mt-3 rounded-lg border border-[#e7e7e7] px-4 py-3.5 text-center text-base font-medium text-[#1c1c1c]"
            >
              Sign in
            </a>
            <span className="partner-cta-wrap partner-cta-wrap--nav partner-cta-wrap--block mt-3">
              <a
                href={partnershipPath}
                onClick={() => setMenuOpen(false)}
                className={`partner-cta partner-cta--nav partner-cta--block${onPartnership ? ' is-active' : ''}`}
                aria-current={onPartnership ? 'page' : undefined}
              >
                <span>Join Partnership</span>
              </a>
            </span>
          </div>
        </div>
      )}
    </header>
  );
}
