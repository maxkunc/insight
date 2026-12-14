import type { CSSProperties } from 'react';

export type MascotShape = 'notch' | 'heart' | 'ghost' | 'gem' | 'drop' | 'blob';
export type Mood = 'happy' | 'worried' | 'shocked' | 'smirk';

const BODY: Record<MascotShape, { d: string; eyeY: number }> = {
  notch: { d: 'M28 48 Q28 36 40 40 L100 68 L160 40 Q172 36 172 48 V150 Q172 174 148 174 H52 Q28 174 28 150 Z', eyeY: 110 },
  heart: {
    d: 'M100 172 C40 132 20 102 20 72 C20 46 42 28 66 28 C82 28 94 38 100 50 C106 38 118 28 134 28 C158 28 180 46 180 72 C180 102 160 132 100 172 Z',
    eyeY: 84,
  },
  ghost: { d: 'M42 176 V98 A58 58 0 0 1 158 98 V176 L139 160 L120 176 L100 160 L80 176 L61 160 Z', eyeY: 100 },
  gem: { d: 'M12 112 Q100 28 188 112 Q100 192 12 112 Z', eyeY: 104 },
  drop: { d: 'M100 20 C132 70 168 96 168 128 A68 68 0 0 1 32 128 C32 96 68 70 100 20 Z', eyeY: 118 },
  blob: { d: 'M30 82 Q28 34 80 36 Q100 22 122 36 Q174 34 170 86 Q182 132 150 160 Q100 188 50 160 Q18 132 30 82 Z', eyeY: 96 },
};

interface Props {
  shape?: MascotShape;
  color?: string;
  mood?: Mood;
  size?: number | string;
  arm?: boolean;
  look?: 'up' | 'side' | 'center';
  className?: string;
}

export default function Mascot({ shape = 'blob', color = '#FF5FA2', mood = 'happy', size = 160, arm = false, look = 'up', className }: Props) {
  const { d, eyeY: y } = BODY[shape];
  const [dx, dy] = look === 'up' ? [3, -4] : look === 'side' ? [5, 0] : [0, 1];
  const eye = (cx: number) => (
    <g key={cx}>
      <circle cx={cx} cy={y} r={19} fill="#fff" stroke="#141014" strokeWidth={3} />
      <circle cx={cx + dx} cy={y + dy} r={12} fill="#141014" />
      <circle cx={cx + dx - 4} cy={y + dy - 5} r={4.2} fill="#fff" />
      <circle cx={cx + dx + 4} cy={y + dy + 4} r={1.8} fill="#fff" />
    </g>
  );
  const m = y + 34;
  return (
    <svg viewBox="0 0 200 200" width={size} height={size} className={className} style={{ overflow: 'visible' }} aria-hidden>
      {arm && (
        <g>
          <path d="M160 128 Q198 118 186 70" fill="none" stroke={color} strokeWidth={13} strokeLinecap="round" />
          <circle cx={186} cy={58} r={15} fill="#6B4BE0" stroke="#141014" strokeWidth={3} />
          <path d="M180 50 V66 M192 50 V66 M178 54 H194 M178 62 H194" stroke="#fff" strokeWidth={2.5} strokeLinecap="round" />
        </g>
      )}
      <path d={d} fill="#00000022" transform="translate(0 7)" strokeLinejoin="round" />
      <path d={d} fill={color} stroke={color} strokeWidth={6} strokeLinejoin="round" />
      {mood === 'worried' && (
        <path d={`M62 ${y - 30} Q74 ${y - 38} 86 ${y - 34} M114 ${y - 34} Q126 ${y - 38} 138 ${y - 30}`} stroke="#141014" strokeWidth={4} fill="none" strokeLinecap="round" />
      )}
      {mood === 'shocked' && (
        <path d={`M60 ${y - 34} Q72 ${y - 42} 86 ${y - 36} M114 ${y - 36} Q128 ${y - 42} 140 ${y - 34}`} stroke="#141014" strokeWidth={4} fill="none" strokeLinecap="round" />
      )}
      {eye(78)}
      {eye(122)}
      <ellipse cx={56} cy={y + 24} rx={12} ry={7} fill="#FF6F9C" opacity={0.6} />
      <ellipse cx={144} cy={y + 24} rx={12} ry={7} fill="#FF6F9C" opacity={0.6} />
      {mood === 'happy' && (
        <g>
          <path d={`M86 ${m - 6} Q100 ${m + 18} 114 ${m - 6} Z`} fill="#3A1020" stroke="#3A1020" strokeWidth={3} strokeLinejoin="round" />
          <ellipse cx={100} cy={m + 4} rx={6} ry={3.5} fill="#FF6F9C" />
        </g>
      )}
      {mood === 'worried' && <path d={`M90 ${m + 2} Q100 ${m - 6} 110 ${m + 2}`} stroke="#141014" strokeWidth={4} fill="none" strokeLinecap="round" />}
      {mood === 'shocked' && <ellipse cx={100} cy={m} rx={7} ry={9} fill="#3A1020" />}
      {mood === 'smirk' && <path d={`M88 ${m} Q102 ${m + 8} 114 ${m - 4}`} stroke="#141014" strokeWidth={4} fill="none" strokeLinecap="round" />}
    </svg>
  );
}

export function Sparkle({ size = 18, style, className }: { size?: number; style?: CSSProperties; className?: string }) {
  return (
    <svg viewBox="-12 -12 24 24" width={size} height={size} style={style} className={className} aria-hidden>
      <path d="M0 -11 Q1.6 -1.6 11 0 Q1.6 1.6 0 11 Q-1.6 1.6 -11 0 Q-1.6 -1.6 0 -11 Z" fill="#fff" />
    </svg>
  );
}

const SHAPES: MascotShape[] = ['blob', 'heart', 'ghost', 'notch', 'drop', 'gem'];
const COLORS = ['#FF4D8D', '#FFD23F', '#5BC8F5', '#C9A7FF', '#FFB38A', '#8EE3B4', '#FF8FC1', '#E8204F'];

/** A stable little character for each player name. */
export function PlayerMascot({ name, size = 48, mood = 'happy' }: { name: string; size?: number; mood?: Mood }) {
  let h = 0;
  for (const ch of name.toLowerCase()) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return <Mascot shape={SHAPES[h % SHAPES.length]} color={COLORS[(h >> 3) % COLORS.length]} size={size} mood={mood} look="center" />;
}
