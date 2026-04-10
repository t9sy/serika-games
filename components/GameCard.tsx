'use client';

import Link from 'next/link';

interface GameCardProps {
  title: string;
  description: string;
  href: string;
  icon: string;
  gradient: string;
  stats?: string;
}

export default function GameCard({
  title,
  description,
  href,
  icon,
  gradient,
  stats,
}: GameCardProps) {
  return (
    <Link href={href} className="group block h-full flex" id={`game-card-${title.toLowerCase().replace(/[^a-z]/g, '-')}`}>
      <div className="relative overflow-hidden rounded-2xl border border-white/[0.05] bg-surface/50 backdrop-blur-md p-8 pt-10 flex flex-col w-full transition-all duration-500 hover:border-white/10 hover:bg-surface/80 hover:shadow-2xl hover:shadow-accent/5 hover:-translate-y-2">
        {/* Subtle noise overlay for texture */}
        <div className="absolute inset-0 opacity-[0.03] mix-blend-overlay pointer-events-none" style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=%220 0 200 200%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cfilter id=%22noiseFilter%22%3E%3CfeTurbulence type=%22fractalNoise%22 baseFrequency=%220.65%22 numOctaves=%223%22 stitchTiles=%22stitch%22/%3E%3C/filter%3E%3Crect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23noiseFilter)%22/%3E%3C/svg%3E")' }}></div>

        {/* Gradient Orb */}
        <div
          className={`absolute -top-24 -right-24 w-48 h-48 rounded-full blur-[80px] opacity-20 transition-all duration-500 group-hover:opacity-40 group-hover:scale-110 ${gradient}`}
        />

        {/* Icon Container */}
        <div className="relative mb-6">
          <div className="w-16 h-16 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-3xl shadow-inner transition-transform duration-500 group-hover:scale-110 group-hover:-rotate-3">
            <span className="drop-shadow-lg">{icon}</span>
          </div>
        </div>

        {/* Content */}
        <div className="relative flex-grow flex flex-col">
          <h3 className="text-2xl font-bold tracking-tight mb-3 text-text group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r group-hover:from-white group-hover:to-white/70 transition-all duration-300">
            {title}
          </h3>
          <p className="text-sm text-text-muted leading-relaxed mb-6 font-light">
            {description}
          </p>

          <div className="mt-auto pt-4 flex items-center justify-between border-t border-white/[0.03]">
            {/* Stats badge */}
            {stats ? (
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-xs font-medium text-text-muted shadow-sm backdrop-blur-sm">
                <div className={`w-1.5 h-1.5 rounded-full animate-pulse ${title === 'Wordle' ? 'bg-correct' : title === 'Tic-Tac-Toe' ? 'bg-x-player' : 'bg-accent'}`} />
                {stats}
              </div>
            ) : (
              <div className="text-xs text-text-muted/50 font-medium tracking-wide uppercase">New Player</div>
            )}

            {/* Play arrow */}
            <div className="w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-white/50 transition-all duration-500 group-hover:bg-accent group-hover:border-accent group-hover:text-white group-hover:translate-x-1 group-hover:shadow-[0_0_15px_rgba(81,74,240,0.5)]">
              <svg
                width="16"
                height="16"
                viewBox="0 0 16 16"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M6 3L11 8L6 13"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}
