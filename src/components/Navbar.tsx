'use client';

import React, { useEffect, useState } from 'react';
import { SignInButton, UserButton, useAuth } from '@clerk/nextjs';
import { Menu, X } from 'lucide-react';

const GITHUB_REPO_URL = 'https://github.com/maydhaanshnanda/VentureMetrics';

type NavStyle = 1 | 2 | 3 | 4 | 5;

const NAV_VARIANTS: { id: NavStyle; shortName: string }[] = [
  { id: 1, shortName: '1 · Pill Island' },
  { id: 2, shortName: '2 · Obsidian Bar' },
  { id: 3, shortName: '3 · Forest Glass' },
  { id: 4, shortName: '4 · Split Capsules' },
  { id: 5, shortName: '5 · Top Scrim' },
];

interface NavbarProps {
  hasHistory: boolean;
  onResetToHome: () => void;
  onNavigateSection: (sectionId: string) => void;
}

const BASE_LINKS = [
  { label: 'How It Works', id: 'how-it-works' },
  { label: 'Features', id: 'features' },
  { label: 'Benchmarks', id: 'benchmarks' },
  { label: 'Evaluate', id: 'evaluation-form' },
];

export default function Navbar({
  hasHistory,
  onResetToHome,
  onNavigateSection,
}: NavbarProps) {
  const { isSignedIn } = useAuth();
  const [navStyle, setNavStyle] = useState<NavStyle>(1);
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 40);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen]);

  const navLinks = hasHistory
    ? [...BASE_LINKS, { label: 'History', id: 'history-section' }]
    : BASE_LINKS;

  const handleLinkClick = (sectionId: string) => {
    setMobileOpen(false);
    onNavigateSection(sectionId);
  };

  const handleReset = () => {
    setMobileOpen(false);
    onResetToHome();
  };

  const renderWordmark = () => (
    <button
      type="button"
      onClick={handleReset}
      className="font-display font-extrabold tracking-tight text-base sm:text-lg text-white cursor-pointer select-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D8C78E] rounded-sm"
    >
      Venture<span className="text-[#D8C78E]">Metrics</span>
    </button>
  );

  const renderNavLinks = (linkClassName: string) =>
    navLinks.map((link) => (
      <button
        key={link.id}
        type="button"
        onClick={() => handleLinkClick(link.id)}
        className={`text-xs font-sans font-medium transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D8C78E] rounded-sm ${linkClassName}`}
      >
        {link.label}
      </button>
    ));

  const renderGitHubLink = (extraClass = '') => (
    <a
      href={GITHUB_REPO_URL}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="VentureMetrics on GitHub"
      className={`w-8 h-8 rounded-full border flex items-center justify-center transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D8C78E] ${
        extraClass ||
        'border-white/15 bg-white/[0.06] hover:border-[#D8C78E]/60 hover:text-white text-slate-200'
      }`}
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        className="w-4 h-4 fill-current"
      >
        <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
      </svg>
    </a>
  );

  const renderSignInOrUser = (signInClass: string) =>
    !isSignedIn ? (
      <SignInButton mode="modal">
        <button
          type="button"
          className={`px-3.5 py-1.5 rounded-full text-xs font-sans font-medium border transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D8C78E] ${signInClass}`}
        >
          Sign In
        </button>
      </SignInButton>
    ) : (
      <UserButton />
    );

  const renderEvaluateCta = () => (
    <button
      type="button"
      onClick={() => handleLinkClick('evaluation-form')}
      className="px-4 py-1.5 rounded-full text-xs font-sans font-semibold text-[#050507] bg-[#D8C78E] hover:bg-[#e3d49f] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D8C78E]"
    >
      Evaluate Pitch
    </button>
  );

  const renderMobileTrigger = (extraClass = '') => (
    <div className="flex md:hidden items-center gap-3">
      {isSignedIn && <UserButton />}
      <button
        type="button"
        aria-expanded={mobileOpen}
        aria-controls="mobile-nav-drawer"
        aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
        onClick={() => setMobileOpen((prev) => !prev)}
        className={`p-2 rounded-lg border text-slate-100 hover:border-[#D8C78E]/60 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D8C78E] ${
          extraClass || 'border-white/15 bg-white/[0.06]'
        }`}
      >
        {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
      </button>
    </div>
  );

  const renderMobileDrawer = (floating = false) =>
    mobileOpen && (
      <div
        id="mobile-nav-drawer"
        className={
          floating
            ? `md:hidden pointer-events-auto mt-2 ${
                navStyle === 1 ? 'max-w-5xl' : 'max-w-6xl'
              } mx-auto rounded-2xl border border-white/15 bg-[#09090B]/95 backdrop-blur-2xl shadow-[0_12px_40px_rgba(0,0,0,0.65)] px-6 py-5 space-y-4`
            : 'md:hidden border-t border-white/10 bg-[#050507]/95 backdrop-blur-2xl px-6 py-5 space-y-4'
        }
      >
        <nav aria-label="Mobile Primary" className="flex flex-col gap-3">
          {navLinks.map((link) => (
            <button
              key={link.id}
              type="button"
              onClick={() => handleLinkClick(link.id)}
              className="text-left text-sm font-sans font-medium text-slate-200 hover:text-white py-1 cursor-pointer"
            >
              {link.label}
            </button>
          ))}
        </nav>

        <div className="pt-3 border-t border-white/10 flex flex-wrap items-center gap-3">
          <a
            href={GITHUB_REPO_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="px-3.5 py-1.5 rounded-full text-xs font-sans font-medium text-slate-200 border border-white/15 bg-white/10 hover:border-[#D8C78E]/60 hover:text-white transition-colors"
          >
            GitHub
          </a>

          {!isSignedIn && (
            <SignInButton mode="modal">
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="px-3.5 py-1.5 rounded-full text-xs font-sans font-medium text-white border border-white/15 bg-white/10 hover:border-[#D8C78E]/60 transition-colors cursor-pointer"
              >
                Sign In
              </button>
            </SignInButton>
          )}

          <button
            type="button"
            onClick={() => handleLinkClick('evaluation-form')}
            className="ml-auto px-4 py-1.5 rounded-full text-xs font-sans font-semibold text-[#050507] bg-[#D8C78E] hover:bg-[#e3d49f] transition-colors cursor-pointer"
          >
            Evaluate Pitch
          </button>
        </div>
      </div>
    );

  const activeVariant =
    NAV_VARIANTS.find((v) => v.id === navStyle) ?? NAV_VARIANTS[0];

  const renderHeader = () => {
    if (navStyle === 1) {
      return (
        <header className="fixed top-4 inset-x-0 z-40 px-4 pointer-events-none">
          <div className="pointer-events-auto max-w-5xl mx-auto rounded-full bg-[#09090B]/85 backdrop-blur-2xl border border-white/15 shadow-[0_12px_40px_rgba(0,0,0,0.65)] px-5 py-2.5 flex items-center justify-between gap-4">
            {renderWordmark()}

            <nav aria-label="Primary" className="hidden md:flex items-center gap-6">
              {renderNavLinks('text-slate-200 hover:text-white')}
            </nav>

            <div className="hidden md:flex items-center gap-2.5">
              {renderGitHubLink()}
              {renderSignInOrUser(
                'bg-white/10 border-white/15 text-white hover:bg-white/15 hover:border-[#D8C78E]/60'
              )}
              {renderEvaluateCta()}
            </div>

            {renderMobileTrigger()}
          </div>

          {renderMobileDrawer(true)}
        </header>
      );
    }

    if (navStyle === 2) {
      return (
        <header className="fixed top-0 inset-x-0 z-40 bg-[#050507]/85 backdrop-blur-2xl border-b border-white/10 shadow-[0_8px_32px_rgba(0,0,0,0.5)]">
          <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between gap-4">
            {renderWordmark()}

            <nav aria-label="Primary" className="hidden md:flex items-center gap-7">
              {renderNavLinks('text-slate-200 hover:text-white')}
            </nav>

            <div className="hidden md:flex items-center gap-3">
              {renderGitHubLink()}
              {renderSignInOrUser(
                'bg-white/10 border-white/15 text-white hover:bg-white/15 hover:border-[#D8C78E]/60'
              )}
              {renderEvaluateCta()}
            </div>

            {renderMobileTrigger()}
          </div>

          {renderMobileDrawer(false)}
        </header>
      );
    }

    if (navStyle === 3) {
      return (
        <header
          className={`fixed top-0 inset-x-0 z-40 backdrop-blur-2xl transition-colors duration-300 ${
            scrolled
              ? 'bg-[#050507]/88 border-b border-white/10'
              : 'bg-[#071814]/84 border-b border-[#D8C78E]/20 shadow-[0_8px_30px_rgba(0,0,0,0.45)]'
          }`}
        >
          <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between gap-4">
            {renderWordmark()}

            <nav aria-label="Primary" className="hidden md:flex items-center gap-7">
              {renderNavLinks('text-slate-200 hover:text-white')}
            </nav>

            <div className="hidden md:flex items-center gap-3">
              {renderGitHubLink(
                'bg-black/35 border-[#D8C78E]/25 text-slate-200 hover:border-[#D8C78E]/60 hover:text-white'
              )}
              {renderSignInOrUser(
                'bg-black/40 border-[#D8C78E]/25 text-white hover:border-[#D8C78E]/60'
              )}
              {renderEvaluateCta()}
            </div>

            {renderMobileTrigger('bg-black/40 border-[#D8C78E]/25')}
          </div>

          {renderMobileDrawer(false)}
        </header>
      );
    }

    if (navStyle === 4) {
      const capsuleClass =
        'pointer-events-auto rounded-full bg-[#09090B]/88 backdrop-blur-2xl border border-white/15 shadow-[0_10px_32px_rgba(0,0,0,0.6)]';

      return (
        <header className="fixed top-4 inset-x-0 z-40 px-4 md:px-6 pointer-events-none">
          <div className="max-w-6xl mx-auto flex items-center justify-between gap-3">
            <div className={`${capsuleClass} px-4 py-2 flex items-center`}>
              {renderWordmark()}
            </div>

            <nav
              aria-label="Primary"
              className={`${capsuleClass} hidden md:flex items-center px-5 py-2 gap-6`}
            >
              {renderNavLinks('text-slate-200 hover:text-white')}
            </nav>

            <div className={`${capsuleClass} px-2.5 py-1.5 flex items-center gap-2`}>
              <div className="hidden md:flex items-center gap-2">
                {renderGitHubLink()}
                {renderSignInOrUser(
                  'bg-white/10 border-white/15 text-white hover:bg-white/15 hover:border-[#D8C78E]/60'
                )}
                {renderEvaluateCta()}
              </div>
              {renderMobileTrigger('border-white/15 bg-white/10')}
            </div>
          </div>

          {renderMobileDrawer(true)}
        </header>
      );
    }

    // Variant 5 — Top Scrim + Solid Action Chips
    return (
      <header
        className={`fixed top-0 inset-x-0 z-40 transition-all duration-300 ${
          scrolled
            ? 'bg-[#050507]/85 backdrop-blur-2xl border-b border-white/10 py-3'
            : 'bg-gradient-to-b from-black/90 via-black/55 to-transparent pb-4 pt-3'
        }`}
      >
        <div className="max-w-6xl mx-auto px-6 flex items-center justify-between gap-4">
          {renderWordmark()}

          <nav aria-label="Primary" className="hidden md:flex items-center gap-7">
            {renderNavLinks('text-slate-100 hover:text-white drop-shadow-sm')}
          </nav>

          <div className="hidden md:flex items-center gap-2.5">
            {renderGitHubLink(
              'bg-[#0B0B0E]/92 border-white/20 text-white hover:border-[#D8C78E]/60'
            )}
            {renderSignInOrUser(
              'bg-[#0B0B0E]/92 border-white/20 text-white hover:border-[#D8C78E]/60'
            )}
            {renderEvaluateCta()}
          </div>

          {renderMobileTrigger('bg-[#0B0B0E]/92 border-white/20')}
        </div>

        {renderMobileDrawer(false)}
      </header>
    );
  };

  return (
    <>
      {renderHeader()}

      {/* Temporary Navbar Variant Switcher Pill */}
      <div
        role="region"
        aria-label="Navbar style switcher"
        className="fixed bottom-5 left-5 z-50 flex items-center gap-1.5 rounded-full bg-[#09090B]/90 backdrop-blur-2xl border border-white/15 shadow-[0_12px_36px_rgba(0,0,0,0.65)] px-3 py-1.5 text-xs font-sans"
      >
        <span className="text-[11px] font-medium text-slate-400 pr-1 select-none">
          Nav:
        </span>
        {NAV_VARIANTS.map((variant) => {
          const isActive = navStyle === variant.id;
          return (
            <button
              key={variant.id}
              type="button"
              onClick={() => {
                setMobileOpen(false);
                setNavStyle(variant.id);
              }}
              aria-pressed={isActive}
              className={`w-6 h-6 rounded-full text-[11px] font-semibold transition-colors cursor-pointer flex items-center justify-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D8C78E] ${
                isActive
                  ? 'bg-[#D8C78E] text-[#050507]'
                  : 'bg-white/10 text-slate-300 hover:bg-white/20 hover:text-white'
              }`}
            >
              {variant.id}
            </button>
          );
        })}
        <span className="hidden sm:inline-block pl-1.5 text-[11px] font-medium text-slate-200 select-none">
          {activeVariant.shortName}
        </span>
      </div>
    </>
  );
}
