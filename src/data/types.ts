// @ts-nocheck
// Recovered from the compiled demo build. Clean up names and add types when you touch this file.
const defaultSettings = {
    logReminder: true,
    periodReminder: true,
    supplementReminder: false,
    waterReminder: false,
    personalise: true,
    shareWithDoctors: true,
    usageAnalytics: false,
    reduceMotion: false,
    supplementName: '',
  },
  emptyLog = (n) => ({
    date: n,
    feelings: [],
    pain: [],
    pcos: [],
    sleepTags: [],
    cravings: [],
    mind: [],
    moods: [],
    water: 0,
    movementMin: 0,
    meals: {},
  });
export { defaultSettings, emptyLog };
