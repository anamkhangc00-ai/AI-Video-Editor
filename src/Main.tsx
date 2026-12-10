import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Img,
  OffthreadVideo,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
  Easing,
  delayRender,
  continueRender,
  cancelRender,
} from 'remotion';
import captionsJson from './captions.json';
import {Bulb, Calendar, Film, SKILL_ICONS, Sparkle} from './Icons';

const fontFamily = 'Montserrat';
const fontHandle = delayRender('Loading Montserrat');
const face = new FontFace(fontFamily, `url(${staticFile('Montserrat.ttf')}) format('truetype')`, {weight: '100 900'});
face
  .load()
  .then((f) => {
    document.fonts.add(f);
    continueRender(fontHandle);
  })
  .catch((e) => cancelRender(e));

const YELLOW = '#FFD60A';
type Word = {start: number; end: number; text: string};
const WORDS = captionsJson as Word[];

// ---------- caption pages: up to 3 words, break on pauses and punctuation ----------
type Page = {start: number; end: number; words: Word[]};
const PAGES: Page[] = (() => {
  const pages: Page[] = [];
  let cur: Word[] = [];
  const flush = () => {
    if (cur.length) pages.push({start: cur[0].start, end: cur[cur.length - 1].end, words: cur});
    cur = [];
  };
  WORDS.forEach((w, i) => {
    const prev = WORDS[i - 1];
    if (cur.length && (cur.length >= 3 || w.start - prev.end > 0.35 || /[,.]$/.test(prev.text))) flush();
    cur.push(w);
  });
  flush();
  // hold each page until the next one starts (max +0.6s past the last word)
  pages.forEach((p, i) => {
    const next = pages[i + 1];
    p.end = next ? Math.min(next.start, p.end + 0.6) : p.end + 0.6;
  });
  return pages;
})();

const Captions: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const page = PAGES.find((p) => t >= p.start && t < p.end);
  if (!page) return null;
  const pageFrame = frame - Math.round(page.start * fps);
  const enter = spring({frame: pageFrame, fps, config: {damping: 18, stiffness: 220, mass: 0.6}});
  return (
    <AbsoluteFill style={{justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 110}}>
      <div
        style={{
          display: 'flex',
          gap: 40,
          fontFamily,
          fontWeight: 900,
          fontSize: 92,
          letterSpacing: 1,
          textTransform: 'uppercase',
          transform: `translateY(${(1 - enter) * 30}px) scale(${0.9 + 0.1 * enter})`,
          opacity: enter,
        }}
      >
        {page.words.map((w, i) => {
          const wf = Math.round(w.start * fps);
          const active = t >= w.start && (i === page.words.length - 1 || t < page.words[i + 1].start);
          const spoken = t >= w.start;
          const pop = spring({frame: frame - wf, fps, config: {damping: 12, stiffness: 300, mass: 0.5}});
          const scale = spoken ? 1 + 0.14 * pop * (active ? 1 : 0) + 0 : 1;
          return (
            <span
              key={i}
              style={{
                display: 'inline-block',
                color: active ? YELLOW : '#FFFFFF',
                opacity: spoken ? 1 : 0.55,
                transform: `scale(${active ? interpolate(pop, [0, 1], [1.0, 1.08]) : scale === 1 ? 1 : 1})`,
                WebkitTextStroke: '3px rgba(0,0,0,0.85)',
                paintOrder: 'stroke fill',
                textShadow: '0 6px 0 rgba(0,0,0,0.55), 0 10px 30px rgba(0,0,0,0.6)',
              }}
            >
              {w.text.replace(/[,.]+$/, '')}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

// ---------- motion graphics ----------
const useInOut = (inAt: number, outAt: number) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const i = spring({frame: frame - inAt * fps, fps, config: {damping: 16, stiffness: 140}});
  const o = interpolate(frame, [outAt * fps, outAt * fps + 14], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.in(Easing.cubic),
  });
  return {i, o, frame, fps};
};

const glass: React.CSSProperties = {
  background: 'linear-gradient(135deg, rgba(30,30,38,0.78), rgba(14,14,18,0.72))',
  border: '1.5px solid rgba(255,255,255,0.12)',
  borderRadius: 28,
  boxShadow: '0 20px 60px rgba(0,0,0,0.55), inset 0 1px 0 rgba(255,255,255,0.08)',
  backdropFilter: 'blur(10px)',
  fontFamily,
  color: '#fff',
};

const YearsCard: React.FC<{inAt: number; outAt: number}> = ({inAt, outAt}) => {
  const {i, o, frame, fps} = useInOut(inAt, outAt);
  const count = Math.min(5, Math.max(1, Math.floor(interpolate(frame, [inAt * fps + 6, inAt * fps + 40], [1, 5.99], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}))));
  const bar = interpolate(frame, [inAt * fps + 6, inAt * fps + 40], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
  const x = interpolate(i, [0, 1], [-520, 0]) + interpolate(o, [0, 1], [0, -560]);
  return (
    <div style={{position: 'absolute', left: 80, top: 150, width: 420, padding: '30px 34px', transform: `translateX(${x}px) rotate(${(1 - i) * -6}deg)`, opacity: 1 - o, ...glass}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 16}}>
        <div style={{width: 74, height: 74, borderRadius: 20, background: YELLOW, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${i})`}}>
          <Calendar size={44} color="#111" stroke={2.4} />
        </div>
        <div style={{fontSize: 24, fontWeight: 700, letterSpacing: 3, color: 'rgba(255,255,255,0.7)'}}>TAJURBA</div>
      </div>
      <div style={{display: 'flex', alignItems: 'baseline', gap: 16, marginTop: 14}}>
        <span style={{fontSize: 150, fontWeight: 900, lineHeight: 1, color: YELLOW}}>{count}</span>
        <span style={{fontSize: 64, fontWeight: 900}}>SAAL</span>
      </div>
      <div style={{height: 8, borderRadius: 4, background: 'rgba(255,255,255,0.12)', marginTop: 12, overflow: 'hidden'}}>
        <div style={{width: `${bar * 100}%`, height: '100%', background: YELLOW, borderRadius: 4}} />
      </div>
      <div style={{fontSize: 22, fontWeight: 700, marginTop: 12, letterSpacing: 2, color: 'rgba(255,255,255,0.75)'}}>5 YEARS OF EXPERIENCE</div>
    </div>
  );
};

const SkillsCard: React.FC<{inAt: number; outAt: number}> = ({inAt, outAt}) => {
  const {i, o, frame, fps} = useInOut(inAt, outAt);
  const x = interpolate(i, [0, 1], [560, 0]) + interpolate(o, [0, 1], [0, 600]);
  const shown = SKILL_ICONS.filter((_, k) => frame >= (inAt + 0.18 + k * 0.07) * fps).length;
  return (
    <div style={{position: 'absolute', right: 80, top: 150, width: 440, padding: '30px 34px', transform: `translateX(${x}px) rotate(${(1 - i) * 6}deg)`, opacity: 1 - o, ...glass}}>
      <div style={{display: 'flex', alignItems: 'baseline', gap: 14}}>
        <span style={{fontSize: 120, fontWeight: 900, lineHeight: 1, color: YELLOW}}>{Math.max(1, shown)}</span>
        <span style={{fontSize: 60, fontWeight: 900}}>SKILLS</span>
      </div>
      <div style={{display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14, marginTop: 20}}>
        {SKILL_ICONS.map((Icon, k) => {
          const s = spring({frame: frame - (inAt + 0.18 + k * 0.07) * fps, fps, config: {damping: 11, stiffness: 260, mass: 0.6}});
          const hl = k === shown - 1;
          return (
            <div
              key={k}
              style={{
                height: 78,
                borderRadius: 18,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: hl ? YELLOW : 'rgba(255,255,255,0.08)',
                border: '1px solid rgba(255,255,255,0.1)',
                transform: `scale(${s})`,
                opacity: Math.min(1, s * 1.5),
              }}
            >
              <Icon size={40} color={hl ? '#111' : '#fff'} stroke={2} />
            </div>
          );
        })}
      </div>
    </div>
  );
};

const Chip: React.FC<{inAt: number; outAt: number; label: string; Icon: React.FC<{size?: number; color?: string; stroke?: number}>; side: 'left' | 'right'; top: number}> = ({inAt, outAt, label, Icon, side, top}) => {
  const {i, o, frame, fps} = useInOut(inAt, outAt);
  if (frame < inAt * fps || frame > outAt * fps + 15) return null;
  const dir = side === 'left' ? -1 : 1;
  const x = dir * (interpolate(i, [0, 1], [500, 0]) + interpolate(o, [0, 1], [0, 520]));
  return (
    <div style={{position: 'absolute', [side]: 90, top, display: 'flex', alignItems: 'center', gap: 18, padding: '18px 30px 18px 18px', borderRadius: 999, transform: `translateX(${x}px)`, opacity: 1 - o, ...glass}}>
      <div style={{width: 64, height: 64, borderRadius: 999, background: YELLOW, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${i}) rotate(${(1 - i) * -90}deg)`}}>
        <Icon size={38} color="#111" stroke={2.4} />
      </div>
      <span style={{fontSize: 44, fontWeight: 900, letterSpacing: 1}}>{label}</span>
    </div>
  );
};

// ---------- timeline (seconds) ----------
const G = {
  years: [0.02, 4.0],
  skills: [0.55, 4.25],
  unstoppable: [10.3, 11.9],
  ideas: [14.1, 15.5],
  editing: [15.55, 17.4],
} as const;

const SFX: {at: number; src: string; vol: number}[] = [
  {at: 0.0, src: 'whoosh1.wav', vol: 0.45},
  {at: 0.3, src: 'pop.wav', vol: 0.35},
  {at: 0.5, src: 'whoosh2.wav', vol: 0.4},
  {at: 0.85, src: 'pop.wav', vol: 0.3},
  {at: 3.9, src: 'whoosh2.wav', vol: 0.3},
  {at: 6.0, src: 'whoosh1.wav', vol: 0.3},
  {at: 10.25, src: 'whoosh2.wav', vol: 0.38},
  {at: 11.85, src: 'whoosh2.wav', vol: 0.22},
  {at: 14.05, src: 'whoosh1.wav', vol: 0.38},
  {at: 15.5, src: 'whoosh2.wav', vol: 0.38},
];

// subtle camera: slow push + soft punch-ins on new beats
const useCamera = () => {
  const frame = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();
  const base = interpolate(frame, [0, durationInFrames], [1.0, 1.05]);
  const punch = (at: number, amt: number) => amt * spring({frame: frame - at * fps, fps, config: {damping: 30, stiffness: 90}});
  return base + punch(6.0, 0.07) - punch(12.05, 0.07) + punch(14.1, 0.04);
};

export const PREVIEW_SECONDS = 17.033;

export const Main: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();
  const cam = useCamera();
  const fadeIn = interpolate(frame, [0, 10], [0, 1], {extrapolateRight: 'clamp'});
  const fadeOut = interpolate(frame, [durationInFrames - 20, durationInFrames], [1, 0], {extrapolateLeft: 'clamp'});
  const musicVol = (f: number) =>
    0.13 * interpolate(f, [0, 30], [0, 1], {extrapolateRight: 'clamp'}) * interpolate(f, [durationInFrames - 60, durationInFrames], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

  return (
    <AbsoluteFill style={{backgroundColor: '#000'}}>
      <AbsoluteFill style={{opacity: fadeIn * fadeOut}}>
        {/* studio background: slightly blurred, gentle parallax */}
        <AbsoluteFill style={{transform: `scale(${1.06 + (cam - 1) * 0.4})`}}>
          <Img src={staticFile('studio_bg.png')} style={{width: '100%', height: '100%', filter: 'blur(7px) brightness(0.92)'}} />
        </AbsoluteFill>
        {/* soft warm back-light behind the speaker */}
        <AbsoluteFill style={{background: 'radial-gradient(ellipse 28% 45% at 50% 45%, rgba(255,175,100,0.22) 0%, rgba(0,0,0,0) 70%)'}} />
        {/* speaker (matted) */}
        <AbsoluteFill style={{transform: `scale(${cam})`, transformOrigin: '50% 75%'}}>
          <OffthreadVideo
            src={staticFile('person.mov')}
            transparent
            muted
            style={{width: '100%', height: '100%', filter: 'contrast(1.06) saturate(1.05) brightness(0.98)'}}
          />
        </AbsoluteFill>
        {/* grade + vignette */}
        <AbsoluteFill style={{background: 'radial-gradient(ellipse 80% 75% at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.55) 100%)'}} />
        <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0) 65%, rgba(0,0,0,0.45) 100%)'}} />

        <YearsCard inAt={G.years[0]} outAt={G.years[1]} />
        <SkillsCard inAt={G.skills[0]} outAt={G.skills[1]} />
        <Chip inAt={G.unstoppable[0]} outAt={G.unstoppable[1]} label="UNSTOPPABLE" Icon={Sparkle} side="right" top={170} />
        <Chip inAt={G.ideas[0]} outAt={G.ideas[1]} label="IDEAS" Icon={Bulb} side="right" top={170} />
        <Chip inAt={G.editing[0]} outAt={G.editing[1]} label="VIDEO EDITING" Icon={Film} side="left" top={170} />

        <Captions />
      </AbsoluteFill>

      {/* audio */}
      <Audio src={staticFile('voice.wav')} />
      <Audio src={staticFile('music.wav')} volume={musicVol} />
      {SFX.map((s, k) => (
        <Sequence key={k} from={Math.round(s.at * fps)} durationInFrames={60}>
          <Audio src={staticFile(s.src)} volume={s.vol} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
