import {registerRoot, Composition} from 'remotion';
import {Intro} from './Intro';

const Root = () => (
  <Composition id="Intro" component={Intro} durationInFrames={300} fps={30} width={1920} height={1080} />
);
registerRoot(Root);
