import fs from 'node:fs';
import path from 'node:path';
import {Config} from '@remotion/cli/config';

Config.setVideoImageFormat('jpeg');
Config.setOverwriteOutput(true);
Config.setCodec('h264');
Config.setPixelFormat('yuv420p');
Config.setOutputLocation('Exports/out.mp4');

// In the cloud container, reuse the pre-installed headless Chromium.
// Elsewhere Remotion downloads its own Chrome Headless Shell on first render.
const PW_DIR = '/opt/pw-browsers';
if (fs.existsSync(PW_DIR)) {
  const shellRoot = fs
    .readdirSync(PW_DIR)
    .filter((d) => d.startsWith('chromium_headless_shell-'))
    .map((d) => path.join(PW_DIR, d))[0];
  const exe = shellRoot
    ? fs
        .readdirSync(shellRoot)
        .map((d) => path.join(shellRoot, d, 'chrome-headless-shell'))
        .find((p) => fs.existsSync(p))
    : undefined;
  if (exe) Config.setBrowserExecutable(exe);
}
