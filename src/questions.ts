export type CategoryId = 'funny' | 'spicy' | 'deep' | 'chaos' | 'squad';

export interface Category {
  id: CategoryId;
  name: string;
  emoji: string;
  blurb: string;
  gradient: string;
}

export interface Question {
  id: string;
  category: CategoryId;
  text: string;
}

export const CATEGORIES: Category[] = [
  { id: 'funny', name: 'Funny', emoji: '😂', blurb: 'Light, silly, safe for everyone', gradient: 'linear-gradient(135deg,#ffb347 0%,#ff5f6d 100%)' },
  { id: 'squad', name: 'Squad', emoji: '🫂', blurb: 'Who is who in the friend group', gradient: 'linear-gradient(135deg,#43e97b 0%,#1fa2ff 100%)' },
  { id: 'chaos', name: 'Chaos', emoji: '🔥', blurb: 'Bold, wild, a little unhinged', gradient: 'linear-gradient(135deg,#f83600 0%,#c0129b 100%)' },
  { id: 'spicy', name: 'Spicy', emoji: '🌶️', blurb: 'Flirty & romantic — 18+ vibes', gradient: 'linear-gradient(135deg,#ff0080 0%,#7928ca 100%)' },
  { id: 'deep', name: 'Deep', emoji: '🌙', blurb: 'Honest, heartfelt, late-night', gradient: 'linear-gradient(135deg,#4facfe 0%,#5b2bd6 100%)' },
];

const raw: Record<CategoryId, string[]> = {
  funny: [
    'Who would survive the longest in a zombie apocalypse?',
    'Who would be the first to die in a horror movie?',
    'Who is most likely to trip over nothing in public?',
    'Who would be the worst person to be stuck in a lift with?',
    'Who takes the longest to get ready?',
    'Who is most likely to fall asleep at a party?',
    'Who would win a reality TV show?',
    'Who is most likely to laugh at the worst possible moment?',
    'Who has the most embarrassing music taste?',
    'Who would get lost in their own city?',
    'Who is most likely to become a meme?',
    'Who is the worst driver here?',
    'Who would accidentally join a cult?',
    'Who is most likely to talk to animals like they are people?',
    'Who has the weirdest food combinations?',
    'Who is most likely to forget their own birthday?',
    'Who would be the worst roommate?',
    'Who is most likely to win the lottery and lose the ticket?',
    'Who sends the most voice messages?',
    'Who would be the most dramatic if they had a cold?',
    'Who is most likely to get banned from a gym?',
    'Who would last the shortest without their phone?',
    'Who is most likely to argue with a GPS?',
    'Who has the most chaotic camera roll?',
    'Who would be a terrible secret agent?',
    'Who is most likely to cry at a kids’ movie?',
    'Who would make the worst teacher?',
    'Who is most likely to start dancing when nobody else is?',
    'Who would order for the whole table without asking?',
    'Who is most likely to fake knowing a song?',
    'Who would be the funniest person to see drunk at a wedding?',
    'Who is most likely to reply "lol" with a straight face?',
  ],
  squad: [
    'Who is the group’s therapist?',
    'Who would you call first if you got arrested?',
    'Who is always late?',
    'Who is the mom/dad of the group?',
    'Who is the best at keeping secrets?',
    'Who is the worst at keeping secrets?',
    'Who plans every trip?',
    'Who would you trust with your phone unlocked?',
    'Who gives the best advice?',
    'Who is the most loyal friend here?',
    'Who has changed the most since you met them?',
    'Who is the most likely to remember your birthday?',
    'Who always knows the gossip first?',
    'Who would you want next to you in a bar fight?',
    'Who is the hype person of the group?',
    'Who would you swap lives with for a week?',
    'Who is the group’s best cook?',
    'Who is most likely to leave the group chat on read?',
    'Who would be the first to move abroad?',
    'Who is the most stubborn?',
    'Who is the most generous?',
    'Who would you take on a 10-hour road trip?',
    'Who would make the best best man / maid of honour?',
    'Who is the best listener?',
    'Who would you want to be your lawyer?',
    'Who is the funniest person here?',
    'Who is most likely to cancel plans last minute?',
    'Who is the best at giving gifts?',
    'Who is the most competitive?',
    'Who has the best style?',
  ],
  chaos: [
    'Who is most likely to get a tattoo they regret?',
    'Who is most likely to text their ex tonight?',
    'Who has the most secrets?',
    'Who would sell out the group for €1,000?',
    'Who is most likely to end up in jail?',
    'Who has lied in this game already?',
    'Who would survive one week on a deserted island with no food?',
    'Who is most likely to start a fight in a club?',
    'Who has stalked an ex the hardest?',
    'Who is the most fake when they are in a bad mood?',
    'Who would read your messages if you left your phone?',
    'Who is most likely to ghost someone?',
    'Who is the worst influence?',
    'Who is most likely to get kicked out of a bar?',
    'Who would you never lend money to?',
    'Who has the biggest ego here?',
    'Who is the most likely to become famous for the wrong reasons?',
    'Who would be the first to snitch?',
    'Who here is secretly the most competitive?',
    'Who is the biggest gossip?',
    'Who would start a business and fail spectacularly?',
    'Who is most likely to do something illegal for fun?',
    'Who would get married in Vegas on a whim?',
    'Who is the most judgmental?',
    'Who would quit their job in the most dramatic way?',
    'Who is the most likely to lie about their age?',
    'Who has the worst taste in partners?',
    'Who would survive the longest without showering?',
    'Who has said the meanest thing behind someone’s back?',
    'Who would be the villain in a movie about this group?',
  ],
  spicy: [
    'Who is the best kisser here?',
    'Who has the most game?',
    'Who would you go on a blind date with?',
    'Who is the biggest flirt?',
    'Who has the highest body count?',
    'Who is most likely to have a secret crush in this room?',
    'Who would you want to slow dance with?',
    'Who is the most attractive when they are angry?',
    'Who would be the best on a first date?',
    'Who is most likely to send a risky text tonight?',
    'Who has the best smile?',
    'Who is most likely to fall in love on holiday?',
    'Who would you trust to set you up on a date?',
    'Who is most likely to get back with an ex?',
    'Who has the most unexpected type?',
    'Who would be the most romantic partner?',
    'Who is most likely to have a dating app open right now?',
    'Who here gives off "main character" energy?',
    'Who has the best voice to fall asleep to?',
    'Who would you want to share a tent with?',
    'Who is most likely to marry first?',
    'Who has the most mysterious love life?',
    'Who would you never date, but would kiss?',
    'Who is the most jealous partner?',
    'Who is most likely to slide into someone’s DMs first?',
    'Who has the best eyes here?',
    'Who would you want to be stuck with on a long flight?',
    'Who is the most likely to have a summer fling?',
  ],
  deep: [
    'Who do you think will be the most successful in 10 years?',
    'Who do you admire the most here?',
    'Who here would you trust with your life?',
    'Who has had the biggest impact on you?',
    'Who do you think is the happiest person here?',
    'Who hides their feelings the best?',
    'Who is the bravest person you know here?',
    'Who would you call at 3am if things got bad?',
    'Who do you think understands you the most?',
    'Who would make the best parent?',
    'Who is the most genuine person here?',
    'Who here do you wish you knew better?',
    'Who is the strongest person here, emotionally?',
    'Who do you think is the most misunderstood?',
    'Who taught you something important without knowing it?',
    'Who would you want to grow old next to?',
    'Who has the kindest heart?',
    'Who do you feel most yourself around?',
    'Who do you think is the most creative?',
    'Who deserves more credit than they get?',
    'Who is most likely to change the world?',
    'Who here do you owe an apology to?',
    'Who would you want to spend your last day with?',
    'Who has grown the most this year?',
    'Who would you trust to make a hard decision for you?',
    'Who makes everyone else feel included?',
  ],
};

export const QUESTIONS: Question[] = (Object.keys(raw) as CategoryId[]).flatMap((cat) =>
  raw[cat].map((text, i) => ({ id: `${cat}-${i + 1}`, category: cat, text })),
);

export function categoryOf(id: string): Category {
  return CATEGORIES.find((c) => c.id === id) ?? CATEGORIES[0];
}

export function buildDeck(categories: CategoryId[]): Question[] {
  const pool = QUESTIONS.filter((q) => categories.includes(q.category));
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool;
}
