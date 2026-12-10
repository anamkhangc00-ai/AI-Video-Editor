import {Composition, Still} from 'remotion';
import {Main, PREVIEW_SECONDS} from './Main';
import {StudioBackground} from './StudioBackground';

// All compositions render at 60fps.
export const FPS = 60;

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="Main"
        component={Main}
        durationInFrames={Math.floor(FPS * PREVIEW_SECONDS)}
        fps={FPS}
        width={1920}
        height={1080}
      />
      <Still id="StudioBG" component={StudioBackground} width={1920} height={1080} />
    </>
  );
};
