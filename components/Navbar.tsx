'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import Image from 'next/image';
import { useSession, signOut } from 'next-auth/react';
import { useState, useRef, useEffect } from 'react';

const NAV_LINKS = [
  { href: '/', label: 'Home' },
  { href: '/wordle', label: 'Wordle' },
  { href: '/tictactoe', label: 'Tic-Tac-Toe' },
  { href: '/tictoetak', label: 'Tic-Toe-Tac' },
  { href: '/leaderboard', label: 'Leaderboard' },
];

export default function Navbar() {
  const pathname = usePathname();
  const { data: session, status } = useSession();
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown on outside click
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setShowDropdown(false);
      }
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-border bg-bg/80 backdrop-blur-xl">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <Link
            href="/"
            className="flex items-center gap-3 group"
            id="nav-logo"
          >
            <div className="relative w-8 h-8 transition-transform duration-300 group-hover:scale-110 group-hover:rotate-6">
              <Image
                src="/logo.png"
                alt="Serika Games Logo"
                fill
                priority
                className="object-contain drop-shadow-lg"
                sizes="32px"
              />
            </div>
            <span className="text-lg font-bold tracking-tighter text-text hidden sm:block">
              Serika Games
            </span>
          </Link>

          <div className="flex items-center gap-2">
            {/* Navigation Links */}
            <div className="flex items-center gap-1">
              {NAV_LINKS.map((link) => {
                const isActive = pathname === link.href;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    id={`nav-${link.label.toLowerCase().replace(/[^a-z]/g, '-')}`}
                    className={`
                      px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200
                      ${
                        isActive
                          ? 'bg-accent/15 text-accent'
                          : 'text-text-muted hover:text-text hover:bg-white/5'
                      }
                    `}
                  >
                    {link.label}
                  </Link>
                );
              })}
            </div>

            {/* Auth Section */}
            <div className="ml-2 pl-2 border-l border-white/10">
              {status === 'loading' ? (
                <div className="w-8 h-8 rounded-full bg-white/5 animate-pulse" />
              ) : session?.user ? (
                /* Logged in — Avatar dropdown */
                <div className="relative" ref={dropdownRef}>
                  <button
                    onClick={() => setShowDropdown(!showDropdown)}
                    className="flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-white/5 transition-colors cursor-pointer"
                    id="user-menu-button"
                  >
                    <div className="w-8 h-8 rounded-full bg-accent/20 border border-accent/30 flex items-center justify-center text-accent font-bold text-sm">
                      {session.user.name?.charAt(0).toUpperCase() || '?'}
                    </div>
                    <span className="text-sm font-medium text-text hidden md:block max-w-[100px] truncate">
                      {session.user.name}
                    </span>
                    <svg className={`w-3.5 h-3.5 text-text-muted transition-transform duration-200 ${showDropdown ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </button>

                  {showDropdown && (
                    <div className="absolute right-0 mt-2 w-56 rounded-xl border border-white/10 bg-surface/95 backdrop-blur-xl shadow-2xl shadow-black/40 py-2 animate-slide-up z-50">
                      <div className="px-4 py-2 border-b border-white/[0.05]">
                        <p className="text-sm font-medium text-text truncate">{session.user.name}</p>
                        <p className="text-xs text-text-muted truncate">{session.user.email}</p>
                      </div>
                      <button
                        onClick={() => signOut()}
                        className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-text-muted hover:text-o-player hover:bg-white/5 transition-colors cursor-pointer"
                        id="sign-out-button"
                      >
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                        </svg>
                        Sign Out
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                /* Logged out — Sign In button */
                <Link
                  href="/login"
                  className="flex items-center gap-2 px-4 py-2 rounded-lg bg-accent hover:bg-accent-hover text-white text-sm font-medium transition-colors"
                  id="sign-in-button"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" />
                  </svg>
                  Sign In
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}
