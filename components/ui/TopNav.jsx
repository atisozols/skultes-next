'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, useEffect, useRef } from 'react';
import { useReducedMotion } from 'framer-motion';
import { useOccupancy, peopleLabel } from '@/hooks/queries/useOccupancy';
import { Button } from './Button';
import { MdPerson } from 'react-icons/md';

// Menu sections for navigation
const MENU_SECTIONS = [
  { id: 'main', label: 'Lielā zāle' },
  { id: 'private', label: 'Privātā zāle' },
  { id: 'digital', label: 'Digitāla platforma' },
  { id: 'coaches', label: 'Treneri' },
  { id: 'pricing', label: 'Cenas' },
  { id: 'faq', label: 'BUJ' },
];

const BLUR_AMOUNT = 16;
const BG_OPACITY = 0.6;

const DesktopNav = () => {
  const router = useRouter();
  const { data: occupancy } = useOccupancy();
  const [isFixed, setIsFixed] = useState(false);
  const [isShrunk, setIsShrunk] = useState(false);
  const navbarRef = useRef(null);
  const spacerRef = useRef(null);
  const [isTransparent, setIsTransparent] = useState(true);

  const fixedScrollThreshold = 22;
  const transparencyThreshold = 36;
  const initialHeight = 120;
  const fixedHeight = 80;

  useEffect(() => {
    const handleScroll = () => {
      const scrollPosition = window.scrollY;

      if (scrollPosition <= transparencyThreshold && !isTransparent) {
        setIsTransparent(true);
      } else if (scrollPosition > transparencyThreshold && isTransparent) {
        setIsTransparent(false);
      }

      if (scrollPosition > 16 && !isShrunk) {
        setIsShrunk(true);
      } else if (scrollPosition === 0 && isShrunk) {
        setTimeout(() => {
          setIsShrunk(false);
        }, 150);
      }

      if (scrollPosition >= fixedScrollThreshold && !isFixed) {
        setIsFixed(true);
      } else if (scrollPosition < fixedScrollThreshold && isFixed) {
        setIsFixed(false);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });

    handleScroll();

    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, [isFixed, isShrunk, isTransparent]);

  useEffect(() => {
    if (spacerRef.current) {
      spacerRef.current.style.height = isFixed ? `${initialHeight}px` : '0px';
    }
  }, [isFixed]);

  const handleSectionClick = (sectionId) => {
    const isLoginPage = window.location.pathname.includes('/log-in');

    if (isLoginPage) {
      router.push(`/#${sectionId}`);
    } else {
      const element = document.getElementById(sectionId);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth' });
      } else {
        router.push(`/#${sectionId}`);
      }
    }
  };

  const navbarStyles = {
    width: '100%',
    maxWidth: isShrunk ? '968px' : '100%',
    margin: isShrunk ? '0 auto' : '0',
    borderRadius: isShrunk ? '20px' : '0',
    backdropFilter: !isTransparent ? `blur(${BLUR_AMOUNT}px)` : 'none',
    backgroundColor: !isTransparent ? `rgba(0, 0, 0, ${BG_OPACITY})` : '',
    transition:
      'max-width 0.3s ease, margin 0.3s ease, border-radius 0.3s ease, backdrop-filter 0.15s ease, background-color 0.15s ease, box-shadow 0.15s ease',
  };

  const containerStyles = {
    height: isFixed ? `${fixedHeight}px` : `${initialHeight}px`,
    paddingTop: isFixed ? `${initialHeight - fixedHeight}px` : '0',
    paddingBottom: isFixed ? `${initialHeight - fixedHeight}px` : '0',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    transition: 'none',
  };

  const wrapperStyle = {
    position: isFixed ? 'fixed' : 'relative',
    top: 18,
    left: 0,
    right: 0,
    zIndex: 40,
    display: 'flex',
    justifyContent: 'center',
    transition: 'none',
  };

  return (
    <>
      <div className="relative z-40">
        <LiveBanner live={occupancy?.live || null} />
      </div>
      <div ref={spacerRef} />

      <div ref={navbarRef} style={wrapperStyle}>
        <div className="w-full" style={navbarStyles}>
          <div className="container mx-auto px-6" style={containerStyles}>
            <Link href="/" className="flex items-center">
              <Image
                className="h-10 w-auto"
                src="/logo_red.png"
                alt="Ozols Logo"
                width={750}
                height={204}
              />
            </Link>

            <div className="flex items-center space-x-8">
              {MENU_SECTIONS.map((section) => (
                <button
                  key={section.id}
                  onClick={() => handleSectionClick(section.id)}
                  className="font-light text-foreground transition-colors duration-200 hover:text-accent"
                >
                  {section.label}
                </button>
              ))}
            </div>
            <Button href="/log-in" className="font-medium uppercase">
              <MdPerson className="mr-0.5 text-xl" />
              Ienākt
            </Button>
          </div>
        </div>
      </div>
    </>
  );
};

const BANNER_H = 36;
const NAV_H = 68;
const EASE = 'cubic-bezier(0.23, 1, 0.32, 1)';

/** "Lielajā zālē šobrīd trenējas N cilvēki" strip. Renders nothing when the API hides the count. */
export const LiveBanner = ({ live }) =>
  live ? (
    <div
      role="status"
      className="flex items-center justify-center gap-2.5 bg-black text-[13px] leading-[18px]"
      style={{ height: BANNER_H, borderBottom: '1px solid #1c1c1e' }}
    >
      <span className="live-dot" aria-hidden />
      <span style={{ color: '#b3b3b3' }}>
        Lielajā zālē šobrīd trenējas <span className="font-semibold tabular-nums text-white">{peopleLabel(live)}</span>
      </span>
    </div>
  ) : null;

const MOBILE_SECTIONS = [
  { id: 'main', label: 'Lielā zāle' },
  { id: 'private', label: 'Privātā zāle' },
  { id: 'pricing', label: 'Cenas' },
  { id: 'coaches', label: 'Treneri' },
  { id: 'faq', label: 'BUJ' },
];

/**
 * Mobile header. Changes state on scroll thresholds rather than scrubbing:
 * full width at the top, a floating pill once scrolled (the live banner leaves
 * completely), hidden while scrolling down past the hero, back on scroll up.
 */
const MobileNav = () => {
  const router = useRouter();
  const [menu, setMenu] = useState(false);
  const [compactScroll, setCompact] = useState(false);
  const [hidden, setHidden] = useState(false);
  const lastY = useRef(0);
  const reduce = useReducedMotion();
  const { data } = useOccupancy();
  const live = data?.live || null;

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      const dy = y - lastY.current;
      lastY.current = y;
      setCompact(y > 24);
      if (y < 600) setHidden(false);
      else if (dy > 6) setHidden(true);
      else if (dy < -6) setHidden(false);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = menu ? 'hidden' : '';
    if (!menu) return undefined;
    const onKey = (e) => e.key === 'Escape' && setMenu(false);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [menu]);

  const banner = live ? BANNER_H : 0;
  const compact = compactScroll || menu;
  let hdrY = compact ? -banner : 0;
  let navY = compact && !menu ? 10 : 0;
  if (hidden && !menu) {
    hdrY = -(banner + NAV_H + 20);
    navY = 0;
  }
  const pill = compact && !menu;
  const t = reduce ? 'opacity 200ms ease' : `transform 320ms ${EASE}`;

  const goTo = (id) => {
    setMenu(false);
    if (window.location.pathname.includes('/log-in')) {
      router.push(`/#${id}`);
      return;
    }
    // Release the scroll lock first, otherwise iOS ignores the scroll.
    document.body.style.overflow = '';
    requestAnimationFrame(() => {
      const el = document.getElementById(id) || document.getElementById('pricing');
      if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 70, behavior: reduce ? 'auto' : 'smooth' });
      else router.push(`/#${id}`);
    });
  };

  const toTop = () => {
    setMenu(false);
    if (window.location.pathname !== '/') router.push('/');
    else window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
  };

  const itemStyle = (i, base = 60, step = 35) => ({
    opacity: menu ? 1 : 0,
    transform: reduce ? 'none' : `translateY(${menu ? 0 : 12}px)`,
    transition: `opacity 260ms ease, transform 320ms ${EASE}`,
    transitionDelay: menu ? `${base + i * step}ms` : '0ms',
  });

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-40" style={{ transform: `translateY(${hdrY}px)`, transition: t }}>
        <LiveBanner live={live} />
        <div className="relative" style={{ height: NAV_H, transform: `translateY(${navY}px)`, transition: t }}>
          <div
            aria-hidden
            className="absolute inset-0"
            style={{
              clipPath: pill ? 'inset(0px 10px 0px 10px round 16px)' : 'inset(0px 0px 0px 0px round 0px)',
              backgroundColor: menu ? 'rgba(0,0,0,1)' : pill ? 'rgba(0,0,0,0.6)' : 'rgba(0,0,0,0)',
              backdropFilter: pill ? 'blur(16px)' : 'blur(0px)',
              WebkitBackdropFilter: pill ? 'blur(16px)' : 'blur(0px)',
              transition: `clip-path 320ms ${EASE}, background-color 220ms ease, backdrop-filter 220ms ease, -webkit-backdrop-filter 220ms ease`,
            }}
          />
          <nav aria-label="Galvenā" className="relative flex items-center justify-between px-[22px]" style={{ height: NAV_H }}>
            <Link
              href="/log-in"
              aria-label="Ienākt"
              className="flex h-11 w-11 items-center justify-start"
              style={{ transform: pill ? 'translateX(12px)' : 'none', transition: t }}
            >
              <MdPerson className="text-[22px] text-accent" aria-hidden />
            </Link>
            <button
              type="button"
              onClick={toTop}
              aria-label="Uz sākumu"
              className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
            >
              <Image className="block h-10 w-auto" src="/logo_red.png" alt="Ozols" width={750} height={204} priority />
            </button>
            <button
              type="button"
              onClick={() => {
                setHidden(false);
                setMenu((m) => !m);
              }}
              aria-label="Izvēlne"
              aria-expanded={menu}
              aria-controls="mobile-menu"
              className="relative h-11 w-11"
              style={{ transform: pill ? 'translateX(-12px)' : 'none', transition: t }}
            >
              {[menu ? 'rotate(45deg)' : 'translateY(-6px)', null, menu ? 'rotate(-45deg)' : 'translateY(6px)'].map((tr, i) => (
                <span
                  key={i}
                  className="absolute right-0 top-1/2 -mt-px block h-0.5 w-5 rounded-full bg-accent"
                  style={{
                    transform: tr || 'none',
                    opacity: i === 1 && menu ? 0 : 1,
                    transition: `transform 200ms ${EASE}, opacity 150ms ease`,
                  }}
                />
              ))}
            </button>
          </nav>
        </div>
      </header>

      <div
        id="mobile-menu"
        aria-hidden={!menu}
        className="fixed inset-0 z-[39] flex flex-col bg-black px-5 pb-[max(34px,env(safe-area-inset-bottom))]"
        style={{
          paddingTop: NAV_H + 24,
          opacity: menu ? 1 : 0,
          visibility: menu ? 'visible' : 'hidden',
          transition: menu ? 'opacity 220ms ease, visibility 0s' : 'opacity 220ms ease, visibility 0s linear 220ms',
        }}
      >
        <ul className="flex flex-col gap-1">
          {MOBILE_SECTIONS.map((s, i) => (
            <li key={s.id} style={itemStyle(i)}>
              <button
                type="button"
                tabIndex={menu ? 0 : -1}
                onClick={() => goTo(s.id)}
                className="w-full px-1 py-3 text-left text-[28px] font-light leading-9 text-white"
              >
                {s.label}
              </button>
            </li>
          ))}
        </ul>
        <div className="flex-1" />
        <div style={itemStyle(0, 260, 0)}>
          {live && (
            <div className="flex items-center gap-2.5 px-1 pb-4 text-sm" style={{ color: '#b3b3b3' }}>
              <span className="live-dot" aria-hidden />
              <span>
                Šobrīd trenējas <span className="font-semibold text-white">{peopleLabel(live)}</span>
              </span>
            </div>
          )}
          <div className="grid grid-cols-2 gap-3">
            <Link
              href="/log-in"
              tabIndex={menu ? 0 : -1}
              className="flex justify-center rounded-lg border border-accent px-4 py-[11px] font-medium uppercase text-accent transition-transform duration-150 active:scale-[0.97]"
            >
              Ienākt
            </Link>
            <Link
              href="/register"
              tabIndex={menu ? 0 : -1}
              className="flex justify-center rounded-lg bg-accent px-4 py-3 font-medium uppercase text-black transition-transform duration-150 active:scale-[0.97]"
            >
              Reģistrēties
            </Link>
          </div>
        </div>
      </div>
    </>
  );
};

const TopNav = () => {
  const [isDesktop, setIsDesktop] = useState(false);
  const [hasMounted, setHasMounted] = useState(false);

  useEffect(() => {
    const handleResize = () => {
      setIsDesktop(window.innerWidth >= 1024);
    };

    window.addEventListener('resize', handleResize, { passive: true });
    handleResize();
    setHasMounted(true);

    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  if (!hasMounted) {
    // Optionally, render a skeleton or nothing while mounting
    return null;
  }

  return isDesktop ? <DesktopNav /> : <MobileNav />;
};

export default TopNav;
