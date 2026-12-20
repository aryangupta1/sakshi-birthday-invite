// ─────────────────────────────────────────────────────────────────────────────
// ALL invitation content lives in this file. Edit here, not in app.js.
// See docs/CONTENT.md for how each field is used.
//
// Audiences:
//   'guest'  – full weekend, written for friends (Rizu & Salin, Pamu, Isha, Nirjala, Nowra Family)
//   'family' – Narrabeen Lakes picnic only (BJ Mama, Maiju, Noah & Myra)
//   'sakshi' – full weekend, written to the birthday girl herself
//
// Any text field may be a plain string (same for everyone) or an object keyed
// by audience, e.g. { guest: '…', sakshi: '…' }. Missing keys fall back to
// `guest`. Resolved by `pick()` in app.js.
// ─────────────────────────────────────────────────────────────────────────────

export const CELEBRANT = {
  name: 'Sakshi',
  age: 27,
  monogram: 'S',
};

// All times are Sydney local time (AEDT, UTC+11 over summer).
export const COUNTDOWN = {
  guest: {
    target: '2027-01-01T00:00:00+11:00',
    label: 'until Sakshi turns 27',
    done: 'It’s Sakshi’s birthday!',
  },
  sakshi: {
    target: '2027-01-01T00:00:00+11:00',
    label: 'until you turn 27',
    done: 'Happy 27th birthday, Sakshi!',
  },
  family: {
    target: '2027-01-01T14:30:00+11:00',
    label: 'until the birthday picnic',
    done: 'See you at the lagoon!',
  },
};

// Passcode hashes: run `node scripts/hash-passcode.mjs "Passcode"` and paste.
// Passcodes are case-insensitive and ignore surrounding spaces.
// NOTE: this is a client-side gate (obfuscation, not security) — see docs/ARCHITECTURE.md.
export const GUESTS = {
  'rizu-salin': {
    names: 'Rizu & Salin',
    audience: 'guest',
    hash: '00deae6475a391', // RajSalmanKhan
    note: {
      title: 'A note for you two',
      body: [
        'New Year’s Eve, fireworks, the beach and Sakshi’s 27th — it wouldn’t be the same without you both.',
        'Come for the fireworks, stay for the birthday. Bring your swimmers and your loudest “Happy Birthday”.',
      ],
    },
  },
  pamu: {
    names: 'Pamu',
    audience: 'guest',
    hash: '1cc65e4ef5f07e', // Pamu
    note: {
      title: 'A note for you',
      body: [
        'Two days of fireworks, coastal walks and lagoon paddles to ring in the new year and Sakshi’s 27th — and you’re a big part of making it special.',
        'Pack your swimmers, a warm layer for midnight, and plenty of birthday energy.',
      ],
    },
  },
  isha: {
    names: 'Isha',
    audience: 'guest',
    hash: '083e16200cec30', // isha
    note: {
      title: 'A note for you',
      body: [
        'New Year’s Eve fireworks, a coastal walk, a lagoon paddle and Sakshi’s 27th — we’d love for you to be there for all of it.',
        'Pack your swimmers, a warm layer for midnight, and your loudest “Happy Birthday”.',
      ],
    },
  },
  nirjala: {
    names: 'Nirjala',
    audience: 'guest',
    hash: '000e2d033dddaa', // Naresh
    note: {
      title: 'A note for you',
      body: [
        'Two days of fireworks, beaches and lagoon paddles to ring in the new year and Sakshi’s 27th — it wouldn’t be the same without you.',
        'Bring your swimmers, a warm layer for midnight, and plenty of birthday energy.',
      ],
    },
  },
  nowrafamily: {
    names: 'Nowra Family',
    audience: 'guest',
    hash: '09b105222cc1ed', // Nowra
    note: {
      title: 'A note for you all',
      body: [
        'New Year’s Eve on the Northern Beaches, fireworks at midnight and Sakshi’s 27th the very next day — we’d love to have you all with us.',
        'Pack swimmers, warm layers for midnight, and get ready to celebrate.',
      ],
    },
  },
  family: {
    names: 'BJ Mama, Maiju, Noah & Myra',
    audience: 'family',
    hash: '1c85912948be14', // Sakshi2027
    note: {
      title: 'A note for the family',
      body: [
        'We’d love for you to join us at Narrabeen Lakes on Sakshi’s birthday for a relaxed afternoon picnic by the water.',
        'Noah & Myra — get ready for kayaks, paddle boards and paddle boats!',
      ],
    },
  },
  sakshi: {
    names: 'Sakshi',
    audience: 'sakshi',
    hash: '1b2a6a34ea1568', // BirthdayGirl27
    note: {
      title: 'For the birthday girl',
      body: [
        'Sakshi — this whole weekend is for you. Fireworks to see out the year, the whole city lighting up the sky the second you turn 27, and a birthday spent in the sun, the sea and the lagoon with the people who love you most.',
        'All you have to do is show up and enjoy it. We’ve got everything else.',
      ],
    },
  },
};

// The invitation card that slides out of the envelope.
export const INVITE_CARD = {
  guest: {
    eyebrow: (names) => `${names}, you’re invited to`,
    script: ['Sakshi’s', '27th'],
    lead: 'a New Year’s Eve & birthday weekend<br>on the Northern Beaches',
    dates: [
      { day: 'Thursday', num: '31', month: 'Dec 2026' },
      { day: 'Friday', num: '1', month: 'Jan 2027' },
    ],
    when: 'from two o’clock on New Year’s Eve',
    place: 'Dee Why · Manly · Narrabeen',
    placeSub: 'Northern Beaches, Sydney',
    closing: 'Fireworks, coastal swims & lagoon paddles to follow',
  },
  sakshi: {
    eyebrow: () => 'Sakshi, get ready —',
    script: ['You’re', 'turning 27!'],
    lead: 'and we’re ringing it in with fireworks,<br>sunshine & everyone you love',
    dates: [
      { day: 'Thursday', num: '31', month: 'Dec 2026' },
      { day: 'Friday', num: '1', month: 'Jan 2027' },
    ],
    when: 'your birthday starts at the stroke of midnight',
    place: 'Dee Why · Manly · Narrabeen',
    placeSub: 'Northern Beaches, Sydney',
    closing: 'Pack your swimmers. Leave the rest to us.',
  },
  family: {
    eyebrow: (names) => `${names} — you’re invited to`,
    script: ['Sakshi’s', '27th'],
    lead: 'a birthday picnic by the lagoon',
    dates: [{ day: 'Friday', num: '1', month: 'Jan 2027' }],
    when: 'from half past two in the afternoon',
    place: 'Narrabeen Lakes',
    placeSub: 'Northern Beaches, Sydney',
    closing: 'Picnic, kayaks & paddle boards to follow',
  },
};

// Copy around the envelope / gate / curtain.
export const SCREEN_COPY = {
  guest: {
    gateEyebrow: 'A private invitation',
    envelopeEyebrow: 'You’re invited',
    envelopeHint: 'Tap the envelope to open',
    footer: '31 December 2026 – 1 January 2027 · Northern Beaches',
    curtainScript: 'The Celebration',
  },
  sakshi: {
    gateEyebrow: 'Psst… this one’s for the birthday girl',
    envelopeEyebrow: 'Something special for Sakshi',
    envelopeHint: 'Go on — tap to open it',
    footer: 'Your 27th birthday weekend · 31 Dec – 1 Jan',
    curtainScript: 'Your Birthday Weekend',
  },
  family: {
    gateEyebrow: 'A private invitation',
    envelopeEyebrow: 'You’re invited',
    envelopeHint: 'Tap the envelope to open',
    footer: 'Friday 1 January 2027 · Narrabeen Lakes',
    curtainScript: 'The Celebration',
  },
};

// Itinerary. `for` lists the audiences who see an item (default: guest + sakshi).
export const DAYS = [
  {
    id: 'nye',
    weekday: 'Thursday',
    date: '31 December',
    title: { guest: 'New Year’s Eve', sakshi: 'New Year’s Eve — birthday eve' },
    items: [
      {
        time: '2:00 pm',
        place: 'Dee Why',
        title: 'Arrive & settle in',
        text: {
          guest: 'Settle in at the apartment in Dee Why. Drop your bags, get comfy and get ready for the night.',
          sakshi: 'Your birthday weekend officially begins! We settle in at the apartment in Dee Why, kick back and get ready for a big night.',
        },
      },
      {
        time: '7:30 pm',
        place: 'Manly',
        title: 'Head to Manly',
        text: {
          guest: 'Make our way to Manly to find a good spot before the crowds arrive.',
          sakshi: 'Off to Manly to claim the best spot for the night.',
        },
        bring: ['Picnic blanket', 'Warm layer'],
      },
      {
        time: '9:00 pm',
        place: 'Manly',
        title: '9pm fireworks',
        text: {
          guest: 'Watch Manly’s early fireworks light up the sky.',
          sakshi: 'The first fireworks of the night — and it’s only the warm-up.',
        },
      },
      {
        time: '11:00 pm',
        place: 'North Head',
        title: 'Up to North Head',
        text: {
          guest: 'Head up to the North Head lookout for a view across the harbour to the city.',
          sakshi: 'Up to the North Head lookout for the best seat in Sydney.',
        },
      },
      {
        time: '12:00 am',
        place: 'North Head',
        title: {
          guest: 'Midnight fireworks — and Sakshi’s birthday!',
          sakshi: 'Midnight — you’re 27!',
        },
        text: {
          guest: 'The city’s midnight fireworks over the harbour, and the moment the clock strikes twelve, we sing happy birthday.',
          sakshi: 'The whole city lights up the sky at midnight — and the second it does, you turn 27.',
        },
        highlight: true,
      },
    ],
  },
  {
    id: 'bday',
    weekday: 'Friday',
    date: '1 January',
    title: { guest: 'Sakshi’s 27th birthday', sakshi: 'Your 27th birthday!', family: 'Sakshi’s 27th birthday' },
    items: [
      {
        time: '9:00 am',
        place: 'Dee Why → Freshwater',
        title: 'Coastal hike & swim',
        text: {
          guest: 'Walk the coast from Dee Why to Freshwater and back, then cool off with a swim at Dee Why Beach.',
          sakshi: 'A birthday morning by the sea: the coastal walk to Freshwater and back, then a swim at Dee Why Beach.',
        },
        bring: ['Swimmers', 'Towel', 'Sunscreen'],
      },
      {
        time: '12:00 pm',
        place: 'Dee Why',
        title: 'Birthday brunch',
        text: {
          guest: 'Back home for a long, lazy birthday brunch.',
          sakshi: 'Back home for a birthday brunch, all for you.',
        },
      },
      {
        time: '2:30 pm',
        place: 'Narrabeen Lakes',
        title: 'Picnic & paddle',
        text: {
          guest: 'An afternoon picnic by the lagoon, then out on the water: kayaks, stand-up paddle boards or paddle boats.',
          sakshi: 'A sunny picnic by the lagoon, then out on the water. Kayak, paddle board or paddle boat — birthday girl’s choice.',
          family: 'Join us by the lagoon for a birthday picnic, then out on the water: kayaks, stand-up paddle boards or paddle boats.',
        },
        bring: ['Swimmers', 'Hat', 'Sunscreen'],
        for: ['guest', 'sakshi', 'family'],
        highlight: true,
      },
    ],
  },
];

// Places. `query` is the Google Maps search text.
export const LOCATIONS = [
  { name: 'The apartment', area: 'Dee Why', query: 'Dee Why NSW' },
  { name: 'Manly', area: '9pm fireworks', query: 'Manly Beach NSW' },
  { name: 'North Head Lookout', area: 'Manly · midnight fireworks', query: 'North Head Lookout Manly NSW' },
  { name: 'Freshwater Beach', area: 'Morning coastal hike', query: 'Freshwater Beach NSW' },
  { name: 'Dee Why Beach', area: 'Swim after the hike', query: 'Dee Why Beach NSW' },
  { name: 'Narrabeen Lakes', area: 'Picnic & paddling', query: 'Narrabeen Lakes NSW', for: ['guest', 'sakshi', 'family'] },
];

// Background photo wall. Drop files into public/img/photos/ named 01.jpg … 12.jpg.
// Missing files show as styled placeholders, so you can add them gradually.
export const PHOTOS = {
  count: 12,
  dir: '/img/photos/',
  ext: '.jpg',
};
