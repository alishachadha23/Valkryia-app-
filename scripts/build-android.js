// Builds a standalone release APK (no computer or USB needed to run it) on Windows.
//   node scripts/build-android.js preview   -> dist/valkryia-preview.apk (com.biocanvas.valkryia.preview)
//   node scripts/build-android.js release   -> dist/valkryia.apk         (com.biocanvas.valkryia)
// Uses Android Studio's built-in Java 21 for this build only, stops if C: has less than 3 GB free,
// and continues from the Gradle cache (no clean build).
const { execSync, spawnSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');

const variant = process.argv[2] === 'release' ? 'release' : 'preview';
const root = path.resolve(__dirname, '..');
const isWin = process.platform === 'win32';

function freeGB() {
  try {
    if (isWin) {
      const out = execSync('powershell -NoProfile -Command "(Get-PSDrive C).Free"', { encoding: 'utf8' });
      return Number(out.trim()) / 1024 ** 3;
    }
    const out = execSync(`df -k "${root}" | tail -1`, { encoding: 'utf8' }).trim().split(/\s+/);
    return (Number(out[3]) * 1024) / 1024 ** 3;
  } catch {
    return Infinity;
  }
}

function checkDisk(step) {
  const gb = freeGB();
  if (gb < 3) {
    console.error(`Stopped before ${step}: only ${gb.toFixed(1)} GB free on C:. Free up space and run again.`);
    process.exit(1);
  }
  console.log(`Free disk space before ${step}: ${gb === Infinity ? 'unknown' : gb.toFixed(1) + ' GB'}`);
}

const env = { ...process.env, APP_VARIANT: variant === 'preview' ? 'preview' : '', NODE_ENV: 'production' };
// Windows names it Path or PATH depending on the shell. Always update the one that exists, so
// there are never two (with two, Windows can pick the wrong one and not find npx).
const pathKey = Object.keys(env).find((k) => k.toUpperCase() === 'PATH') || 'PATH';
if (isWin) {
  const local = process.env.LOCALAPPDATA || path.join(os.homedir(), 'AppData', 'Local');
  const javaCandidates = [
    path.join(process.env.ProgramFiles || 'C:\\Program Files', 'Android', 'Android Studio', 'jbr'),
    path.join(local, 'Programs', 'Android Studio', 'jbr'),
  ];
  const jbr = javaCandidates.find((p) => fs.existsSync(path.join(p, 'bin', 'java.exe')));
  if (jbr) {
    env.JAVA_HOME = jbr;
    env[pathKey] = `${path.join(jbr, 'bin')};${env[pathKey] || ''}`;
  } else console.warn('Android Studio Java not found; using the JAVA_HOME already set.');
  const sdk = path.join(local, 'Android', 'Sdk');
  if (!env.ANDROID_HOME && fs.existsSync(sdk)) env.ANDROID_HOME = sdk;
}

function run(cmd, args, cwd = root) {
  console.log(`> ${cmd} ${args.join(' ')}`);
  const r = spawnSync(cmd, args, { cwd, env, stdio: 'inherit', shell: isWin });
  if (r.status !== 0) process.exit(r.status ?? 1);
}

checkDisk('prebuild');
run('npx', ['expo', 'prebuild', '--platform', 'android', '--no-install']);

checkDisk('Gradle');
const gradlew = path.join(root, 'android', isWin ? 'gradlew.bat' : 'gradlew');
run(gradlew, ['assembleRelease', '--no-daemon', '--max-workers=1'], path.join(root, 'android'));

const apk = path.join(root, 'android', 'app', 'build', 'outputs', 'apk', 'release', 'app-release.apk');
fs.mkdirSync(path.join(root, 'dist'), { recursive: true });
const dest = path.join(root, 'dist', variant === 'preview' ? 'valkryia-preview.apk' : 'valkryia.apk');
fs.copyFileSync(apk, dest);
console.log(`APK written to ${dest}`);
console.log(`Install with: adb install -r "${dest}"`);
