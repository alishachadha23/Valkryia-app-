// Android build settings, applied every time android/ is generated.
// Options (app.config.ts): { ndkVersion?, architectures, gradleHeap }. Leave out ndkVersion to use Expo's NDK.
// - one NDK for every module (the one already installed)
// - only the phone's processor type (arm64-v8a)
// - limited memory for a Windows PC with 8 GB of RAM: one Gradle task at a time, Kotlin inside Gradle,
//   and one C++ compile and one link at a time inside every native module (CMake job pools)
const { withAndroidStyles, withGradleProperties, withProjectBuildGradle } = require('expo/config-plugins');

function setProp(props, key, value) {
  const existing = props.find((p) => p.type === 'property' && p.key === key);
  if (existing) existing.value = value;
  else props.push({ type: 'property', key, value });
}

function removeProp(props, key) {
  const i = props.findIndex((p) => p.type === 'property' && p.key === key);
  if (i >= 0) props.splice(i, 1);
}

const MARKER = '// valkryia: native build limits';

function rootGradleBlock(ndkVersion) {
  return `${MARKER}
${ndkVersion ? `ext.ndkVersion = "${ndkVersion}"\n` : ''}
// One compile and one link at a time inside each native module, so ninja never starts
// several clang processes at once. finalizeDsl runs after each module's own build.gradle,
// so these arguments are added last and cannot be overwritten by the module.
subprojects { sp ->
  ['com.android.library', 'com.android.application'].each { pluginId ->
    sp.plugins.withId(pluginId) {
      sp.androidComponents.finalizeDsl { ext ->
        ext.defaultConfig.externalNativeBuild.cmake.arguments(
          '-DCMAKE_JOB_POOLS=compile=1;link=1',
          '-DCMAKE_JOB_POOL_COMPILE=compile',
          '-DCMAKE_JOB_POOL_LINK=link'
        )
      }
    }
  }
}
// end valkryia

`;
}

module.exports = function withValkryiaAndroidBuild(config, opts = {}) {
  // No ndkVersion (EAS cloud builds): keep Expo's own NDK.
  const { ndkVersion, architectures = 'arm64-v8a', gradleHeap = '2048m' } = opts;

  config = withGradleProperties(config, (c) => {
    const p = c.modResults;
    setProp(p, 'reactNativeArchitectures', architectures);
    setProp(p, 'org.gradle.jvmargs', `-Xmx${gradleHeap} -XX:MaxMetaspaceSize=512m -Dfile.encoding=UTF-8`);
    setProp(p, 'org.gradle.workers.max', '1');
    setProp(p, 'org.gradle.parallel', 'false');
    // Kotlin compiles inside the Gradle process instead of a separate Kotlin daemon.
    setProp(p, 'kotlin.compiler.execution.strategy', 'in-process');
    removeProp(p, 'kotlin.daemon.jvmargs');
    // ninja 1.10 in the SDK cannot use paths over 260 characters on Windows; 0 keeps CMake's
    // Windows limit (250) so CMake shortens long object file paths itself.
    setProp(p, 'expo.android.cmakeObjectPathMax', '0');
    return c;
  });

  config = withProjectBuildGradle(config, (c) => {
    let s = c.modResults.contents;
    // Remove the older ndkVersion-only block if a previous prebuild added it.
    s = s.replace(/\/\/ valkryia: ndkVersion\next\.ndkVersion = "[^"]*"\n\n/, '');
    if (!s.includes(MARKER)) s = rootGradleBlock(ndkVersion) + s;
    c.modResults.contents = s;
    return c;
  });

  // Android 15 draws a grey see-through band behind the 3-button navigation bar. Turn that off so
  // the page colour runs to the bottom of the screen, as in the designs.
  config = withAndroidStyles(config, (c) => {
    const theme = c.modResults.resources.style?.find((st) => st.$.name === 'AppTheme');
    if (theme) {
      theme.item = theme.item.filter((i) => !['android:enforceNavigationBarContrast', 'android:navigationBarColor'].includes(i.$.name));
      theme.item.push({ $: { name: 'android:enforceNavigationBarContrast', 'tools:targetApi': '29' }, _: 'false' });
      theme.item.push({ $: { name: 'android:navigationBarColor' }, _: '@android:color/transparent' });
    }
    return c;
  });

  return config;
};
