import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';

// Placeholder composition: replace with real edits.
export const Main: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const scale = spring({frame, fps, config: {damping: 200}});
  const opacity = interpolate(frame, [0, 20], [0, 1], {extrapolateRight: 'clamp'});

  return (
    <AbsoluteFill style={{backgroundColor: '#0b0b0f', justifyContent: 'center', alignItems: 'center'}}>
      <div style={{color: 'white', fontSize: 120, fontFamily: 'sans-serif', fontWeight: 800, opacity, transform: `scale(${scale})`}}>
        AI Video Editor
      </div>
    </AbsoluteFill>
  );
};
