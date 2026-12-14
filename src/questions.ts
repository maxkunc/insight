import type { MascotShape } from './Mascot';

export type CategoryId =
  | 'too_hot'
  | 'forbidden'
  | 'secrets'
  | 'love_island'
  | 'extra_spicy'
  | 'dilemmas'
  | 'first_sight'
  | 'school'
  | 'childhood';

export interface Category {
  id: CategoryId;
  name: string;
  emoji: string;
  blurb: string;
  /** card background */
  color: string;
  /** text colour on the card */
  ink: string;
  mascot: { color: string; shape: MascotShape };
  award: [emoji: string, title: string];
  heat: 1 | 2 | 3;
}

export interface Question {
  id: string;
  category: CategoryId;
  text: string;
}

export const CATEGORIES: Category[] = [
  {
    id: 'too_hot', name: 'Too Hot to Handle', emoji: '🥵', blurb: 'No kissing allowed… who caves first?',
    color: '#FF4D8D', ink: '#141014', mascot: { color: '#FFD23F', shape: 'notch' }, award: ['🥵', 'Too Hot'], heat: 3,
  },
  {
    id: 'forbidden', name: 'Love Forbidden', emoji: '🍎', blurb: 'Exes, bosses & off-limits crushes',
    color: '#8E3CCB', ink: '#FFFFFF', mascot: { color: '#FF8FC1', shape: 'heart' }, award: ['🍎', 'Forbidden Fruit'], heat: 3,
  },
  {
    id: 'secrets', name: 'Secrets', emoji: '🤫', blurb: 'What happens here stays here',
    color: '#1E1A1D', ink: '#FFFFFF', mascot: { color: '#FF5FA2', shape: 'ghost' }, award: ['🤫', 'Vault'], heat: 2,
  },
  {
    id: 'love_island', name: 'Love Island', emoji: '🏝️', blurb: 'Couple up, recouple, get dumped',
    color: '#FF9EC7', ink: '#141014', mascot: { color: '#5BC8F5', shape: 'gem' }, award: ['🏝️', 'Bombshell'], heat: 2,
  },
  {
    id: 'extra_spicy', name: 'Extra Spicy', emoji: '🌶️', blurb: '18+ only. You were warned.',
    color: '#E8204F', ink: '#FFFFFF', mascot: { color: '#FFB13D', shape: 'drop' }, award: ['🌶️', 'Spice Lord'], heat: 3,
  },
  {
    id: 'dilemmas', name: 'Friendship Dilemmas', emoji: '🫂', blurb: 'Loyalty tests for the group',
    color: '#FFB38A', ink: '#141014', mascot: { color: '#FF4D8D', shape: 'blob' }, award: ['🛡️', 'Ride or Die'], heat: 1,
  },
  {
    id: 'first_sight', name: 'Love at First Sight', emoji: '💘', blurb: 'Crushes, sparks & soulmates',
    color: '#FFC2DA', ink: '#141014', mascot: { color: '#E8204F', shape: 'heart' }, award: ['💘', 'Hopeless Romantic'], heat: 1,
  },
  {
    id: 'school', name: 'Back to School', emoji: '🎒', blurb: 'Prom, detention & first kisses',
    color: '#C9A7FF', ink: '#141014', mascot: { color: '#FFD23F', shape: 'notch' }, award: ['🎒', 'Prom Royalty'], heat: 1,
  },
  {
    id: 'childhood', name: 'Childhood Memories', emoji: '🧸', blurb: 'Cringe crushes & sleepover secrets',
    color: '#FFD23F', ink: '#141014', mascot: { color: '#FF7EB6', shape: 'blob' }, award: ['🧸', 'Wild Child'], heat: 1,
  },
];

const raw: Record<CategoryId, string[]> = {
  too_hot: [
    'Who would break the no-kissing rule first?',
    'Who couldn’t last a single week without flirting?',
    'Who is the most dangerous person to be left alone with?',
    'Who would cost the group all the prize money?',
    'Who has the most rizz without even trying?',
    'Who would get caught sneaking into someone else’s bed?',
    'Who is secretly the most seductive person here?',
    'Who would get the first warning from the host?',
    'Who sends the boldest texts after 2am?',
    'Who would you least trust around your partner?',
    'Who looks like they’d be the best kisser?',
    'Who would hook up with someone at a wedding?',
    'Who has the hottest ex?',
    'Who gives off the most “bad decision” energy?',
    'Who would last the longest with zero physical contact?',
    'Who is the biggest tease?',
    'Who would get the most DMs after going on a dating show?',
    'Who has the most suggestive camera roll?',
    'Who would wear the least clothing to a party?',
    'Who is a hopeless player?',
    'Who would make the first move tonight?',
    'Who has kissed the most people in one night?',
    'Who would you never let near your crush?',
    'Who would get kicked off the show for breaking every rule?',
  ],
  forbidden: [
    'Who would date a friend’s ex?',
    'Who would fall for their boss?',
    'Who is most likely to be in a secret relationship right now?',
    'Who would be most tempted by a forbidden crush?',
    'Who would date someone 15 years older?',
    'Who has had a crush on someone who was taken?',
    'Who would kiss someone here if nobody would ever find out?',
    'Who would run away with a stranger for love?',
    'Who would fall for their teacher or professor?',
    'Who would date their best friend’s sibling?',
    'Who would end up in the middle of a love triangle?',
    'Who would keep a relationship secret from the group?',
    'Who has the most complicated love life?',
    'Who would date someone their parents hate?',
    'Who is most likely to get back with a toxic ex?',
    'Who would go on a date with their friend’s crush?',
    'Who would date someone just because they’re dangerous?',
    'Who is most likely to be someone’s little secret?',
    'Who has flirted with someone they absolutely shouldn’t have?',
    'Who would date a coworker and pretend they’re not?',
    'Who would choose love over loyalty to the group?',
    'Who would stay in a situationship for years?',
    'Who would fall for the villain?',
    'Who would risk a friendship for one kiss?',
  ],
  secrets: [
    'Who has the darkest secret?',
    'Who has a secret account online?',
    'Who still watches their ex’s stories?',
    'Who has lied to the group tonight?',
    'Who knows the most secrets about everyone here?',
    'Who has a crush they’ve never admitted?',
    'Who would crack first under interrogation?',
    'Who has read someone’s messages without asking?',
    'Who has secretly hated a gift from someone here?',
    'Who has faked being sick to skip plans with this group?',
    'Who has the most screenshots of the group chat?',
    'Who has a secret they’ll take to the grave?',
    'Who is in a group chat without some of us?',
    'Who has said “I love you” without meaning it?',
    'Who has googled someone in this room?',
    'Who would sell your secret for a free holiday?',
    'Who has pretended to be single when they weren’t?',
    'Who deletes the most messages?',
    'Who has hooked up with someone and never told anyone?',
    'Who is hiding something right now?',
    'Who has a celebrity crush they’d never admit?',
    'Who has the most embarrassing search history?',
    'Who has eavesdropped on this group?',
    'Who has a secret talent nobody here knows about?',
  ],
  love_island: [
    'Who would be the first to couple up in the villa?',
    'Who would get dumped from the island first?',
    'Who would win the whole thing?',
    'Who would steal someone’s partner at the recoupling?',
    'Who would be the biggest drama queen or king in the villa?',
    'Who would cry in the Beach Hut every single day?',
    'Who would have their head turned the fastest by a bombshell?',
    'Who would be the bombshell?',
    'Who would be the villa’s agony aunt?',
    'Who would say “I’m not here to make friends”?',
    'Who would start the most explosive fire-pit argument?',
    'Who would get picked for the most dates?',
    'Who would stay loyal through Casa Amor?',
    'Who would fail the Casa Amor test?',
    'Who would be in a fake couple just for the cameras?',
    'Who would sneak off to the hideaway first?',
    'Who would be the fan favourite?',
    'Who would get the most hate online?',
    'Who would spend all day doing their hair?',
    'Who would actually fall in love for real?',
    'Who would wear the tiniest swimwear?',
    'Who would cause the biggest recoupling shock?',
    'Who would be “my type on paper” for everyone?',
    'Who would get caught under the duvet on night one?',
  ],
  extra_spicy: [
    'Who has the wildest night-out story?',
    'Who would go skinny dipping tonight?',
    'Who is secretly the wildest behind closed doors?',
    'Who has had the most one-night stands?',
    'Who would send a risky photo?',
    'Who has done the most walks of shame?',
    'Who has the highest body count?',
    'Who would go to a nudist beach without hesitation?',
    'Who has kissed someone in this room?',
    'Who would you most want to kiss in this room?',
    'Who would hook up with a stranger on holiday?',
    'Who has the best body here?',
    'Who would show up to a party in just their underwear?',
    'Who has had a crush on a friend’s parent?',
    'Who has the most embarrassing hookup story?',
    'Who would date two people at once?',
    'Who has had a friends-with-benefits situation?',
    'Who has the dirtiest mind here?',
    'Who would make the best stripper?',
    'Who has been caught in the act?',
    'Who would hook up somewhere public?',
    'Who is most likely to have a secret spicy account?',
    'Who has the best bedroom eyes?',
    'Who would say yes to a hot tub with strangers?',
  ],
  dilemmas: [
    'Who would you trust with your biggest secret?',
    'Who would ditch group plans for a date?',
    'Who would you trust to pick your next partner?',
    'Who would take your side even when you’re wrong?',
    'Who would tell you if your partner was cheating?',
    'Who would you never let date your sibling?',
    'Who would vanish from the group for a new crush?',
    'Who would steal your crush if they had the chance?',
    'Who would you call to help you hide a body?',
    'Who would you fall out with over money?',
    'Who would spill your secret after two drinks?',
    'Who would you choose to be stuck with forever?',
    'Who gives the most brutally honest advice?',
    'Who would pick their partner over their friends?',
    'Who would forget your birthday but remember their ex’s?',
    'Who would lie to protect you?',
    'Who would hurt you most by dating your ex?',
    'Who would bring the most drama to a group holiday?',
    'Who would you trust with your phone and passwords?',
    'Who would leave you on read during a crisis?',
    'Who would stay friends with your ex after a breakup?',
    'Who would be the first to say “I told you so”?',
    'Who would you bring home as a fake date to meet your parents?',
    'Who would you uninvite from your wedding for causing drama?',
  ],
  first_sight: [
    'Who would fall in love at first sight?',
    'Who made the best first impression on you?',
    'Who would marry someone after one week?',
    'Who believes in soulmates the most?',
    'Who would fall in love with someone on a plane?',
    'Who here would you swipe right on?',
    'Who has the best first-date energy?',
    'Who would write a love letter to a stranger?',
    'Who falls in love the fastest?',
    'Who would propose first?',
    'Who would fall for a barista because of one smile?',
    'Who is the most romantic person here?',
    'Who would plan the most over-the-top date?',
    'Who would have the cutest love story?',
    'Who would chase someone through an airport?',
    'Who gets a crush within five minutes of a party?',
    'Who has the most “lover girl / lover boy” energy?',
    'Who would you trust to plan your proposal?',
    'Who has the most magnetic eye contact?',
    'Who would say “I love you” first?',
    'Who would collect the most phone numbers in one night?',
    'Who would fall for someone just because of their accent?',
    'Who would fall for their Uber driver?',
    'Who would have a wedding with 500 guests?',
  ],
  school: [
    'Who was the class clown?',
    'Who had the most crushes at school?',
    'Who was the teacher’s pet?',
    'Who would have been the popular kid?',
    'Who had a crush on a teacher?',
    'Who skipped the most classes?',
    'Who would get caught kissing behind the gym?',
    'Who cheated on the most tests?',
    'Who would be prom king or queen?',
    'Who passed love notes in class?',
    'Who would get detention every week?',
    'Who would be voted most likely to succeed?',
    'Who had the most awkward school photo?',
    'Who started the most rumours?',
    'Who had the most dramatic school breakup?',
    'Who threw the wildest party while their parents were away?',
    'Who had their first kiss the earliest?',
    'Who would sneak alcohol into the school dance?',
    'Who would get the most valentines?',
    'Who would date the school bad boy or bad girl?',
    'Who had the biggest glow-up after school?',
    'Who would get sent home because of their outfit?',
    'Who copied the most homework?',
    'Who would secretly date their school rival?',
  ],
  childhood: [
    'Who was the naughtiest kid?',
    'Who had the most embarrassing childhood crush?',
    'Who cried the most as a kid?',
    'Who still sleeps with a teddy?',
    'Who had the weirdest childhood obsession?',
    'Who practised kissing on a pillow?',
    'Who had the cringiest first relationship?',
    'Who blamed their siblings for everything?',
    'Who had a “boyfriend” or “girlfriend” in kindergarten?',
    'Who was the biggest drama kid?',
    'Who had the worst haircut growing up?',
    'Who wrote their crush’s name all over their diary?',
    'Who got lost in a supermarket?',
    'Who still calls their mum about everything?',
    'Who had the most embarrassing nickname?',
    'Who definitely peed in a swimming pool?',
    'Who believed in Santa the longest?',
    'Who had the most imaginary friends?',
    'Who got caught doing something they shouldn’t at a sleepover?',
    'Who played spin the bottle the earliest?',
    'Who was the bossiest kid?',
    'Who had a celebrity crush poster on their wall?',
    'Who got grounded the most?',
    'Who had a secret hiding spot for sweets?',
  ],
};

export const QUESTIONS: Question[] = (Object.keys(raw) as CategoryId[]).flatMap((cat) =>
  raw[cat].map((text, i) => ({ id: `${cat}-${i + 1}`, category: cat, text })),
);

export const questionCount = (id: CategoryId) => raw[id].length;

export function categoryOf(id: string): Category {
  return CATEGORIES.find((c) => c.id === id) ?? CATEGORIES[0];
}

export function buildDeck(categories: CategoryId[]): Question[] {
  const pool = QUESTIONS.filter((q) => categories.includes(q.category));
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.length ? pool : QUESTIONS.slice();
}
