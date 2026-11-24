/**
 * prepare-video.mjs
 *
 * The client supplied a 905 MB promo video. GitHub rejects any single file
 * over 100 MB, so the original can never be committed and is not hosted here.
 *
 * The plan agreed on 24 Nov 2026:
 *   1. The full film goes on the resort YouTube channel and is embedded on
 *      /gallery through a click-to-play facade. Set the id in
 *      src/data/site.ts -> social.youtubeVideoId once the client sends it.
 *   2. This script cuts a short, SILENT, lightweight loop for the home hero.
 *
 * Output:
 *   public/media/hero-loop.mp4        H.264, ~1.3 MB
 *   src/assets/hero/hero-still.jpg    the loop's first frame
 *
 * The still goes into src/assets so Astro runs it through the normal image
 * pipeline (responsive WebP). The hero uses it as its backdrop, which means
 * the still and the video's first frame are identical - the loop fades in
 * seamlessly instead of cutting to a different scene. It is not used as a
 * <video poster>, which every browser would download even when the loop is
 * skipped on a slow connection.
 *
 * MP4 only, deliberately. A tuned VP9/WebM encode of this clip came out just
 * 14% smaller than H.264 and only at visibly worse quality, which does not
 * justify maintaining a second encode of the same footage. H.264 in MP4 plays
 * everywhere.
 *
 * The hero only loads it when the connection is not metered or 2G, so it never
 * punishes a visitor on mobile data in Romblon.
 *
 * Requires ffmpeg on PATH:
 *   winget install Gyan.FFmpeg      (Windows)
 *   brew install ffmpeg             (macOS)
 *
 * Run: npm run media:video -- [startSeconds] [durationSeconds]
 */

import { spawn } from 'node:child_process';
import { mkdir, stat } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(fileURLToPath(new URL('..', import.meta.url)));
const SRC = path.join(ROOT, 'REFERENCES', 'EL KRIMPHOFF - PROMO VIDEO.mp4');
const OUT = path.join(ROOT, 'public', 'media');
const STILL_DIR = path.join(ROOT, 'src', 'assets', 'hero');

/**
 * Segment chosen from the source on 24 Nov 2026.
 *
 * The promo video is 188.6 s and holds exactly one sustained aerial sequence:
 * 180.0 s to about 185.2 s, where the drone drifts over the turquoise shallows
 * and the resort's red roofs. Everything after 185.2 s fades to black, and the
 * opening aerials are one-second cuts spliced between interior shots.
 *
 * Five seconds is short for a loop, so the clip is played forward and then
 * reversed ("ping-pong"). The drone motion is slow enough that the turn is
 * imperceptible, and the loop point becomes seamless - no visible jump cut,
 * which a straight 5 s loop would have.
 */
const START = process.argv[2] ?? '180';
const DURATION = process.argv[3] ?? '5';
/** 1280px wide is plenty for a background sitting under a dark scrim. */
const WIDTH = 1280;
/** 60fps is wasted on a muted background; 30 halves the bitrate. */
const FPS = 30;

const run = (cmd, args) =>
  new Promise((resolve, reject) => {
    const p = spawn(cmd, args, { stdio: ['ignore', 'ignore', 'inherit'] });
    p.on('error', reject);
    p.on('close', (code) =>
      code === 0 ? resolve() : reject(new Error(`${cmd} exited with ${code}`)),
    );
  });

const hasFfmpeg = () =>
  new Promise((resolve) => {
    const p = spawn('ffmpeg', ['-version'], { stdio: 'ignore' });
    p.on('error', () => resolve(false));
    p.on('close', (code) => resolve(code === 0));
  });

async function main() {
  if (!(await hasFfmpeg())) {
    console.error('\nffmpeg was not found on PATH.\n');
    console.error('  Windows: winget install Gyan.FFmpeg');
    console.error('  macOS:   brew install ffmpeg');
    console.error('\nThe site builds fine without the loop - the hero falls');
    console.error('back to its still image automatically.\n');
    process.exit(1);
  }

  if (!existsSync(SRC)) {
    console.error(`\nPromo video not found at:\n  ${SRC}\n`);
    console.error('REFERENCES/ is gitignored, so this only runs where the');
    console.error('client material is present.\n');
    process.exit(1);
  }

  await mkdir(OUT, { recursive: true });

  // Scale to an even width/height (both codecs require it), drop to 30fps,
  // then play forward + reversed for a seamless loop. Audio is dropped: the
  // hero plays muted, so an audio track is wasted bytes, and it sidesteps the
  // music-licensing question for the site entirely.
  //
  // The reversed half is trimmed at both ends so neither seam repeats a frame.
  // Untrimmed, the forward clip's last frame would be shown twice at the turn,
  // and its first frame twice when the loop restarts - both read as a stutter.
  // `frames` is the nominal count; the real one can be a frame or two higher,
  // which only means the tail is trimmed slightly harder. That is harmless.
  const frames = Math.round(FPS * Number(DURATION));
  const filter =
    `[0:v]fps=${FPS},scale=${WIDTH}:-2:flags=lanczos,split[fwd][tmp];` +
    `[tmp]reverse,trim=start_frame=1:end_frame=${frames - 1},` +
    `setpts=PTS-STARTPTS[rev];` +
    `[fwd][rev]concat=n=2:v=1[out]`;
  const trim = ['-ss', START, '-t', DURATION];

  console.log(
    `\nCutting ${DURATION}s from ${START}s at ${WIDTH}px, ${FPS}fps,` +
      ` ping-pong (~${Number(DURATION) * 2}s loop)...\n`,
  );

  console.log('  hero-loop.mp4');
  await run('ffmpeg', [
    '-y', '-hide_banner', '-loglevel', 'error',
    ...trim, '-i', SRC,
    '-an',
    '-filter_complex', filter, '-map', '[out]',
    // crf 32 sits at ~1.3 MB. The loop plays under a dark gradient scrim at
    // partial opacity, so the extra bitrate below this buys nothing visible.
    '-c:v', 'libx264', '-profile:v', 'high', '-crf', '32', '-preset', 'slow',
    // faststart puts the moov atom first so playback can begin while loading.
    '-pix_fmt', 'yuv420p', '-movflags', '+faststart',
    path.join(OUT, 'hero-loop.mp4'),
  ]);

  console.log('  hero-still.jpg');
  await mkdir(STILL_DIR, { recursive: true });
  await run('ffmpeg', [
    '-y', '-hide_banner', '-loglevel', 'error',
    '-ss', START, '-i', SRC,
    '-frames:v', '1',
    // Full source width here: Astro downscales from this, so give it the
    // best source we have rather than the loop's 1280px.
    '-q:v', '3',
    path.join(STILL_DIR, 'hero-still.jpg'),
  ]);

  console.log('');
  const files = [
    ['public/media/hero-loop.mp4', path.join(OUT, 'hero-loop.mp4')],
    ['src/assets/hero/hero-still.jpg', path.join(STILL_DIR, 'hero-still.jpg')],
  ];
  for (const [label, file] of files) {
    const { size } = await stat(file);
    const mb = (size / 1e6).toFixed(2);
    const warn = size > 3e6 ? '  <-- over 3 MB, raise the CRF or shorten it' : '';
    console.log(`  ${label.padEnd(32)} ${mb.padStart(6)} MB${warn}`);
  }
  console.log('');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
