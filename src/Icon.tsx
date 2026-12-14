const PATHS: Record<string, string> = {
  play: 'M7 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L8.5 4.64A1 1 0 0 0 7 5.5Z',
  podium: 'M9 9h6v12H9zM3 14h6v7H3zM15 12h6v9h-6zM12 2.5l1.1 2.2 2.4.3-1.8 1.7.5 2.4L12 8l-2.2 1.1.5-2.4-1.8-1.7 2.4-.3z',
  help: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6v.6M12 17h.01',
  game: 'M6 7h12a4 4 0 0 1 4 4v3a4 4 0 0 1-7 2.6L13.6 15h-3.2L9 16.6A4 4 0 0 1 2 14v-3a4 4 0 0 1 4-4ZM7 10v4M5 12h4M16 11h.01M18 13h.01',
  users: 'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM2 21a7 7 0 0 1 14 0M16 3.5a4 4 0 0 1 0 7.5M18 14a6 6 0 0 1 4 6',
  menu: 'M4 7h16M4 12h16M4 17h16',
  back: 'M15 5l-7 7 7 7',
  home: 'M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z',
  timer: 'M12 21a8 8 0 1 0 0-16 8 8 0 0 0 0 16ZM12 9v4l2.5 2M9 2h6',
  lock: 'M6 11h12v10H6zM8.5 11V7.5a3.5 3.5 0 0 1 7 0V11',
};

export function Icon({ name, size = 20 }: { name: keyof typeof PATHS | string; size?: number }) {
  const filled = name === 'play';
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden className="icon">
      <path
        d={PATHS[name]}
        fill={filled ? 'currentColor' : 'none'}
        stroke="currentColor"
        strokeWidth={filled ? 0 : 2.2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
