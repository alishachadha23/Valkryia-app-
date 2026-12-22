import type { ExpoConfig } from 'expo/config';

// APP_VARIANT=preview builds a side-by-side preview with its own package name.
// Any other value builds the real app.
const isPreview = process.env.APP_VARIANT === 'preview';

const fonts = [
  'Manrope_400Regular',
  'Manrope_500Medium',
  'Manrope_600SemiBold',
  'Manrope_700Bold',
  'Manrope_800ExtraBold',
  'BricolageGrotesque_600SemiBold',
  'BricolageGrotesque_700Bold',
].map((name) => `./assets/fonts/${name}.ttf`);

const config: ExpoConfig = {
  name: isPreview ? 'Valkryia Preview' : 'Valkryia',
  slug: 'valkryia',
  scheme: 'valkryia',
  version: '1.0.0',
  orientation: 'portrait',
  icon: './assets/icon.png',
  userInterfaceStyle: 'light',
  backgroundColor: '#FBF3F4',
  ios: { bundleIdentifier: isPreview ? 'com.biocanvas.valkryia.preview' : 'com.biocanvas.valkryia' },
  android: {
    package: isPreview ? 'com.biocanvas.valkryia.preview' : 'com.biocanvas.valkryia',
    versionCode: 1,
    predictiveBackGestureEnabled: false,
    adaptiveIcon: {
      backgroundColor: '#FBE1E9',
      foregroundImage: './assets/android-icon-foreground.png',
      backgroundImage: './assets/android-icon-background.png',
      monochromeImage: './assets/android-icon-monochrome.png',
    },
  },
  plugins: [
    'expo-router',
    ['expo-font', { fonts }],
    [
      'expo-splash-screen',
      { backgroundColor: '#FBF3F4', image: './assets/splash-blank.png', imageWidth: 1 },
    ],
    'expo-sharing',
    ['expo-notifications', { color: '#C9587F' }],
    [
      './plugins/withValkryiaAndroidBuild',
      { ndkVersion: '28.2.13676358', architectures: 'arm64-v8a', gradleHeap: '2048m' },
    ],
  ],
  web: { output: 'single', favicon: './assets/favicon.png' },
  experiments: { typedRoutes: false },
};

export default config;
