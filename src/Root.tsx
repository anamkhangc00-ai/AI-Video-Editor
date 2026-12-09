import {Composition} from 'remotion';
import {Main} from './Main';

// All compositions render at 60fps.
export const FPS = 60;

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="Main"
        component={Main}
        durationInFrames={FPS * 5}
        fps={FPS}
        width={1920}
        height={1080}
      />
      <Composition
        id="Vertical"
        component={Main}
        durationInFrames={FPS * 5}
        fps={FPS}
        width={1080}
        height={1920}
      />
    </>
  );
};
