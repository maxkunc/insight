import type { MascotShape } from './Mascot';

export type CategoryId = 'too_hot' | 'forbidden' | 'love_island' | 'dilemmas' | 'throwback';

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
    id: 'too_hot', name: 'Too Hot to Handle', emoji: '🥵', blurb: 'Líbání zakázáno… a extra pikantní. 18+',
    color: '#FF4D8D', ink: '#141014', mascot: { color: '#FFD23F', shape: 'notch' }, award: ['🥵', 'Žhavá hlava'], heat: 3,
  },
  {
    id: 'forbidden', name: 'Zakázaná tajemství', emoji: '🤫', blurb: 'Zakázané lásky a tajemství',
    color: '#1E1A1D', ink: '#FFFFFF', mascot: { color: '#FF5FA2', shape: 'ghost' }, award: ['🍎', 'Zakázané ovoce'], heat: 3,
  },
  {
    id: 'love_island', name: 'Love Island', emoji: '🏝️', blurb: 'Páry, jiskření a spřízněné duše',
    color: '#FF9EC7', ink: '#141014', mascot: { color: '#5BC8F5', shape: 'gem' }, award: ['💘', 'Bombshell'], heat: 2,
  },
  {
    id: 'dilemmas', name: 'Dilemata přátelství', emoji: '🫂', blurb: 'Testy loajality pro celou partu',
    color: '#FFB38A', ink: '#141014', mascot: { color: '#FF4D8D', shape: 'blob' }, award: ['🛡️', 'Věrná duše'], heat: 1,
  },
  {
    id: 'throwback', name: 'Vzpomínky', emoji: '🎒', blurb: 'Školní lásky a trapasy z dětství',
    color: '#C9A7FF', ink: '#141014', mascot: { color: '#FFD23F', shape: 'heart' }, award: ['🎒', 'Divoké dítě'], heat: 1,
  },
];

// Pořadí otázek neměnit: id otázek (např. too_hot-3) se odvozují z pořadí.
const source: Record<string, string[]> = {
  too_hot: [
    'Kdo by jako první porušil zákaz líbání?',
    'Kdo by nevydržel ani týden bez flirtování?',
    'S kým je nejnebezpečnější zůstat o samotě?',
    'Kdo by celou partu připravil o výhru?',
    'Kdo má největší charisma, aniž by se snažil?',
    'Koho by nachytali, jak se plíží do cizí postele?',
    'Kdo je tu potajmu nejsvůdnější?',
    'Kdo by od moderátora dostal první varování?',
    'Kdo posílá nejodvážnější zprávy po druhé ráno?',
    'Komu bys nejmíň věřil/a v blízkosti svého partnera?',
    'Kdo vypadá, že nejlíp líbá?',
    'Kdo by si něco začal s někým na svatbě?',
    'Kdo má nejhezčího bývalého nebo bývalou?',
    'Kdo vyzařuje největší energii „špatných rozhodnutí“?',
    'Kdo by nejdéle vydržel úplně bez fyzického kontaktu?',
    'Kdo nejvíc provokuje a dráždí?',
    'Kdo by po seznamovací reality show dostal nejvíc zpráv?',
    'Kdo má v galerii nejvíc dvojsmyslných fotek?',
    'Kdo by přišel na párty nejméně oblečený?',
    'Kdo je nenapravitelný sukničkář nebo svůdnice?',
    'Kdo dnes večer udělá první krok?',
    'Kdo políbil nejvíc lidí za jedinou noc?',
    'Koho bys nikdy nepustil/a k někomu, kdo se ti líbí?',
    'Koho by vyhodili z reality show za porušení všech pravidel?',
  ],
  forbidden: [
    'Kdo by chodil s ex svého kamaráda nebo kamarádky?',
    'Kdo by se zamiloval do svého šéfa?',
    'Kdo je právě teď nejspíš v tajném vztahu?',
    'Koho by nejvíc lákala zakázaná láska?',
    'Kdo by chodil s někým o 15 let starším?',
    'Kdo byl zakoukaný do někoho zadaného?',
    'Kdo by tu někoho políbil, kdyby se to nikdo nikdy nedozvěděl?',
    'Kdo by z lásky utekl s cizím člověkem?',
    'Kdo by se zamiloval do učitele nebo vyučujícího?',
    'Kdo by chodil se sourozencem nejlepšího kamaráda?',
    'Kdo by skončil uprostřed milostného trojúhelníku?',
    'Kdo by svůj vztah tajil před partou?',
    'Kdo má nejsložitější milostný život?',
    'Kdo by chodil s někým, koho jeho rodiče nesnáší?',
    'Kdo se nejspíš vrátí k toxickému ex?',
    'Kdo by šel na rande s tím, kdo se líbí jeho kamarádovi?',
    'Kdo by s někým chodil jen proto, že je nebezpečný?',
    'Kdo je nejspíš něčí malé tajemství?',
    'Kdo flirtoval s někým, s kým rozhodně neměl?',
    'Kdo by chodil s kolegou z práce a dělal, že nic?',
    'Kdo by dal přednost lásce před partou?',
    'Kdo by roky vydržel v nedefinovaném vztahu?',
    'Kdo by se zamiloval do padoucha?',
    'Kdo by riskoval přátelství kvůli jedné pusě?',
  ],
  secrets: [
    'Kdo má nejtemnější tajemství?',
    'Kdo má tajný účet na sítích?',
    'Kdo pořád sleduje stories svého ex?',
    'Kdo dnes večer partě lhal?',
    'Kdo zná o všech nejvíc tajemství?',
    'Kdo je do někoho zakoukaný a nikdy to nepřiznal?',
    'Kdo by při výslechu prasknul jako první?',
    'Kdo četl cizí zprávy bez dovolení?',
    'Kdo potajmu nesnášel dárek od někoho z nás?',
    'Kdo předstíral nemoc, aby se vyhnul plánům s partou?',
    'Kdo má nejvíc screenshotů ze skupinového chatu?',
    'Kdo si vezme tajemství do hrobu?',
    'Kdo je ve skupinovém chatu bez některých z nás?',
    'Kdo řekl „miluju tě“ a nemyslel to vážně?',
    'Kdo si googlil někoho z této místnosti?',
    'Kdo by prodal tvoje tajemství za dovolenou zdarma?',
    'Kdo předstíral, že je single, i když nebyl?',
    'Kdo maže nejvíc zpráv?',
    'Kdo se s někým vyspal a nikomu to neřekl?',
    'Kdo právě teď něco tají?',
    'Kdo je zakoukaný do celebrity a nikdy by to nepřiznal?',
    'Kdo má nejtrapnější historii vyhledávání?',
    'Kdo tajně poslouchal, o čem se parta baví?',
    'Kdo má skrytý talent, o kterém nikdo neví?',
  ],
  love_island: [
    'Kdo by ve vile jako první vytvořil pár?',
    'Koho by z ostrova vyhodili jako prvního?',
    'Kdo by celou show vyhrál?',
    'Kdo by při přepárování přebral někomu partnera?',
    'Kdo by byl ve vile největší drama queen nebo king?',
    'Kdo by v Beach Hut brečel každý den?',
    'Komu by nová bombshell nejrychleji zamotala hlavu?',
    'Kdo by byl ta bombshell?',
    'Kdo by byl ve vile vrbou, které se všichni svěřují?',
    'Kdo by řekl „nejsem tu, abych si hledal kamarády“?',
    'Kdo by u ohniště rozpoutal nejvýbušnější hádku?',
    'Koho by vybrali na nejvíc rande?',
    'Kdo by zůstal věrný i během Casa Amor?',
    'Kdo by v Casa Amor neobstál?',
    'Kdo by byl ve falešném páru jen kvůli kamerám?',
    'Kdo by se jako první vytratil do hideaway?',
    'Kdo by byl miláček diváků?',
    'Kdo by schytal na internetu nejvíc hejtů?',
    'Kdo by celý den jen řešil vlasy?',
    'Kdo by se doopravdy zamiloval?',
    'Kdo by nosil nejmenší plavky?',
    'Kdo by způsobil největší šok při přepárování?',
    'Kdo je pro všechny „můj typ na papíře“?',
    'Koho by hned první noc nachytali pod peřinou?',
  ],
  extra_spicy: [
    'Kdo má nejdivočejší historku z pařby?',
    'Kdo by se dnes večer šel koupat nahý?',
    'Kdo je za zavřenými dveřmi potajmu nejdivočejší?',
    'Kdo měl nejvíc známostí na jednu noc?',
    'Kdo by poslal riskantní fotku?',
    'Kdo se nejčastěji vracel ráno domů ve včerejším oblečení?',
    'Kdo má nejvyšší „body count“?',
    'Kdo by bez váhání šel na nudistickou pláž?',
    'Kdo už políbil někoho v této místnosti?',
    'Koho bys tu nejradši políbil/a?',
    'Kdo by si na dovolené něco začal s cizím člověkem?',
    'Kdo tu má nejlepší postavu?',
    'Kdo by přišel na párty jen ve spodním prádle?',
    'Kdo byl zakoukaný do rodiče svého kamaráda?',
    'Kdo má nejtrapnější historku z postele?',
    'Kdo by chodil se dvěma lidmi najednou?',
    'Kdo měl vztah „kamarádi s výhodami“?',
    'Kdo má nejšpinavější fantazii?',
    'Kdo by byl nejlepší striptér nebo striptérka?',
    'Koho už někdo nachytal při činu?',
    'Kdo by si něco začal na veřejném místě?',
    'Kdo má nejspíš tajný pikantní účet?',
    'Kdo má nejsvůdnější pohled?',
    'Kdo by kývl na vířivku s cizími lidmi?',
  ],
  dilemmas: [
    'Komu bys svěřil/a své největší tajemství?',
    'Kdo by vyměnil plány s partou za rande?',
    'Komu bys dovolil/a vybrat ti dalšího partnera?',
    'Kdo by se tě zastal, i když nemáš pravdu?',
    'Kdo by ti řekl, že tě partner podvádí?',
    'Komu bys nikdy nedovolil/a chodit se svým sourozencem?',
    'Kdo by kvůli nové lásce zmizel z party?',
    'Kdo by ti přebral toho, kdo se ti líbí, kdyby měl šanci?',
    'Komu bys zavolal/a, abys schoval/a tělo?',
    'S kým by ses pohádal/a kvůli penězům?',
    'Kdo by po dvou drincích vykecal tvoje tajemství?',
    'S kým bys chtěl/a uvíznout navždy?',
    'Kdo dává nejbrutálněji upřímné rady?',
    'Kdo by dal přednost partnerovi před kamarády?',
    'Kdo by zapomněl na tvoje narozeniny, ale na ty svého ex ne?',
    'Kdo by kvůli tobě lhal?',
    'Kdo by tě nejvíc ranil, kdyby začal chodit s tvým ex?',
    'Kdo by přinesl na společnou dovolenou nejvíc dramatu?',
    'Komu bys svěřil/a mobil i všechna hesla?',
    'Kdo by tě v krizi nechal na „přečteno“?',
    'Kdo by zůstal kamarád s tvým ex i po rozchodu?',
    'Kdo by jako první řekl „já ti to říkal/a“?',
    'Koho bys vzal/a domů jako falešné rande, aby ho poznali rodiče?',
    'Koho bys vyškrtl/a ze svatby za to, že dělá drama?',
  ],
  first_sight: [
    'Kdo by se zamiloval na první pohled?',
    'Kdo na tebe udělal nejlepší první dojem?',
    'Kdo by si někoho vzal po týdnu?',
    'Kdo nejvíc věří na spřízněné duše?',
    'Kdo by se zamiloval do někoho v letadle?',
    'Koho z nás bys swipnul/a doprava?',
    'Kdo má nejlepší energii na prvním rande?',
    'Kdo by napsal milostný dopis cizímu člověku?',
    'Kdo se zamilovává nejrychleji?',
    'Kdo z nás požádá o ruku jako první?',
    'Kdo by se zamiloval do baristy kvůli jednomu úsměvu?',
    'Kdo je tu největší romantik?',
    'Kdo by naplánoval nejpřehnanější rande?',
    'Kdo by měl nejroztomilejší love story?',
    'Kdo by za někým běžel přes celé letiště?',
    'Kdo se na párty do někoho zakouká do pěti minut?',
    'Kdo má největší energii „lover girl / lover boy“?',
    'Komu bys svěřil/a naplánování žádosti o ruku?',
    'Kdo má nejpřitažlivější oční kontakt?',
    'Kdo by první řekl „miluju tě“?',
    'Kdo by za jednu noc získal nejvíc telefonních čísel?',
    'Kdo by se zamiloval do někoho jen kvůli přízvuku?',
    'Kdo by se zamiloval do svého řidiče z Uberu?',
    'Kdo by měl svatbu s 500 hosty?',
  ],
  school: [
    'Kdo byl třídní šašek?',
    'Kdo měl ve škole nejvíc lásek?',
    'Kdo byl učitelův mazánek?',
    'Kdo by byl ve škole ten populární?',
    'Kdo byl zakoukaný do učitele nebo učitelky?',
    'Kdo nejvíc chodil za školu?',
    'Koho by nachytali, jak se líbá za tělocvičnou?',
    'Kdo nejvíc opisoval v testech?',
    'Kdo by byl králem nebo královnou maturáku?',
    'Kdo si posílal zamilované psaníčka při hodině?',
    'Kdo by měl každý týden poznámku?',
    'Kdo by byl zvolen nejspíš úspěšným?',
    'Kdo měl nejtrapnější školní fotku?',
    'Kdo rozšiřoval nejvíc drbů?',
    'Kdo měl nejdramatičtější rozchod ve škole?',
    'Kdo uspořádal nejdivočejší mejdan, když rodiče nebyli doma?',
    'Kdo měl první pusu nejdřív?',
    'Kdo by propašoval alkohol na školní ples?',
    'Kdo by dostal nejvíc valentýnek?',
    'Kdo by chodil se školním „zlobivým“ klukem nebo holkou?',
    'Kdo se po škole nejvíc vylepšil?',
    'Koho by poslali domů kvůli oblečení?',
    'Kdo nejvíc opisoval domácí úkoly?',
    'Kdo by potajmu chodil se svým školním rivalem?',
  ],
  childhood: [
    'Kdo byl nejzlobivější dítě?',
    'Kdo měl nejtrapnější dětskou lásku?',
    'Kdo jako malý nejvíc brečel?',
    'Kdo pořád spí s plyšákem?',
    'Kdo měl nejdivnější dětskou posedlost?',
    'Kdo trénoval líbání na polštáři?',
    'Kdo měl nejtrapnější první vztah?',
    'Kdo sváděl všechno na sourozence?',
    'Kdo měl ve školce „kluka“ nebo „holku“?',
    'Kdo byl největší dramatik mezi dětmi?',
    'Kdo měl jako malý nejhorší účes?',
    'Kdo si psal jméno své lásky po celém deníčku?',
    'Kdo se ztratil v supermarketu?',
    'Kdo pořád volá mámě úplně kvůli všemu?',
    'Kdo měl nejtrapnější přezdívku?',
    'Kdo určitě čůral do bazénu?',
    'Kdo nejdéle věřil na Ježíška?',
    'Kdo měl nejvíc vymyšlených kamarádů?',
    'Koho nachytali při něčem zakázaném na přespávačce?',
    'Kdo hrál flašku nejdřív?',
    'Kdo byl nejpanovačnější dítě?',
    'Kdo měl na zdi plakát celebrity, do které byl zamilovaný?',
    'Kdo měl nejčastěji zaracha?',
    'Kdo měl tajnou skrýš na sladkosti?',
  ],
};

const raw: Record<CategoryId, string[]> = {
  too_hot: [...source.too_hot, ...source.extra_spicy],
  forbidden: [...source.forbidden, ...source.secrets],
  love_island: [...source.love_island, ...source.first_sight],
  dilemmas: source.dilemmas,
  throwback: [...source.school, ...source.childhood],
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
