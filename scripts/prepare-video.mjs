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
 *   public/media/hero-loop.mp4        H.264
 *   src/assets/hero/hero-still.jpg    the loop's first frame
 *
 * HOW THE LOOP IS BUILT (rewritten 26 Nov 2026)
 * ---------------------------------------------
 * The first version was a single 5 s shot played forward then backwards. That
 * loops perfectly by construction, but the reversal is obvious the moment
 * anything in frame has direction - the drone slides left, stops, slides back
 * right - and it reads as a glitch rather than a loop. It also meant one shot,
 * which never showed the building.
 *
 * So: no reverse. Four clips of the resort itself, joined with crossfades, and
 * the loop point made seamless by crossfading the tail back over the head:
 *
 *     body:   [ head ][ ...... rest ...... ][ tail ]
 *     output: [ tail+head blended ][ ...... rest ...... ]
 *
 * The output therefore starts mid-blend and ends where `rest` ends, which is
 * exactly where `tail` began - so playback wraps with no visible join. The
 * cost is SEAM seconds of material, and that the first frame is a blend.
 *
 * The clips are ordered so the seam falls between two aerials of the coast
 * (D -> A). Crossfading an aerial into a ground-level shot would be visible no
 * matter how smooth the blend, because the horizon jumps.
 *
 * Every offset below is derived, not hand-written: xfade consumes `duration`
 * seconds of overlap per join, so the running length has to be tracked. Hard
 * coding offsets is how you get a loop that drifts out of sync when one clip
 * is retimed by a tenth of a second.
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
 * Run: npm run media:video
 */

import { spawn } from 'node:child_process';
import { mkdir, stat } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(fileURLToPath(new URL('..', import.meta.url)));
const SRC = path.join(ROOT, 'REFERENCES', 'EL KRIMPHOFF - PROMO VIDEO.mp4');
const OUT_VIDEO = path.join(ROOT, 'public', 'media', 'hero-loop.mp4');
const OUT_STILL = path.join(ROOT, 'src', 'assets', 'hero', 'hero-still.jpg');

const WIDTH = 1920;
const FPS = 30;
/** Overlap between consecutive clips. */
const XFADE = 0.5;
/** Overlap used to hide the loop point. Longer is smoother but costs length. */
const SEAM = 0.7;
/**
 * Quality. The old single-shot loop sat at 32, but four clips of moving aerial
 * footage carry far more detail and that came out at 3.4 MB. Swept 33/35/37 at
 * 1280 and 1024 and compared 1:1 crops of the reef, which is the hardest part
 * of the frame: 37 visibly smears it, 33 costs 0.6 MB more than 35 for a
 * difference not visible behind the hero's scrim. 35 it is.
 *
 * Kept at 35 when WIDTH went to 1920 on 4 Dec 2026. CRF is a quality target,
 * not a size target, so the same number at more pixels costs more bytes - the
 * point of the change. The reef crops that drove the sweep hold up better at
 * 1920/35 than they did at 1280/35, which is the whole reason to go up.
 */
const CRF = 35;

/**
 * Chosen by stepping the source at 1 and 4 fps and reading the cuts off
 * contact sheets. Each `start`/`end` sits strictly INSIDE one continuous
 * take - the source cuts at 2.5, 16.0, 18.0, 78.5, 82.0, 181.75 and 185.5 s,
 * and crossing any of them would put a hard cut inside a clip.
 */
const CLIPS = [
  // Aerial approach: the resort in its cove, red roofs against the water.
  { label: 'aerial approach', start: 0.45, end: 2.4 },
  // Push-in on the entrance gate - the only shot that names the place.
  { label: 'entrance gate', start: 16.1, end: 17.9 },
  // Drone tracking along the room blocks: the facade, from above.
  { label: 'over the rooms', start: 78.6, end: 81.9 },
  // Wide aerial down the coast. Ends the loop next to the opening aerial.
  { label: 'coast aerial', start: 181.9, end: 185.4 },
];

function run(args, { capture = false } = {}) {
  return new Promise((resolve, reject) => {
    const p = spawn('ffmpeg', args, {
      stdio: capture ? ['ignore', 'pipe', 'pipe'] : 'inherit',
    });
    let err = '';
    if (capture) {
      p.stderr.on('data', (d) => (err += d.toString()));
      p.stdout.resume();
    }
    p.on('error', reject);
    p.on('close', (code) =>
      code === 0
        ? resolve()
        : reject(new Error(`ffmpeg exited ${code}\n${err.slice(-4000)}`)),
    );
  });
}

function buildFilter() {
  const durations = CLIPS.map((c) => +(c.end - c.start).toFixed(3));

  // Normalise every clip to the same size, rate and pixel format. xfade
  // refuses inputs that disagree on any of them.
  const prep = CLIPS.map(
    (_, i) =>
      `[${i}:v]fps=${FPS},scale=${WIDTH}:-2:flags=lanczos,setsar=1,` +
      `format=yuv420p,setpts=PTS-STARTPTS[c${i}]`,
  );

  // Chain the crossfades, tracking the running length so each offset lands at
  // (length so far - XFADE).
  const joins = [];
  let acc = durations[0];
  let cur = 'c0';
  for (let i = 1; i < CLIPS.length; i++) {
    const offset = +(acc - XFADE).toFixed(3);
    const out = i === CLIPS.length - 1 ? 'body' : `j${i}`;
    joins.push(
      `[${cur}][c${i}]xfade=transition=fade:duration=${XFADE}:offset=${offset}[${out}]`,
    );
    acc = +(acc + durations[i] - XFADE).toFixed(3);
    cur = out;
  }

  const bodyLen = acc;
  const tailStart = +(bodyLen - SEAM).toFixed(3);
  const finalLen = +(bodyLen - SEAM).toFixed(3);

  // Seam: blend the last SEAM seconds over the first SEAM seconds, then play
  // the middle. Output starts in the blend and ends where the tail began.
  const seam = [
    `[body]split=3[s1][s2][s3]`,
    `[s1]trim=start=${tailStart}:end=${bodyLen},setpts=PTS-STARTPTS[tail]`,
    `[s2]trim=start=0:end=${SEAM},setpts=PTS-STARTPTS[head]`,
    `[s3]trim=start=${SEAM}:end=${tailStart},setpts=PTS-STARTPTS[rest]`,
    `[tail][head]xfade=transition=fade:duration=${SEAM}:offset=0[seam]`,
    // rest FIRST, blend last. Both orders loop correctly, but this one makes
    // frame 0 a clean frame from inside clip A instead of a half-faded blend
    // of two shots - and frame 0 is extracted as the hero still, which is what
    // a visitor sees before the video loads and all a metered connection ever
    // gets. A ghosted still is not worth saving a few tenths of a second.
    `[rest][seam]concat=n=2:v=1[out]`,
  ];

  return {
    filter: [...prep, ...joins, ...seam].join(';'),
    bodyLen,
    finalLen,
    durations,
  };
}

async function main() {
  if (!existsSync(SRC)) {
    console.error(`\nPromo video not found at:\n  ${SRC}\n`);
    console.error('REFERENCES/ is gitignored - this only runs where the');
    console.error('client material is present. Skipping.\n');
    process.exit(1);
  }

  await mkdir(path.dirname(OUT_VIDEO), { recursive: true });
  await mkdir(path.dirname(OUT_STILL), { recursive: true });

  const { filter, bodyLen, finalLen, durations } = buildFilter();

  console.log('\n  Clips:');
  CLIPS.forEach((c, i) =>
    console.log(
      `    ${String(c.start).padStart(6)}s - ${String(c.end).padEnd(6)}s  ` +
        `(${durations[i].toFixed(2)}s)  ${c.label}`,
    ),
  );
  console.log(
    `\n  joined length ${bodyLen.toFixed(2)}s, ` +
      `final after ${SEAM}s seam: ${finalLen.toFixed(2)}s\n`,
  );

  // One input per clip, each seeked before -i so ffmpeg does not decode the
  // whole 905 MB file four times over.
  const inputs = CLIPS.flatMap((c) => [
    '-ss',
    String(c.start),
    '-t',
    String(+(c.end - c.start).toFixed(3)),
    '-i',
    SRC,
  ]);

  await run([
    '-v', 'warning',
    '-y',
    ...inputs,
    '-filter_complex', filter,
    '-map', '[out]',
    '-an',
    '-c:v', 'libx264',
    '-profile:v', 'main',
    '-preset', 'veryslow',
    '-crf', String(CRF),
    '-pix_fmt', 'yuv420p',
    // Keyframe every second: the loop restarts constantly, and a short GOP
    // keeps the wrap from stalling on a long predicted run.
    '-g', String(FPS),
    '-movflags', '+faststart',
    OUT_VIDEO,
  ]);

  // The still must be the loop's own first frame so the hero can fade from
  // image to video without the scene changing underneath.
  await run([
    '-v', 'error',
    '-y',
    '-i', OUT_VIDEO,
    '-frames:v', '1',
    '-q:v', '3',
    OUT_STILL,
  ]);

  const v = await stat(OUT_VIDEO);
  const s = await stat(OUT_STILL);
  console.log(`  public/media/hero-loop.mp4     ${(v.size / 1024 / 1024).toFixed(2)} MB`);
  console.log(`  src/assets/hero/hero-still.jpg ${(s.size / 1024).toFixed(0)} KB\n`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
