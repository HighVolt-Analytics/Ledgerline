import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ChevronDown, Menu, X } from 'lucide-react';
import Logo from '../ui/Logo';
import { navLinks, productNav, externalLinks, tourPath, partnershipPath, productsPath } from '../../data/navigation';
import { scrollToSection } from '../../utils/scroll';

export default function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [productOpen, setProductOpen] = useState(false);
  const productMenuRef = useRef(null);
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
    return () => {
      document.body.style.overflow = '';
    };
  }, [menuOpen]);

  useEffect(() => {
    setMenuOpen(false);
    setProductOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    if (!productOpen) return undefined;
    const onPointerDown = (event) => {
      if (!productMenuRef.current?.contains(event.target)) setProductOpen(false);
    };
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setProductOpen(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [productOpen]);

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
    setProductOpen(false);
    if (isHome) {
      scrollToSection(id);
      return;
    }
    navigate(`/#${id}`);
  };

  const goToProduct = (slug) => {
    setMenuOpen(false);
    setProductOpen(false);
    navigate({ pathname: '/', search: `?product=${slug}`, hash: 'product' });
    if (isHome) window.setTimeout(() => scrollToSection('product'), 80);
  };

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-4 sm:pt-4 lg:px-6">
      <div
        className={`mx-auto w-full max-w-[1480px] overflow-visible rounded-2xl border transition-all duration-300 ${
          scrolled
            ? 'border-border bg-background/90 shadow-lg backdrop-blur-xl'
            : 'border-border/70 bg-card/75 shadow-md backdrop-blur-md'
        }`}
      >
        <nav className="flex h-14 min-w-0 items-center justify-between gap-3 px-3 sm:h-[3.75rem] sm:gap-4 sm:px-6">
          <button
            type="button"
            onClick={goHome}
            className="hover-elevate inline-flex min-w-0 shrink items-center gap-2 rounded-md px-1"
            aria-label="Quantum Ledger Line home"
          >
            <Logo className="h-7 w-auto shrink-0 sm:h-8" />
            <span className="brand-wordmark max-sm:hidden">Quantum Ledger Line</span>
          </button>

          <div className="hidden items-center gap-3 xl:flex xl:gap-4 2xl:gap-6">
            {navLinks.map((link, i) =>
              link.menu === 'products' ? (
                <div key={`${link.label}-${i}`} className="relative" ref={productMenuRef}>
                  <button
                    type="button"
                    aria-expanded={productOpen}
                    aria-haspopup="menu"
                    onClick={() => setProductOpen((open) => !open)}
                    className="group relative inline-flex items-center gap-1 whitespace-nowrap text-[13px] text-muted-foreground transition-colors hover:text-foreground 2xl:text-sm"
                  >
                    {link.label}
                    <ChevronDown className={`h-3.5 w-3.5 transition-transform ${productOpen ? 'rotate-180' : ''}`} />
                    <span className="absolute -bottom-1.5 left-0 h-px w-0 bg-primary transition-all duration-200 group-hover:w-full" />
                  </button>
                  {productOpen ? (
                    <div
                      role="menu"
                      className="absolute left-0 top-full z-50 mt-3 min-w-[220px] rounded-xl border border-border bg-background py-1.5 shadow-lg"
                    >
                      {productNav.map((product) => (
                        <button
                          key={product.slug}
                          type="button"
                          role="menuitem"
                          onClick={() => goToProduct(product.slug)}
                          className="block w-full px-4 py-2.5 text-left text-sm text-muted-foreground hover:bg-muted/50 hover:text-foreground"
                        >
                          {product.label}
                        </button>
                      ))}
                    </div>
                  ) : null}
                </div>
              ) : link.path ? (
                <Link
                  key={`${link.label}-${i}`}
                  to={link.path}
                  className={`group relative whitespace-nowrap text-[13px] transition-colors hover:text-foreground 2xl:text-sm ${
                    location.pathname === link.path ? 'text-foreground' : 'text-muted-foreground'
                  }`}
                >
                  {link.label}
                  <span className="absolute -bottom-1.5 left-0 h-px w-0 bg-primary transition-all duration-200 group-hover:w-full" />
                </Link>
              ) : (
                <button
                  key={`${link.label}-${i}`}
                  type="button"
                  onClick={() => goToSection(link.id)}
                  className="group relative whitespace-nowrap text-[13px] text-muted-foreground transition-colors hover:text-foreground 2xl:text-sm"
                >
                  {link.label}
                  <span className="absolute -bottom-1.5 left-0 h-px w-0 bg-primary transition-all duration-200 group-hover:w-full" />
                </button>
              )
            )}
          </div>

          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            <a
              href={externalLinks.signin}
              className="hidden rounded-full border border-border px-4 py-2 text-sm text-muted-foreground hover-elevate active-elevate-2 sm:inline-flex"
            >
              Sign in
            </a>
            <Link
              to={tourPath}
              className="tour-cta hidden whitespace-nowrap rounded-full border px-4 py-2 text-sm hover-elevate active-elevate-2 lg:inline-flex"
            >
              Take a tour
            </Link>
            <span className="partner-cta-wrap">
              <a
                href={partnershipPath}
                className={`partner-cta${onPartnership ? ' is-active' : ''}`}
                aria-current={onPartnership ? 'page' : undefined}
              >
                <span>Join Partnership</span>
              </a>
            </span>
            <button
              type="button"
              onClick={() => setMenuOpen((o) => !o)}
              aria-label="Toggle menu"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border text-foreground hover-elevate xl:hidden"
            >
              {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </nav>
      </div>

      {menuOpen && (
        <div className="fixed inset-0 z-[60] flex flex-col bg-background xl:hidden">
          <div className="flex h-14 items-center justify-between px-6 sm:h-[3.75rem]">
            <button
              type="button"
              onClick={goHome}
              className="inline-flex min-w-0 items-center gap-2"
              aria-label="Quantum Ledger Line home"
            >
              <Logo className="h-7 w-auto shrink-0 sm:h-8" />
              <span className="brand-wordmark">Quantum Ledger Line</span>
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
              link.menu === 'products' ? (
                <Link
                  key={`mobile-${link.label}-${i}`}
                  to={productsPath}
                  onClick={() => setMenuOpen(false)}
                  className="rounded-xl px-4 py-4 text-left text-lg font-medium text-foreground hover-elevate"
                >
                  {link.label}
                </Link>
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
              className="mt-2 rounded-full border border-border px-4 py-3.5 text-center text-base text-muted-foreground"
            >
              Sign in
            </a>
            <Link
              to={tourPath}
              onClick={() => setMenuOpen(false)}
              className="tour-cta mt-2 rounded-full border px-4 py-3.5 text-center text-base"
            >
              Take a tour
            </Link>
            <span className="partner-cta-wrap partner-cta-wrap--block mt-3">
              <a
                href={partnershipPath}
                onClick={() => setMenuOpen(false)}
                className={`partner-cta partner-cta--block${onPartnership ? ' is-active' : ''}`}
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
