'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { SignInButton, UserButton, useAuth } from '@clerk/nextjs';
import { Menu, X } from 'lucide-react';
import PillNav from '@/components/PillNav';

const GITHUB_REPO_URL = 'https://github.com/maydhaanshnanda/VentureMetrics';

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

const CAPSULE_CLASS =
  'pointer-events-auto rounded-full bg-[#0C0E0D]/90 backdrop-blur-xl border border-white/10 shadow-[0_8px_24px_rgba(0,0,0,0.45)]';

const PILL_NAV_STYLE = {
  '--pn-tile': '#060706',
  '--pn-tile-rim': 'inset 0 0 0 1px rgba(242, 242, 238, 0.08)',
} as React.CSSProperties;

export default function Navbar({
  hasHistory,
  onResetToHome,
  onNavigateSection,
}: NavbarProps) {
  const { isSignedIn } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen]);

  const navLinks = useMemo(
    () => (hasHistory ? [...BASE_LINKS, { label: 'History', id: 'history-section' }] : BASE_LINKS),
    [hasHistory]
  );

  const pillItems = useMemo(
    () => navLinks.map((link) => ({ label: link.label })),
    [navLinks]
  );

  const handleLinkClick = (sectionId: string) => {
    setMobileOpen(false);
    onNavigateSection(sectionId);
  };

  return (
    <header className="fixed top-8 inset-x-0 z-40 px-4 md:px-6 pointer-events-none">
      <div className="w-full flex items-center justify-between md:grid md:grid-cols-[1fr_auto_1fr] gap-3">
        {/* Left Capsule: Wordmark */}
        <div className={`${CAPSULE_CLASS} h-9 px-4 flex items-center md:justify-self-start`}>
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onResetToHome();
            }}
            className="font-display font-semibold tracking-tight text-sm sm:text-base leading-none text-[#F2F2EE] cursor-pointer select-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D8C78E] rounded-sm"
          >
            Venture<span className="text-[#D8C78E]">Metrics</span>
          </button>
        </div>

        {/* Center Capsule: Desktop Navigation with PillNav */}
        <div className="hidden md:flex items-center md:justify-self-center pointer-events-auto">
          <PillNav
            ariaLabel="Primary"
            items={pillItems}
            onItemClick={(_, index) => {
              const target = navLinks[index];
              if (target) handleLinkClick(target.id);
            }}
            layout="split"
            size="sm"
            surface="solid"
            itemStyle="pill"
            hoverEffect="fill"
            indicator="dot"
            collapse="never"
            barColor="#0C0E0D"
            textColor="#d4d7d0"
            highlightColor="#D8C78E"
            highlightTextColor="#060706"
            style={PILL_NAV_STYLE}
          />
        </div>

        {/* Right Capsule: Actions & Mobile Trigger */}
        <div className={`${CAPSULE_CLASS} h-9 px-1 flex items-center gap-1.5 md:justify-self-end`}>
          <div className="hidden md:flex items-center gap-1.5">
            <a
              href={GITHUB_REPO_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="VentureMetrics on GitHub"
              className="w-7 h-7 rounded-full border border-white/15 bg-white/[0.06] hover:border-[#D8C78E]/60 hover:text-white text-slate-200 flex items-center justify-center transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D8C78E]"
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                className="w-3.5 h-3.5 fill-current"
              >
                <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
              </svg>
            </a>

            {!isSignedIn ? (
              <SignInButton mode="modal">
                <button
                  type="button"
                  className="h-7 px-3 rounded-full text-xs leading-none font-sans font-medium bg-white/10 border border-white/15 text-white hover:bg-white/15 hover:border-[#D8C78E]/60 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D8C78E]"
                >
                  Sign In
                </button>
              </SignInButton>
            ) : (
              <UserButton />
            )}

            <button
              type="button"
              onClick={() => handleLinkClick('evaluation-form')}
              className="h-7 px-3.5 rounded-full text-xs leading-none font-sans font-semibold text-[#060706] bg-[#D8C78E] hover:bg-[#e3d4a2] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D8C78E]"
            >
              Evaluate pitch
            </button>
          </div>

          <div className="flex md:hidden items-center gap-1.5">
            {isSignedIn && <UserButton />}
            <button
              type="button"
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav-drawer"
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              onClick={() => setMobileOpen((prev) => !prev)}
              className="w-7 h-7 rounded-full border border-white/15 bg-white/10 text-slate-100 hover:border-[#D8C78E]/60 flex items-center justify-center cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D8C78E]"
            >
              {mobileOpen ? <X className="w-3.5 h-3.5" /> : <Menu className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div
          id="mobile-nav-drawer"
          className="md:hidden pointer-events-auto mt-2 max-w-6xl mx-auto rounded-2xl border border-white/15 bg-[#09090B]/95 backdrop-blur-2xl shadow-[0_12px_40px_rgba(0,0,0,0.65)] px-6 py-5 space-y-4"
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
              className="ml-auto px-4 py-1.5 rounded-full text-xs font-sans font-semibold text-[#060706] bg-[#D8C78E] hover:bg-[#e3d4a2] transition-colors cursor-pointer"
            >
              Evaluate pitch
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
