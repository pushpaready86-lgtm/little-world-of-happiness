import type { SceneItem } from '../types';

/**
 * Upgraded v2.0 private six-station friendship story.
 * Strictly shown ONLY after the exact allowlist check succeeds.
 */
export const SPECIAL_CHAPTERS: readonly SceneItem[] = Object.freeze([
  {
    id: 1,
    numberLabel: '01',
    title: 'Where Our Paths Quietly Crossed',
    pose: 'wave',
    trackName: 'Golden Twilight Valley Curve',
    trackDirection: 'left-to-right',
    revealMechanic: 'book',
    revealLabel: 'Floating Golden Book',
    getBody: () =>
      'Back in our intermediate days, we walked through the same college corridors as near-strangers. Neither of us knew that life was quietly setting the stage for a bond that would mean so much later.',
  },
  {
    id: 2,
    numberLabel: '02',
    title: 'The Friendship That Found Us',
    pose: 'smile',
    trackName: 'Illuminated Viaduct Bridge',
    trackDirection: 'forward-ascending',
    revealMechanic: 'orbs',
    revealLabel: 'Floating Light Orbs',
    getBody: () =>
      'When destiny brought us back to the same college for our degree, something shifted. What began as a simple hello slowly grew into one of the most genuine, effortless friendships I have ever known.',
  },
  {
    id: 3,
    numberLabel: '03',
    title: 'The Quiet Way You Show Up',
    pose: 'heart',
    trackName: 'Lantern-Lit Blossom Tunnel',
    trackDirection: 'right-to-left-s',
    revealMechanic: 'lanterns',
    revealLabel: 'Rising Sky Lanterns',
    getBody: () =>
      'From sharing important questions and study materials to patiently checking my PDFs, you never hesitated to help. Those might seem like small things to the world, but to me, they are proof of a rare and generous heart.',
  },
  {
    id: 4,
    numberLabel: '04',
    title: 'The Care That Stayed With Me',
    pose: 'smile',
    trackName: 'Starlit Lakeside Coastal Track',
    trackDirection: 'panoramic-sweep',
    revealMechanic: 'ribbon',
    revealLabel: 'Golden Water Ribbon',
    getBody: () =>
      'Through every stressful exam, every long semester, and every moment of doubt, your support was always a steady light. You made me realize how truly fortunate I am to have a friend who cares without ever asking for anything in return.',
  },
  {
    id: 5,
    numberLabel: '05',
    title: 'To the Semesters Still Ahead',
    pose: 'dreamy',
    trackName: 'Floating Cloud-Sky Bridge',
    trackDirection: 'upward-spiral',
    revealMechanic: 'planes',
    revealLabel: 'Origami Paper Planes',
    getBody: () =>
      'Our college story still has many chapters left to write. My only wish is that the same warmth, laughter, and quiet understanding stay with us, turning every upcoming semester into a memory we will always smile back on.',
  },
  {
    id: 6,
    numberLabel: '06',
    title: 'Your Place in My Story',
    pose: 'peace',
    trackName: 'Aurora-Lit Mountain Ridge',
    trackDirection: 'high-altitude-sweep',
    revealMechanic: 'constellations',
    revealLabel: 'Starlight Constellations',
    getBody: () =>
      'I may never know where I stand in your story, and I never want to assume. All I know is that you will always be my best female friend—and I truly hope that, no matter where life takes us, this bond stays just as real for years to come.',
  },
]);

export const ROCKY_WATERMARK = 'This is made by Rocky';

export function getPrivateLetterContent(recipientName: string): {
  salutation: string;
  bodyParagraphs: string[];
  signOff: string;
  senderName: string;
} {
  return {
    salutation: `Dear ${recipientName},`,
    bodyParagraphs: [
      'Some people pass through our lives like seasons, and then there are a rare few who quietly become the reason ordinary days feel lighter. You have been that rare person in my journey.',
      'Thank you for every single time you showed up—for your kindness, your patience, and the quiet care you give so effortlessly. You may not always realize it, but the support you have offered has meant more to me than words can ever fully capture.',
      'As we step into 2027, I hope the semesters ahead gift us even more laughter, more unforgettable memories, and the same genuine comfort that makes this friendship so special to me.',
      'May this New Year open doors to everything you have been dreaming of. I wish you peaceful mornings, proud achievements, endless reasons to smile, and a heart that always stays as bright and gentle as it is today.',
      'Never stop smiling, and never stop chasing the life you deserve.',
    ],
    signOff: 'With endless gratitude,',
    senderName: 'Charan',
  };
}
