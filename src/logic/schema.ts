// @ts-nocheck
// Recovered from the compiled demo build. Clean up names and add types when you touch this file.
const t = ['track', 'pcos_maybe', 'pcos_dx'],
  o =
    (...t) =>
    (o) =>
      !!o.concern && t.includes(o.concern),
  a = (t) => (t.name.trim() ? `, ${t.name.trim()}` : ''),
  CONCERNS = [
    {
      value: 'track',
      label: 'Just period tracking',
      sub: 'Predict periods and spot patterns',
    },
    {
      value: 'pcos_maybe',
      label: 'I think I might have PCOS',
      sub: 'Understand the signs, prepare for a doctor',
    },
    {
      value: 'pcos_dx',
      label: "I've been diagnosed with PCOS",
      sub: 'Manage symptoms day to day',
    },
    {
      value: 'peri',
      label: 'Perimenopause care',
      sub: 'Navigate changing cycles',
    },
    {
      value: 'meno',
      label: 'Menopause care',
      sub: 'Support through menopause and after',
    },
    {
      value: 'other',
      label: 'Something else',
      sub: 'Describe it in your own words',
    },
  ],
  STEPS = [
    {
      id: 'intro',
      kind: 'intro',
      title: "Let's get to know you",
      mood: 'hello',
      prompt: () =>
        'A few quick questions so Valkryia can fit your body and your goals. It takes about a minute.',
    },
    {
      id: 'name',
      kind: 'text',
      field: 'name',
      title: 'Your name',
      mood: 'listening',
      counts: true,
      help: 'Only you will see this.',
      prompt: (t) =>
        t.name.trim()
          ? `Hi ${t.name.trim()}, that's a lovely name.`
          : 'First things first. What should we call you?',
      isValid: (t) => t.name.trim().length > 0,
    },
    {
      id: 'age',
      kind: 'age',
      field: 'age',
      title: 'Your age',
      mood: 'hello',
      counts: true,
      min: 18,
      max: 80,
      help: 'Bodies change a lot across life stages, so your age helps us tailor what you see.',
      prompt: (t) => `Nice to meet you${a(t)}. How old are you?`,
    },
    {
      id: 'city',
      kind: 'city',
      field: 'city',
      title: 'Your city',
      mood: 'listening',
      counts: true,
      help: 'Helps us point you to doctors and clinics near you.',
      prompt: () => 'And where are you based?',
      isValid: (t) => t.city.trim().length > 0,
    },
    {
      id: 'concern',
      kind: 'concern',
      field: 'concern',
      title: 'What brings you to Valkryia?',
      mood: 'thinking',
      counts: true,
      options: CONCERNS,
      prompt: () => 'Pick the one that fits best. You can change it later.',
      isValid: (t) => !!t.concern && ('other' !== t.concern || t.otherText.trim().length > 0),
    },
    {
      id: 'lastPeriod',
      kind: 'date',
      field: 'lastPeriodStart',
      title: 'When did your last period start?',
      mood: 'listening',
      counts: true,
      help: 'The first day of bleeding. A rough guess is fine.',
      allowUnsure: true,
      showIf: o(...t, 'peri'),
      prompt: (t) =>
        'peri' === t.concern
          ? "Let's look at your recent cycles."
          : "Let's start tracking. This is used to predict your next period.",
      isValid: (t) => !!t.lastPeriodStart || t.lastPeriodUnknown,
    },
    {
      id: 'periodLength',
      kind: 'stepper',
      field: 'periodLength',
      title: 'How many days does your period usually last?',
      mood: 'listening',
      counts: true,
      min: 1,
      max: 14,
      unit: 'days',
      allowUnsure: true,
      showIf: o(...t),
      prompt: () => "Everyone's different. Most periods last 3 to 7 days.",
    },
    {
      id: 'cycleLength',
      kind: 'stepper',
      field: 'cycleLength',
      title: 'How long is your cycle usually?',
      mood: 'thinking',
      counts: true,
      min: 15,
      max: 90,
      unit: 'days',
      allowUnsure: true,
      showIf: o(...t),
      help: "From the first day of one period to the first day of the next. Not sure? That's okay, it gets more accurate as you log.",
      prompt: (t) =>
        'track' === t.concern
          ? 'Roughly how far apart are your periods?'
          : 'Cycles with PCOS can be long or unpredictable. Your best guess is fine.',
    },
    {
      id: 'irregularFor',
      kind: 'choice',
      field: 'irregularFor',
      title: 'How long have your periods been irregular?',
      mood: 'thinking',
      counts: true,
      showIf: o('peri'),
      prompt: () => 'Changes can start years before periods stop.',
      options: [
        {
          value: 'lt6m',
          label: 'Less than 6 months',
        },
        {
          value: '6to12m',
          label: '6 to 12 months',
        },
        {
          value: '1to2y',
          label: '1 to 2 years',
        },
        {
          value: 'gt2y',
          label: 'More than 2 years',
        },
        {
          value: 'unsure',
          label: 'Not sure',
        },
      ],
      isValid: (t) => !!t.irregularFor,
    },
    {
      id: 'menoLastPeriod',
      kind: 'choice',
      field: 'menoLastPeriod',
      title: 'When was your last period?',
      mood: 'listening',
      counts: true,
      showIf: o('meno'),
      prompt: () => 'This shows where you are in your journey.',
      options: [
        {
          value: 'lt12m',
          label: 'Less than 12 months ago',
        },
        {
          value: '1to2y',
          label: '1 to 2 years ago',
        },
        {
          value: '2to5y',
          label: '2 to 5 years ago',
        },
        {
          value: 'gt5y',
          label: 'More than 5 years ago',
        },
        {
          value: 'surgical',
          label: 'After surgery or treatment',
          sub: 'e.g. hysterectomy',
        },
        {
          value: 'unsure',
          label: 'Not sure',
        },
      ],
      isValid: (t) => !!t.menoLastPeriod,
    },
    {
      id: 'sexuallyActive',
      kind: 'choice',
      field: 'sexuallyActive',
      title: 'Are you sexually active?',
      mood: 'listening',
      counts: true,
      showIf: o(...t, 'peri'),
      help: 'If a period is late, this helps us give you the right suggestions. It stays private, and you can skip it.',
      prompt: () => 'A private one. No judgement, ever.',
      options: [
        {
          value: 'yes',
          label: 'Yes',
        },
        {
          value: 'no',
          label: 'No',
        },
        {
          value: 'skip',
          label: 'Prefer not to say',
        },
      ],
      isValid: (t) => !!t.sexuallyActive,
    },
    {
      id: 'consent',
      kind: 'consent',
      title: 'Your data, your rules',
      mood: 'listening',
      counts: true,
      prompt: () => 'Last thing: your data stays yours.',
      isValid: (t) => t.consentTerms && t.consentData,
    },
    {
      id: 'done',
      kind: 'done',
      title: "You're all set.",
      mood: 'happy',
      prompt: () => '',
    },
  ];
export { CONCERNS, STEPS };
