// Builds a standalone release APK (no computer or USB needed to run it).
//   node scripts/build-android.js preview   -> com.biocanvas.valkryia.preview
//   node scripts/build-android.js release   -> com.biocanvas.valkryia
// Uses Android Studio's built-in Java 21 for this build only, and stops if the
// C: drive has less than 3 GB free.
const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const variant = process.argv[2];
if (!['preview', 'release'].includes(variant)) {
  console.error('Usage: node scripts/build-android.js preview|release');
  process.exit(1);
}

const s = fs.statfsSync('C:\\');
const freeGb = (s.bavail * s.bsize) / 1024 ** 3;
console.log(`Free space on C: ${freeGb.toFixed(2)} GB`);
if (freeGb < 3) {
  console.error('Stopping: less than 3 GB free on C:.');
  process.exit(2);
}

const env = {
  ...process.env,
  APP_VARIANT: variant,
  JAVA_HOME: 'C:\\Program Files\\Android\\Android Studio\\jbr',
  ANDROID_HOME: path.join(process.env.LOCALAPPDATA, 'Android', 'Sdk'),
  NODE_ENV: 'production',
};
// Windows names it Path or PATH depending on the shell; prepend Java to whichever exists.
const pathKey = Object.keys(env).find((k) => k.toUpperCase() === 'PATH') || 'PATH';
env[pathKey] = `${env.JAVA_HOME}\\bin;${env[pathKey] || ''}`;
const root = path.join(__dirname, '..');
const run = (cmd, cwd = root) => execSync(cmd, { cwd, env, stdio: 'inherit' });

// No --clean: keep android/ and its build outputs so Gradle continues from the cache.
run('npx expo prebuild --platform android --no-install');
run(`"${path.join(root, 'android', 'gradlew.bat')}" assembleRelease --no-daemon`, path.join(root, 'android'));

const apk = path.join(root, 'android', 'app', 'build', 'outputs', 'apk', 'release', 'app-release.apk');
const out = path.join(root, 'dist', `valkryia-${variant}.apk`);
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.copyFileSync(apk, out);
console.log(`APK: ${out}`);
