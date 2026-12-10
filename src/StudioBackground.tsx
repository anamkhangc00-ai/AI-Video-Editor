import React from 'react';
import {AbsoluteFill} from 'remotion';

// A procedurally drawn dark, modern podcast studio. Rendered once as a still
// (composition "StudioBG") and then used, slightly blurred, behind the speaker.

const W = 1920;
const H = 1080;

const Slats: React.FC<{x: number; w: number}> = ({x, w}) => {
  const n = Math.floor(w / 34);
  return (
    <>
      {Array.from({length: n}).map((_, i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            left: x + i * 34,
            top: 0,
            width: 24,
            height: H * 0.78,
            background: 'linear-gradient(180deg,#3a2618 0%,#2a1b11 55%,#1a110b 100%)',
            boxShadow: 'inset -3px 0 6px rgba(0,0,0,0.55), inset 2px 0 2px rgba(255,190,120,0.08)',
          }}
        />
      ))}
    </>
  );
};

const Hex: React.FC<{cx: number; cy: number; r: number; color: string}> = ({cx, cy, r, color}) => {
  const pts = Array.from({length: 6})
    .map((_, i) => {
      const a = (Math.PI / 3) * i + Math.PI / 6;
      return `${cx + r * Math.cos(a)},${cy + r * Math.sin(a)}`;
    })
    .join(' ');
  return <polygon points={pts} fill={color} stroke="rgba(0,0,0,0.6)" strokeWidth={4} />;
};

const Plant: React.FC<{x: number; y: number; s: number}> = ({x, y, s}) => (
  <svg style={{position: 'absolute', left: x, top: y}} width={200 * s} height={260 * s} viewBox="0 0 200 260">
    {[-60, -35, -12, 10, 32, 58].map((a, i) => (
      <ellipse
        key={i}
        cx={100}
        cy={110}
        rx={18}
        ry={80}
        fill={i % 2 ? '#1f3d2a' : '#2b5236'}
        transform={`rotate(${a} 100 190)`}
      />
    ))}
    <path d="M60 190 L140 190 L128 258 L72 258 Z" fill="#1b1b1f" />
  </svg>
);

export const StudioBackground: React.FC = () => {
  const hexes: React.ReactNode[] = [];
  const colors = ['#17171c', '#1c1c22', '#141418', '#20202a'];
  let k = 0;
  for (let row = 0; row < 6; row++) {
    for (let col = 0; col < 5; col++) {
      const r = 58;
      const cx = 1290 + col * r * Math.sqrt(3) + (row % 2) * (r * Math.sqrt(3)) / 2;
      const cy = 90 + row * r * 1.5;
      hexes.push(<Hex key={k} cx={cx} cy={cy} r={r - 3} color={colors[(row * 7 + col * 3) % 4]} />);
      k++;
    }
  }

  return (
    <AbsoluteFill style={{background: '#0d0d11', overflow: 'hidden'}}>
      {/* back wall */}
      <AbsoluteFill
        style={{
          background:
            'radial-gradient(ellipse 60% 55% at 50% 42%, #2a2a33 0%, #17171d 45%, #0a0a0d 100%)',
        }}
      />
      {/* wooden slat wall, left */}
      <Slats x={40} w={560} />
      {/* warm wall-washer light over slats */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          width: 700,
          height: H * 0.78,
          background:
            'radial-gradient(ellipse 50% 60% at 50% 0%, rgba(255,170,90,0.35) 0%, rgba(255,140,60,0.08) 50%, rgba(0,0,0,0) 75%)',
          mixBlendMode: 'screen',
        }}
      />
      {/* acoustic hex panels, right */}
      <svg style={{position: 'absolute', left: 0, top: 0}} width={W} height={H}>
        {hexes}
      </svg>
      {/* purple / blue accent wash on right */}
      <div
        style={{
          position: 'absolute',
          right: -100,
          top: -50,
          width: 900,
          height: 900,
          background: 'radial-gradient(circle, rgba(110,70,255,0.28) 0%, rgba(60,40,160,0.08) 45%, rgba(0,0,0,0) 70%)',
        }}
      />
      {/* neon ring sign behind (center-right) */}
      <div
        style={{
          position: 'absolute',
          left: 1360,
          top: 170,
          width: 230,
          height: 230,
          borderRadius: '50%',
          border: '10px solid #b48cff',
          boxShadow: '0 0 30px 8px rgba(170,120,255,0.8), inset 0 0 30px 6px rgba(170,120,255,0.6)',
        }}
      />
      {/* shelf with warm LED strip */}
      <div
        style={{
          position: 'absolute',
          left: 700,
          top: 520,
          width: 520,
          height: 18,
          background: '#24180f',
          boxShadow: '0 14px 40px 6px rgba(255,170,80,0.55)',
        }}
      />
      {/* objects on shelf: books + speaker */}
      {[0, 1, 2, 3, 4].map((i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            left: 740 + i * 30,
            top: 520 - (90 + (i % 3) * 14),
            width: 24,
            height: 90 + (i % 3) * 14,
            background: ['#5a2b2b', '#2b3a5a', '#3d3d3d', '#6b5a2b', '#2b4a3a'][i],
          }}
        />
      ))}
      <div
        style={{
          position: 'absolute',
          left: 1080,
          top: 400,
          width: 90,
          height: 120,
          borderRadius: 10,
          background: '#141417',
          boxShadow: 'inset 0 0 0 3px #222',
        }}
      >
        <div style={{margin: '18px auto', width: 50, height: 50, borderRadius: '50%', background: '#0a0a0a', border: '4px solid #2a2a2a'}} />
      </div>
      <Plant x={950} y={330} s={0.75} />
      {/* floor-standing lamp glow, far left */}
      <div
        style={{
          position: 'absolute',
          left: 120,
          top: 230,
          width: 140,
          height: 140,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(255,220,170,1) 0%, rgba(255,170,90,0.6) 35%, rgba(255,140,60,0) 70%)',
        }}
      />
      {/* big plant left */}
      <Plant x={520} y={600} s={1.6} />
      {/* desk / floor */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: H * 0.78,
          width: W,
          height: H * 0.22,
          background: 'linear-gradient(180deg,#141416 0%,#09090b 100%)',
        }}
      />
      {/* bokeh lights */}
      {[
        [300, 140, 40, 'rgba(255,190,120,0.5)'],
        [480, 90, 26, 'rgba(255,200,140,0.45)'],
        [1700, 520, 34, 'rgba(150,120,255,0.45)'],
        [1810, 300, 22, 'rgba(120,200,255,0.4)'],
        [860, 150, 20, 'rgba(255,210,160,0.35)'],
        [1560, 700, 28, 'rgba(255,170,90,0.35)'],
      ].map(([x, y, r, c], i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            left: (x as number) - (r as number),
            top: (y as number) - (r as number),
            width: (r as number) * 2,
            height: (r as number) * 2,
            borderRadius: '50%',
            background: `radial-gradient(circle, ${c} 0%, rgba(0,0,0,0) 70%)`,
          }}
        />
      ))}
      {/* vignette */}
      <AbsoluteFill
        style={{background: 'radial-gradient(ellipse 75% 70% at 50% 45%, rgba(0,0,0,0) 40%, rgba(0,0,0,0.7) 100%)'}}
      />
    </AbsoluteFill>
  );
};
