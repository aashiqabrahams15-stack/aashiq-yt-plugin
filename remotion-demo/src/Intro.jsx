import {AbsoluteFill, Sequence, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';

const Title = ({text, sub}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const pop = spring({frame: f, fps, config: {damping: 12}});
  const fade = interpolate(f, [70, 90], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', opacity: fade}}>
      <div style={{fontSize: 140, fontWeight: 900, color: 'white', transform: `scale(${pop})`}}>{text}</div>
      <div style={{fontSize: 56, color: '#ffd166', marginTop: 20,
        opacity: interpolate(f, [15, 35], [0, 1], {extrapolateRight: 'clamp'}),
        transform: `translateY(${interpolate(f, [15, 35], [40, 0], {extrapolateRight: 'clamp'})}px)`}}>{sub}</div>
    </AbsoluteFill>
  );
};

const Orbs = () => {
  const f = useCurrentFrame();
  return [0, 1, 2, 3, 4].map((i) => (
    <div key={i} style={{position: 'absolute', width: 300, height: 300, borderRadius: '50%',
      background: ['#ef476f', '#06d6a0', '#118ab2', '#ffd166', '#8338ec'][i], opacity: 0.35, filter: 'blur(40px)',
      left: 960 + Math.cos(f / 40 + i) * 600 - 150, top: 540 + Math.sin(f / 30 + i * 2) * 300 - 150}} />
  ));
};

export const Intro = () => (
  <AbsoluteFill style={{background: '#0b0b1e', fontFamily: 'sans-serif'}}>
    <Orbs />
    <Sequence durationInFrames={100}><Title text="Free Animation" sub="made with code, zero credits" /></Sequence>
    <Sequence from={100} durationInFrames={100}><Title text="Edit Anything" sub="text, colours, timing, music" /></Sequence>
    <Sequence from={200}><Title text="Your Channel" sub="subscribe for more" /></Sequence>
  </AbsoluteFill>
);
