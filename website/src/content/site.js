/**
 * SITE CONTENT — edit this file to update the website.
 *
 * Everything a visitor reads (studio name, games, statuses, videos, links)
 * lives here, so you never need to touch the layout or 3D code to change it.
 *
 * Rules we follow:
 *  - Never list a game as released, or a video as published, until it really is.
 *  - Leave `studio.name` empty until the founders choose a name. The site is
 *    designed to look finished without it.
 */

export const studio = {
  // Set this when the name is chosen, e.g. name: 'Your Studio Name'.
  // While empty, the header shows `placeholderLabel` instead.
  name: '',
  placeholderLabel: 'Independent game studio',
  // Used in <title> and search results while there is no name yet.
  seoTitle: 'Independent game studio — original games, starting on Roblox',
  description:
    'An independent game development team creating original gaming experiences, starting with Roblox and building towards something bigger. Our first game, Cricket Tycoon, is in development.',
  // Public contact email. Leave empty to show "Contact details coming soon".
  contactEmail: '',
  foundedYear: 2026,
};

export const hero = {
  headline: ['We build worlds', 'worth playing.'],
  text: 'An independent game development team creating original gaming experiences, starting with Roblox and building towards something bigger.',
  primaryCta: { label: 'Explore our games', href: '#games' },
  secondaryCta: { label: 'Follow our journey', href: '#diaries' },
};

export const about = {
  title: 'Small team. Big, patient ambition.',
  paragraphs: [
    'We are an independent game development team building original games from the ground up. No publisher, no big budget, just a clear plan and a lot of care for the details that make a game feel good to play.',
    'We are starting on Roblox because it lets us ship, test with real players and learn fast. Every game we make is a step towards a long-term independent studio with its own worlds and its own community.',
  ],
  principles: [
    { title: 'Gameplay first', text: 'A satisfying core loop matters more than a long feature list. We build the fun first, then polish it.' },
    { title: 'Built in the open', text: 'We share the process, including the mistakes, through our Game Dev Diaries.' },
    { title: 'Original worlds', text: 'Our own ideas, our own designs, our own IP. Cricket is where we start, not where we stop.' },
  ],
};

/**
 * GAMES
 * status: 'in-development' | 'planned' | 'playtesting' | 'released'
 * theme: picks the card's colour treatment ('tycoon' | 'simulator' | 'career')
 * art:   set `image` to a real image path (put files in /public/games/) once
 *        real artwork exists. While `image` is empty, a clearly labelled
 *        concept placeholder is drawn instead.
 * link:  set to the Roblox game URL once it is public.
 */
export const games = [
  {
    id: 'cricket-tycoon',
    title: 'Cricket Tycoon',
    featured: true,
    status: 'in-development',
    platform: 'Roblox',
    theme: 'tycoon',
    tagline: 'From a village ground to a world-class stadium.',
    summary:
      'Start with a small patch of grass and a single pitch. Build nets, academies and stands, hire coaches, host matches and grow your club into a professional stadium.',
    features: [
      'Build cricket grounds and facilities',
      'Construct practice nets and academies',
      'Upgrade pitches, stands and infrastructure',
      'Hire coaches and staff',
      'Host matches and tournaments',
      'Earn and manage your club’s money',
      'Grow your club’s reputation',
      'Unlock bigger facilities and expand into a stadium',
    ],
    currentFocus: 'Building the first playable prototype: your own club plot, a basic ground, buying facilities, earning money and upgrading your club.',
    art: { image: '', alt: '' },
    link: '',
  },
  {
    id: 'cricket-simulator',
    title: 'Cricket Simulator',
    status: 'planned',
    platform: 'Roblox',
    theme: 'simulator',
    tagline: 'Bat, bowl and field in real matches.',
    summary: 'A dedicated cricket gameplay experience, built around the feel of batting, bowling and fielding, with multiplayer matches and tournaments.',
    features: ['Batting', 'Bowling', 'Fielding', 'Full cricket matches', 'Multiplayer', 'Tournaments'],
    currentFocus: 'Planned. Development starts after Cricket Tycoon’s core game is complete.',
    art: { image: '', alt: '' },
    link: '',
  },
  {
    id: 'cricket-career-simulator',
    title: 'Cricket Career Simulator',
    status: 'planned',
    platform: 'Roblox',
    theme: 'career',
    tagline: 'Train, get picked, rise through the ranks.',
    summary: 'A career game where you train, improve your abilities, join teams and work your way up through competitive cricket.',
    features: ['Training and skill progression', 'Join teams', 'Progress through competitive levels'],
    currentFocus: 'Planned. This comes after Cricket Simulator.',
    art: { image: '', alt: '' },
    link: '',
  },
];

export const statusLabels = {
  'in-development': 'In development',
  planned: 'Planned',
  playtesting: 'Playtesting',
  released: 'Out now',
};

/**
 * DEVELOPMENT PROCESS
 * `current` marks where Cricket Tycoon is right now. Move it as the game
 * progresses (use the stage id).
 */
export const process = {
  title: 'How a game gets made',
  intro: 'Every game goes through the same seven stages. Here is where Cricket Tycoon is right now.',
  current: { stage: 'prototype', game: 'Cricket Tycoon', note: 'Working towards the first playable prototype.' },
  stages: [
    { id: 'concept', name: 'Concept', text: 'The core idea. What is the player doing, and why is it fun?' },
    { id: 'design', name: 'Design', text: 'Mechanics, economy, progression and how every screen should feel.' },
    { id: 'prototype', name: 'Prototype', text: 'The smallest playable version of the core loop, to prove it works.' },
    { id: 'development', name: 'Development', text: 'Building out real systems, content, art and saving.' },
    { id: 'testing', name: 'Testing', text: 'Real players, real bugs, real feedback. Then fix and repeat.' },
    { id: 'polish', name: 'Polish', text: 'Animation, sound, UI and the hundred small things that make it feel finished.' },
    { id: 'release', name: 'Release', text: 'Launch, listen to players and keep improving.' },
  ],
};

/**
 * GAME DEV DIARIES (by The Enlit)
 * Add real, published videos to `videos`. Each entry:
 *   { youtubeId: 'abc123XYZ', title: 'Episode title', date: '2027-01-10' }
 * The youtubeId is the part after "watch?v=" in the video URL.
 * While the list is empty, the section shows a "first episodes coming" state.
 */
export const diaries = {
  title: 'Game Dev Diaries',
  channelName: 'The Enlit',
  channelUrl: 'https://www.youtube.com/@theenlitpro',
  text: 'We are documenting the whole journey on The Enlit’s Game Dev Diaries series: starting a studio, building Cricket Tycoon, designing mechanics, solving technical problems, using AI in development, testing and, eventually, launching.',
  topics: ['Starting an independent studio', 'Designing game mechanics', 'Building environments', 'AI-assisted development', 'Technical challenges', 'Testing and launches'],
  videos: [],
};

export const vision = {
  title: 'Where we are heading',
  intro: 'We are starting small on purpose. This is the long road, one finished game at a time.',
  phases: [
    { when: 'Now', items: ['Build Cricket Tycoon on Roblox', 'Document the journey in public'] },
    { when: 'Next', items: ['Cricket Simulator and Cricket Career Simulator', 'Grow a player community around our games'] },
    { when: 'Later', items: ['Original gaming IP beyond cricket', 'Standalone PC games', 'Independent publishing on Steam, the Epic Games Store and more'] },
  ],
};

export const footerLinks = [
  { label: 'Games', href: '#games' },
  { label: 'About', href: '#about' },
  { label: 'Development', href: '#process' },
  { label: 'YouTube', href: 'https://www.youtube.com/@theenlitpro', external: true },
];
