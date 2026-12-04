/**
 * Home-support activity library.
 *
 * RULES
 *  - Every activity a family sees comes from this library. The AI may choose
 *    and adapt activities; it may never invent one (enforced in
 *    src/ai/features/draft-plan.ts).
 *  - Each entry carries a review record. `status: "draft"` means NOT yet
 *    signed off by a named clinician. With REQUIRE_REVIEWED_CONTENT=1 (which
 *    production enforces) drafts are hidden from families and cannot be put
 *    in a plan.
 *  - No trademarked methods or symbol sets. Visual supports here are generic
 *    (photos or drawings the family makes themselves).
 *  - Kazakh text was written by a non-native author and needs native review.
 */
import type { Domain, Locale, PyramidLevelId } from "@/db/schema";
import { MOVEMENT_ACTIVITIES } from "./activities-movement";

export type L10n = Record<Locale, string>;

export interface ReviewRecord {
  status: "draft" | "reviewed";
  /** Full name and credential of the reviewer, shown to families. */
  reviewer?: string;
  credential?: string;
  reviewedAt?: string; // ISO date
  nextReviewDue?: string; // ISO date
}

export interface Activity {
  slug: string;
  domain: Domain;
  /** Pyramid of Learning level (src/content/pyramid.ts). Chosen by the content reviewer. */
  level: PyramidLevelId;
  /** Typical minutes per try. Kept short on purpose. */
  minutes: number;
  /** Lower-case retrieval keywords in any language. */
  tags: string[];
  title: L10n;
  why: L10n;
  steps: Record<Locale, string[]>;
  materials: L10n;
  easier: L10n;
  review: ReviewRecord;
}

const DRAFT: ReviewRecord = { status: "draft" };

const CORE_ACTIVITIES: Activity[] = [
  {
    slug: "offer-two-choices",
    domain: "communication",
    level: "cognition",
    minutes: 3,
    tags: ["choice", "request", "выбор", "просьба", "просить", "таңдау", "сұрау", "snack", "еда", "перекус", "тамақ", "жест", "gesture", "pointing"],
    title: { en: "Offer two choices", ru: "Предложите выбор из двух", kk: "Екі нәрсенің бірін таңдатыңыз" },
    why: {
      en: "Choosing gives your child a reason to communicate, in whatever way works for them.",
      ru: "Выбор даёт ребёнку повод сообщить о своём желании — любым доступным ему способом.",
      kk: "Таңдау балаға өз қалауын кез келген қолайлы тәсілмен жеткізуге себеп береді.",
    },
    steps: {
      en: [
        "Hold up two things your child likes, one in each hand.",
        "Name each one once, slowly. Then wait quietly for about five seconds.",
        "Accept any clear signal: a look, a reach, a sound, a word, a picture.",
        "Give the chosen thing straight away and name it again.",
      ],
      ru: [
        "Покажите два предмета, которые нравятся ребёнку, — по одному в каждой руке.",
        "Назовите каждый один раз, не спеша. Затем молча подождите около пяти секунд.",
        "Примите любой понятный сигнал: взгляд, движение руки, звук, слово, картинку.",
        "Сразу дайте выбранное и ещё раз назовите его.",
      ],
      kk: [
        "Бала жақсы көретін екі затты екі қолыңызға ұстап көрсетіңіз.",
        "Әрқайсысын бір рет, асықпай атаңыз. Содан кейін бес секундтай үнсіз күтіңіз.",
        "Кез келген түсінікті белгіні қабылдаңыз: көзқарас, қол созу, дыбыс, сөз, сурет.",
        "Таңдаған затын бірден беріп, атын тағы бір рет айтыңыз.",
      ],
    },
    materials: { en: "Two snacks, toys or activities", ru: "Два лакомства, игрушки или занятия", kk: "Екі тағам, ойыншық немесе іс-әрекет" },
    easier: {
      en: "Offer one favourite and one thing they never want.",
      ru: "Предложите одно любимое и одно, что ребёнок обычно не выбирает.",
      kk: "Бір сүйікті және бала әдетте таңдамайтын бір затты ұсыныңыз.",
    },
    review: DRAFT,
  },
  {
    slug: "pause-and-wait",
    domain: "communication",
    level: "cognition",
    minutes: 5,
    tags: ["pause", "wait", "routine", "пауза", "ждать", "рутина", "күту", "initiate", "инициатива", "качели", "swing", "bubbles", "пузыри", "көпіршік"],
    title: { en: "Pause and wait", ru: "Пауза и ожидание", kk: "Кідіріп, күту" },
    why: {
      en: "A pause in something enjoyable leaves room for your child to ask for more.",
      ru: "Пауза в приятном занятии оставляет ребёнку место, чтобы попросить продолжить.",
      kk: "Ұнайтын істегі кідіріс балаға «тағы» деп сұрауға мүмкіндік береді.",
    },
    steps: {
      en: [
        "Pick something your child loves that you control: bubbles, a swing, tickles.",
        "Do it two or three times so the pattern is clear.",
        "Stop, stay close, look expectant, and count to five in your head.",
        "The moment they signal in any way, carry on and say the word: “more”, “go”.",
      ],
      ru: [
        "Выберите то, что ребёнок любит и что зависит от вас: пузыри, качели, щекотку.",
        "Повторите два-три раза, чтобы порядок стал понятен.",
        "Остановитесь, оставайтесь рядом, посмотрите выжидающе и про себя сосчитайте до пяти.",
        "Как только ребёнок подаст любой знак, продолжайте и скажите слово: «ещё», «давай».",
      ],
      kk: [
        "Бала жақсы көретін, өзіңіз басқаратын нәрсені таңдаңыз: көпіршік, әткеншек, қытықтау.",
        "Реті түсінікті болуы үшін екі-үш рет қайталаңыз.",
        "Тоқтап, жанында қалыңыз, күтіп қараңыз және іштей беске дейін санаңыз.",
        "Бала кез келген белгі берген сәтте жалғастырып, сөзін айтыңыз: «тағы», «кеттік».",
      ],
    },
    materials: { en: "Bubbles, a swing, or any favourite game", ru: "Мыльные пузыри, качели или любимая игра", kk: "Көпіршік, әткеншек немесе сүйікті ойын" },
    easier: {
      en: "Shorten the wait to two seconds and build up slowly.",
      ru: "Сократите ожидание до двух секунд и увеличивайте постепенно.",
      kk: "Күтуді екі секундқа дейін қысқартып, біртіндеп ұзартыңыз.",
    },
    review: DRAFT,
  },
  {
    slug: "copy-my-child",
    domain: "joint_attention",
    level: "perceptual_motor",
    minutes: 5,
    tags: ["imitate", "copy", "подражание", "копировать", "еліктеу", "attention", "внимание", "назар", "play", "игра", "ойын", "follow lead"],
    title: { en: "Copy what your child does", ru: "Повторяйте за ребёнком", kk: "Баланың істегенін қайталаңыз" },
    why: {
      en: "Being copied shows your child you are paying attention to what interests them.",
      ru: "Когда вы повторяете за ребёнком, он видит, что вам интересно то же, что и ему.",
      kk: "Сіз қайталағанда, бала өзіне қызық нәрсеге сіздің де назар аударғаныңызды көреді.",
    },
    steps: {
      en: [
        "Sit facing your child with a second set of whatever they are playing with.",
        "Copy their actions and sounds for a minute or two. No instructions, no questions.",
        "Watch for a glance or a smile — that is the moment of shared attention.",
        "If they notice, try one small new action and see whether they copy you.",
      ],
      ru: [
        "Сядьте напротив ребёнка со вторым набором того, чем он играет.",
        "Минуту-две повторяйте его действия и звуки. Без указаний и вопросов.",
        "Ловите взгляд или улыбку — это момент общего внимания.",
        "Если ребёнок заметил, попробуйте одно новое действие и посмотрите, повторит ли он.",
      ],
      kk: [
        "Бала ойнап отырған заттың екінші жиынтығымен оған қарама-қарсы отырыңыз.",
        "Бір-екі минут оның қимылдары мен дыбыстарын қайталаңыз. Нұсқаусыз, сұрақсыз.",
        "Көзқарас не күлімсіреуді байқаңыз — бұл ортақ назар сәті.",
        "Бала байқаса, бір жаңа қимыл жасап көріңіз, ол сізге еліктей ме, қараңыз.",
      ],
    },
    materials: { en: "Two of the same toy or object", ru: "Две одинаковые игрушки или предмета", kk: "Екі бірдей ойыншық немесе зат" },
    easier: {
      en: "Copy only sounds, or only one action.",
      ru: "Повторяйте только звуки или только одно действие.",
      kk: "Тек дыбыстарды немесе бір ғана қимылды қайталаңыз.",
    },
    review: DRAFT,
  },
  {
    slug: "roll-the-ball",
    domain: "play",
    level: "perceptual_motor",
    minutes: 5,
    tags: ["turn taking", "ball", "очередь", "по очереди", "мяч", "кезек", "доп", "play", "игра", "взаимодействие", "interaction"],
    title: { en: "Roll the ball: my turn, your turn", ru: "Катаем мяч: я — ты", kk: "Доп домалату: мен — сен" },
    why: {
      en: "Back-and-forth games are the shape of a conversation, before words.",
      ru: "Игры «туда-обратно» — это форма диалога ещё до слов.",
      kk: "«Ары-бері» ойындар — сөзден бұрынғы әңгіменің үлгісі.",
    },
    steps: {
      en: [
        "Sit on the floor a short distance apart, legs open.",
        "Say “my turn”, roll the ball. Say “your turn” and hold out your hands.",
        "Wait. If the ball doesn't come back, a second adult can help from behind.",
        "Stop after a few good turns, while it is still fun.",
      ],
      ru: [
        "Сядьте на пол недалеко друг от друга, ноги врозь.",
        "Скажите «моя очередь» и катните мяч. Скажите «твоя очередь» и протяните руки.",
        "Подождите. Если мяч не возвращается, второй взрослый может помочь, сидя позади ребёнка.",
        "Остановитесь после нескольких удачных обменов, пока игра в радость.",
      ],
      kk: [
        "Еденге бір-біріңізге жақын, аяқты ашып отырыңыз.",
        "«Менің кезегім» деп допты домалатыңыз. «Сенің кезегің» деп қолыңызды созыңыз.",
        "Күтіңіз. Доп қайтпаса, екінші ересек баланың артында отырып көмектесе алады.",
        "Ойын әлі қызық кезде, бірнеше сәтті кезектен кейін тоқтаңыз.",
      ],
    },
    materials: { en: "A soft ball or a toy car", ru: "Мягкий мяч или машинка", kk: "Жұмсақ доп немесе ойыншық мәшине" },
    easier: {
      en: "Use a ramp or tube so the ball always arrives.",
      ru: "Используйте горку или трубу, чтобы мяч точно докатился.",
      kk: "Доп міндетті түрде жетуі үшін еңіс не түтік қолданыңыз.",
    },
    review: DRAFT,
  },
  {
    slug: "say-what-you-see",
    domain: "communication",
    level: "perceptual_motor",
    minutes: 5,
    tags: ["comment", "label", "words", "комментировать", "называть", "слова", "речь", "атау", "сөз", "сөйлеу", "vocabulary", "словарь", "speech"],
    title: { en: "Say what your child sees", ru: "Называйте то, на что смотрит ребёнок", kk: "Бала қарап тұрған нәрсені атаңыз" },
    why: {
      en: "Words land best when they match what your child is already focused on.",
      ru: "Слова усваиваются лучше, когда они совпадают с тем, чем ребёнок уже увлечён.",
      kk: "Сөз бала онсыз да назар аударып тұрған нәрсеге сай келгенде жақсы қабылданады.",
    },
    steps: {
      en: [
        "Notice what your child is looking at or holding.",
        "Name it in one or two words: “car”, “red car”, “car goes”.",
        "Leave a gap. Don't ask them to repeat it.",
        "If they make any sound or word, answer it warmly and add one word.",
      ],
      ru: [
        "Заметьте, на что ребёнок смотрит или что держит.",
        "Назовите это одним-двумя словами: «машина», «красная машина», «машина едет».",
        "Сделайте паузу. Не просите повторить.",
        "Если ребёнок издал звук или сказал слово, тепло откликнитесь и добавьте одно слово.",
      ],
      kk: [
        "Бала неге қарап тұрғанын не нені ұстап тұрғанын байқаңыз.",
        "Оны бір-екі сөзбен атаңыз: «мәшине», «қызыл мәшине», «мәшине жүрді».",
        "Кідіріс жасаңыз. Қайталауды сұрамаңыз.",
        "Бала дыбыс шығарса не сөз айтса, жылы жауап беріп, бір сөз қосыңыз.",
      ],
    },
    materials: { en: "Nothing special — everyday moments", ru: "Ничего особенного — обычные моменты дня", kk: "Ерекше ештеңе қажет емес — күнделікті сәттер" },
    easier: {
      en: "Choose one moment a day, such as bath time.",
      ru: "Выберите один момент в день, например купание.",
      kk: "Күніне бір сәтті таңдаңыз, мысалы, шомылу кезін.",
    },
    review: DRAFT,
  },
  {
    slug: "sing-and-stop",
    domain: "communication",
    level: "perceptual_motor",
    minutes: 4,
    tags: ["song", "music", "песня", "музыка", "ән", "музыка", "fill in", "sound", "звук", "дыбыс", "vocal", "голос"],
    title: { en: "Sing and stop", ru: "Пойте и останавливайтесь", kk: "Ән айтып, тоқтаңыз" },
    why: {
      en: "A familiar song with a missing last word invites your child to fill it in.",
      ru: "Знакомая песенка без последнего слова приглашает ребёнка его договорить.",
      kk: "Соңғы сөзі айтылмаған таныс ән баланы оны жалғастыруға шақырады.",
    },
    steps: {
      en: [
        "Choose a short song your child already knows well.",
        "Sing it through once with actions.",
        "Sing again and stop before the last word of a line. Wait and smile.",
        "Any sound, movement or look counts. Finish the line together.",
      ],
      ru: [
        "Выберите короткую песенку, которую ребёнок хорошо знает.",
        "Спойте её целиком один раз с движениями.",
        "Спойте снова и остановитесь перед последним словом строки. Ждите и улыбайтесь.",
        "Засчитывается любой звук, движение или взгляд. Закончите строку вместе.",
      ],
      kk: [
        "Бала жақсы білетін қысқа әнді таңдаңыз.",
        "Оны бір рет қимылмен толық айтып шығыңыз.",
        "Қайта айтып, жолдың соңғы сөзінің алдында тоқтаңыз. Күліп күтіңіз.",
        "Кез келген дыбыс, қимыл не көзқарас есепке алынады. Жолды бірге аяқтаңыз.",
      ],
    },
    materials: { en: "A song you both know", ru: "Песенка, которую знаете вы оба", kk: "Екеуіңіз де білетін ән" },
    easier: {
      en: "Pause only on the very last word of the song.",
      ru: "Делайте паузу только на самом последнем слове песни.",
      kk: "Тек әннің ең соңғы сөзінде ғана кідіріңіз.",
    },
    review: DRAFT,
  },
  {
    slug: "look-at-a-book-together",
    domain: "joint_attention",
    level: "perceptual_motor",
    minutes: 5,
    tags: ["book", "книга", "кітап", "point", "показывать", "көрсету", "attention", "внимание", "назар", "pictures", "картинки", "суреттер", "reading", "чтение"],
    title: { en: "Look at a book together", ru: "Рассматривайте книгу вместе", kk: "Кітапты бірге қараңыз" },
    why: {
      en: "Sharing a book is about looking at the same thing, not about finishing the story.",
      ru: "Смысл общей книги — смотреть на одно и то же, а не дочитать до конца.",
      kk: "Кітапты бірге қараудың мәні — оқиғаны аяқтау емес, бір нәрсеге бірге қарау.",
    },
    steps: {
      en: [
        "Let your child choose the book and hold it, even upside down.",
        "Follow where they look or point and name that picture.",
        "Skip pages freely. One page looked at together is enough.",
        "End when they move away. Try again tomorrow.",
      ],
      ru: [
        "Пусть ребёнок сам выберет книгу и держит её, даже вверх ногами.",
        "Следите, куда он смотрит или показывает, и называйте эту картинку.",
        "Спокойно пропускайте страницы. Достаточно одной страницы, рассмотренной вместе.",
        "Заканчивайте, когда ребёнок отошёл. Попробуйте снова завтра.",
      ],
      kk: [
        "Кітапты бала өзі таңдап, өзі ұстасын, тіпті теріс ұстаса да.",
        "Ол қайда қарайтынын не нені көрсететінін бақылап, сол суретті атаңыз.",
        "Беттерді еркін аттап өтіңіз. Бірге қаралған бір бет те жеткілікті.",
        "Бала кетіп қалғанда аяқтаңыз. Ертең қайта көріңіз.",
      ],
    },
    materials: { en: "A picture book with clear images", ru: "Книга с чёткими картинками", kk: "Суреттері анық кітап" },
    easier: {
      en: "Use a photo album of family and favourite things.",
      ru: "Возьмите альбом с фотографиями семьи и любимых вещей.",
      kk: "Отбасы мен сүйікті заттардың фотоальбомын қолданыңыз.",
    },
    review: DRAFT,
  },
  {
    slug: "picture-steps-for-a-routine",
    domain: "daily_living",
    level: "cognition",
    minutes: 10,
    tags: ["visual", "schedule", "routine", "расписание", "визуальн", "картинки", "рутина", "кесте", "көрнекі", "утро", "morning", "таң", "sleep", "сон", "ұйқы", "transition", "переход"],
    title: { en: "Picture steps for one routine", ru: "Шаги в картинках для одной рутины", kk: "Бір күнделікті істің суретті қадамдары" },
    why: {
      en: "Seeing what comes next can make a routine calmer and more predictable.",
      ru: "Когда видно, что будет дальше, рутина становится спокойнее и предсказуемее.",
      kk: "Әрі қарай не болатынын көру күнделікті істі тыныш әрі түсінікті етеді.",
    },
    steps: {
      en: [
        "Choose one routine, such as getting ready for bed. Break it into three or four steps.",
        "Take a photo or draw a simple picture for each step. Use your own home and things.",
        "Put the pictures in a row where the routine happens.",
        "Point to each picture as you do the step. Let your child turn it over when done.",
      ],
      ru: [
        "Выберите одну рутину, например подготовку ко сну. Разбейте её на три-четыре шага.",
        "Сфотографируйте или нарисуйте простую картинку для каждого шага. Используйте свой дом и свои вещи.",
        "Разместите картинки в ряд там, где проходит эта рутина.",
        "Показывайте на картинку, выполняя шаг. Пусть ребёнок переворачивает её, когда шаг сделан.",
      ],
      kk: [
        "Бір күнделікті істі таңдаңыз, мысалы, ұйқыға дайындалу. Оны үш-төрт қадамға бөліңіз.",
        "Әр қадамға фото түсіріңіз не қарапайым сурет салыңыз. Өз үйіңіз бен заттарыңызды пайдаланыңыз.",
        "Суреттерді сол іс өтетін жерге қатарымен орналастырыңыз.",
        "Қадамды орындағанда суретті көрсетіңіз. Біткен соң бала оны өзі аударып қойсын.",
      ],
    },
    materials: { en: "Phone camera or paper and pen, tape", ru: "Камера телефона или бумага и ручка, скотч", kk: "Телефон камерасы не қағаз бен қалам, скотч" },
    easier: {
      en: "Start with two pictures only.",
      ru: "Начните всего с двух картинок.",
      kk: "Тек екі суреттен бастаңыз.",
    },
    review: DRAFT,
  },
  {
    slug: "first-then",
    domain: "regulation",
    level: "cognition",
    minutes: 3,
    tags: ["first then", "сначала потом", "алдымен содан кейін", "transition", "переход", "ауысу", "waiting", "ожидание", "predictable", "предсказуем", "protest", "протест"],
    title: { en: "First – then", ru: "Сначала – потом", kk: "Алдымен – содан кейін" },
    why: {
      en: "Showing what comes after a less-liked step makes the order clear and fair.",
      ru: "Когда видно, что будет после менее приятного шага, порядок становится понятным и честным.",
      kk: "Онша ұнамайтын қадамнан кейін не болатынын көрсету ретті түсінікті әрі әділ етеді.",
    },
    steps: {
      en: [
        "Draw or place two pictures side by side: the step now, and what comes after.",
        "Say it once, calmly: “First shoes, then outside.”",
        "Keep the “first” short and the “then” something your child genuinely likes.",
        "Always follow through with the “then”. That is what makes it trustworthy.",
      ],
      ru: [
        "Нарисуйте или положите рядом две картинки: что сейчас и что после.",
        "Скажите один раз, спокойно: «Сначала обувь, потом улица».",
        "Пусть «сначала» будет коротким, а «потом» — тем, что ребёнок действительно любит.",
        "Всегда выполняйте обещанное «потом». Именно это создаёт доверие.",
      ],
      kk: [
        "Екі суретті қатар салыңыз не қойыңыз: қазір не болады және одан кейін не болады.",
        "Бір рет, сабырмен айтыңыз: «Алдымен аяқ киім, содан кейін далаға».",
        "«Алдымен» қысқа, ал «содан кейін» бала шынымен жақсы көретін нәрсе болсын.",
        "Уәде етілген «содан кейінді» әрқашан орындаңыз. Сенім осыдан туады.",
      ],
    },
    materials: { en: "Two pictures or two objects", ru: "Две картинки или два предмета", kk: "Екі сурет немесе екі зат" },
    easier: {
      en: "Use the real objects instead of pictures.",
      ru: "Используйте настоящие предметы вместо картинок.",
      kk: "Суреттің орнына нақты заттарды қолданыңыз.",
    },
    review: DRAFT,
  },
  {
    slug: "handwashing-last-step-first",
    domain: "daily_living",
    level: "cognition",
    minutes: 4,
    tags: ["handwashing", "мыть руки", "қол жуу", "self care", "самообслуживание", "өзіне қызмет", "independence", "самостоятельность", "дербестік", "hygiene", "гигиена"],
    title: { en: "Handwashing: your child does the last step", ru: "Мытьё рук: последний шаг делает ребёнок", kk: "Қол жуу: соңғы қадамды бала жасайды" },
    why: {
      en: "Finishing the task themselves lets your child end on success, then take on more.",
      ru: "Завершая дело сам, ребёнок заканчивает на успехе — и постепенно берёт на себя больше.",
      kk: "Істі өзі аяқтаған бала сәттілікпен бітіреді, кейін біртіндеп көбірек жасайды.",
    },
    steps: {
      en: [
        "Help with every step except the very last one: drying hands.",
        "Hand over the towel and wait. Help only if needed.",
        "After several easy days, let them do the last two steps.",
        "Keep working backwards, one step at a time.",
      ],
      ru: [
        "Помогайте на всех шагах, кроме самого последнего — вытирания рук.",
        "Дайте полотенце и подождите. Помогайте, только если нужно.",
        "После нескольких лёгких дней пусть ребёнок делает два последних шага.",
        "Продолжайте двигаться от конца к началу, по одному шагу.",
      ],
      kk: [
        "Ең соңғы қадамнан — қол сүртуден — басқа барлық қадамда көмектесіңіз.",
        "Сүлгіні беріп, күтіңіз. Қажет болса ғана көмектесіңіз.",
        "Бірнеше жеңіл күннен кейін соңғы екі қадамды бала өзі жасасын.",
        "Соңынан басына қарай бір қадамнан жылжи беріңіз.",
      ],
    },
    materials: { en: "Sink, soap, towel, a step stool if needed", ru: "Раковина, мыло, полотенце, при необходимости подставка", kk: "Қолжуғыш, сабын, сүлгі, қажет болса баспалдақ" },
    easier: {
      en: "Count the last step as just touching the towel.",
      ru: "Считайте последним шагом просто прикосновение к полотенцу.",
      kk: "Соңғы қадам ретінде сүлгіге жай қол тигізуді есептеңіз.",
    },
    review: DRAFT,
  },
  {
    slug: "getting-dressed-one-item",
    domain: "daily_living",
    level: "cognition",
    minutes: 5,
    tags: ["dressing", "одеваться", "одежда", "киіну", "киім", "self care", "самообслуживание", "independence", "самостоятельность", "morning", "утро"],
    title: { en: "Getting dressed: one item on their own", ru: "Одевание: одна вещь самостоятельно", kk: "Киіну: бір киімді өзі киеді" },
    why: {
      en: "One item done independently, every day, builds more than a whole outfit done with a struggle.",
      ru: "Одна вещь, надетая самостоятельно каждый день, даёт больше, чем весь комплект через борьбу.",
      kk: "Күн сайын өзі киген бір киім күреспен киілген бүкіл киімнен көп нәрсе береді.",
    },
    steps: {
      en: [
        "Choose the easiest item, such as a hat or loose trousers.",
        "Lay it out the right way round. Do everything else yourself as usual.",
        "Start the item for them and let them finish: pull the hat down, pull trousers up from the knees.",
        "Allow extra time. Rushing teaches that you will do it.",
      ],
      ru: [
        "Выберите самую простую вещь, например шапку или свободные штаны.",
        "Разложите её правильной стороной. Остальное делайте сами, как обычно.",
        "Начните надевать и дайте закончить: натянуть шапку, подтянуть штаны от колен.",
        "Заложите больше времени. Спешка учит тому, что всё сделаете вы.",
      ],
      kk: [
        "Ең оңай киімді таңдаңыз, мысалы, бас киім не кең шалбар.",
        "Оны дұрыс жағымен жайып қойыңыз. Қалғанын әдеттегідей өзіңіз жасаңыз.",
        "Киюді өзіңіз бастап, аяқтауды балаға қалдырыңыз: бас киімді түсіру, шалбарды тізеден жоғары тарту.",
        "Уақытты артығымен қалдырыңыз. Асығу «бәрін сіз жасайсыз» дегенге үйретеді.",
      ],
    },
    materials: { en: "Loose, easy clothes", ru: "Свободная, удобная одежда", kk: "Кең, ыңғайлы киім" },
    easier: {
      en: "Practise at a calm time, not before leaving the house.",
      ru: "Тренируйтесь в спокойное время, а не перед выходом из дома.",
      kk: "Үйден шығар алдында емес, тыныш уақытта жаттығыңыз.",
    },
    review: DRAFT,
  },
  {
    slug: "quiet-corner",
    domain: "regulation",
    level: "sensorimotor",
    minutes: 10,
    tags: ["calm", "quiet", "спокойствие", "тихий уголок", "тыныш бұрыш", "overwhelm", "перегрузка", "sensory", "сенсорн", "meltdown", "истерика", "self regulation", "саморегуляция"],
    title: { en: "Set up a quiet corner together", ru: "Вместе обустройте тихий уголок", kk: "Тыныш бұрышты бірге жасаңыз" },
    why: {
      en: "A place your child can choose to go to helps before things become too much.",
      ru: "Место, куда ребёнок может уйти по своему выбору, помогает до того, как станет слишком тяжело.",
      kk: "Бала өз қалауымен бара алатын орын жағдай тым ауырламай тұрып көмектеседі.",
    },
    steps: {
      en: [
        "Choose a spot with less noise and light. A blanket over two chairs is fine.",
        "Let your child pick two or three things to keep there.",
        "Visit it together at calm times so it feels good, never as a punishment.",
        "When you see early signs of overload, offer it: “Quiet corner?” and respect a no.",
      ],
      ru: [
        "Выберите место, где меньше шума и света. Подойдёт плед, накинутый на два стула.",
        "Пусть ребёнок выберет две-три вещи, которые будут там лежать.",
        "Бывайте там вместе в спокойное время, чтобы место было приятным. Никогда не используйте его как наказание.",
        "Заметив первые признаки перегрузки, предложите: «Тихий уголок?» — и уважайте отказ.",
      ],
      kk: [
        "Шу мен жарық аз жерді таңдаңыз. Екі орындыққа жабылған көрпе де жарайды.",
        "Бала сол жерде тұратын екі-үш затты өзі таңдасын.",
        "Орын жағымды болуы үшін тыныш кезде бірге барыңыз. Оны ешқашан жаза ретінде қолданбаңыз.",
        "Шамадан тыс жүктеменің алғашқы белгілерін байқасаңыз, ұсыныңыз: «Тыныш бұрыш?» — бас тартса, құрметтеңіз.",
      ],
    },
    materials: { en: "Blanket, cushion, a few favourite calm things", ru: "Плед, подушка, несколько любимых спокойных вещей", kk: "Көрпе, жастық, бірнеше сүйікті тыныш зат" },
    easier: {
      en: "Start with a single cushion and one favourite object.",
      ru: "Начните с одной подушки и одного любимого предмета.",
      kk: "Бір жастық пен бір сүйікті заттан бастаңыз.",
    },
    review: DRAFT,
  },
  {
    slug: "movement-break",
    domain: "regulation",
    level: "sensorimotor",
    minutes: 5,
    tags: ["movement", "движение", "қозғалыс", "jump", "прыжки", "секіру", "energy", "энергия", "break", "перерыв", "үзіліс", "sitting", "сидеть", "restless", "беспокойн"],
    title: { en: "A movement break before sitting", ru: "Двигательная пауза перед занятием сидя", kk: "Отырар алдындағы қозғалыс үзілісі" },
    why: {
      en: "Many children find it easier to settle after moving their whole body.",
      ru: "Многим детям легче сосредоточиться после того, как подвигалось всё тело.",
      kk: "Көп балаға бүкіл денесімен қозғалғаннан кейін зейін қою оңайырақ.",
    },
    steps: {
      en: [
        "Before a sitting task, offer two movement choices: jumping, marching, pushing the wall.",
        "Join in for two or three minutes. Count or sing so the end is clear.",
        "Finish with something slower: a big stretch, a slow walk to the table.",
        "Notice which movement helps most and tell your specialist.",
      ],
      ru: [
        "Перед занятием сидя предложите два движения на выбор: прыжки, марш, «толкаем стену».",
        "Присоединитесь на две-три минуты. Считайте или пойте, чтобы был понятен конец.",
        "Завершите чем-то медленным: потянуться, спокойно дойти до стола.",
        "Заметьте, какое движение помогает больше, и расскажите специалисту.",
      ],
      kk: [
        "Отырып жасайтын іс алдында екі қозғалысты таңдауға ұсыныңыз: секіру, адымдау, «қабырғаны итеру».",
        "Екі-үш минут бірге қосылыңыз. Аяғы түсінікті болуы үшін санаңыз не ән айтыңыз.",
        "Баяу нәрсемен аяқтаңыз: керілу, үстелге баяу жүріп бару.",
        "Қай қозғалыс көбірек көмектесетінін байқап, маманға айтыңыз.",
      ],
    },
    materials: { en: "A little clear floor space", ru: "Немного свободного места на полу", kk: "Еденде аздаған бос орын" },
    easier: {
      en: "One minute is enough to start.",
      ru: "Для начала достаточно одной минуты.",
      kk: "Бастау үшін бір минут жеткілікті.",
    },
    review: DRAFT,
  },
  {
    slug: "sorting-by-colour",
    domain: "learning",
    level: "cognition",
    minutes: 5,
    tags: ["sorting", "сортировка", "сұрыптау", "colour", "color", "цвет", "түс", "matching", "соотнесение", "сәйкестендіру", "table", "стол", "attention", "внимание"],
    title: { en: "Sort by colour", ru: "Сортируем по цвету", kk: "Түсі бойынша сұрыптау" },
    why: {
      en: "Sorting practises noticing what is the same — a base for many later skills.",
      ru: "Сортировка тренирует умение замечать одинаковое — основу многих будущих навыков.",
      kk: "Сұрыптау бірдей нәрсені байқауды жаттықтырады — бұл көптеген кейінгі дағдылардың негізі.",
    },
    steps: {
      en: [
        "Put out two bowls and things in two colours: blocks, lids, socks.",
        "Place one item in each bowl yourself to show the idea. Say the colour once.",
        "Hand over one item at a time. If it goes in the other bowl, just move it and carry on.",
        "Stop after eight to ten items, or sooner.",
      ],
      ru: [
        "Поставьте две миски и предметы двух цветов: кубики, крышки, носки.",
        "Сами положите по одному предмету в каждую миску, чтобы показать идею. Назовите цвет один раз.",
        "Давайте по одному предмету. Если он попал не в ту миску, просто переложите и продолжайте.",
        "Остановитесь после восьми-десяти предметов или раньше.",
      ],
      kk: [
        "Екі тостаған мен екі түсті заттарды қойыңыз: текшелер, қақпақтар, шұлықтар.",
        "Ойды көрсету үшін әр тостағанға бір заттан өзіңіз салыңыз. Түсін бір рет атаңыз.",
        "Бір-бірден зат беріңіз. Басқа тостағанға түссе, жай ауыстырып, жалғастырыңыз.",
        "Сегіз-он заттан кейін не одан ертерек тоқтаңыз.",
      ],
    },
    materials: { en: "Two bowls, household items in two colours", ru: "Две миски, домашние предметы двух цветов", kk: "Екі тостаған, екі түсті үй заттары" },
    easier: {
      en: "Use just one colour and one bowl: “all in”.",
      ru: "Используйте один цвет и одну миску: «всё внутрь».",
      kk: "Бір түс пен бір тостағанды қолданыңыз: «бәрін ішіне».",
    },
    review: DRAFT,
  },
  {
    slug: "squeeze-and-roll-dough",
    domain: "motor",
    level: "perceptual_motor",
    minutes: 8,
    tags: ["fine motor", "мелкая моторика", "ұсақ моторика", "hands", "руки", "қол", "dough", "тесто", "пластилин", "қамыр", "grip", "захват", "pencil", "карандаш"],
    title: { en: "Squeeze and roll dough", ru: "Мнём и катаем тесто", kk: "Қамырды илеп, домалату" },
    why: {
      en: "Squeezing and rolling strengthens the small hand movements used for everyday tasks.",
      ru: "Сжимание и раскатывание укрепляют мелкие движения рук, нужные в повседневных делах.",
      kk: "Қысу мен домалату күнделікті істерге қажет қолдың ұсақ қимылдарын нығайтады.",
    },
    steps: {
      en: [
        "Offer a piece of dough. Some children prefer to watch first — that is fine.",
        "Show one action at a time: squeeze, poke, roll a ball, roll a snake.",
        "Copy what your child does with the dough as well.",
        "Wash hands together afterwards as part of the routine.",
      ],
      ru: [
        "Предложите кусочек теста. Некоторым детям сначала хочется просто посмотреть — это нормально.",
        "Показывайте по одному действию: сжать, ткнуть пальцем, скатать шарик, раскатать «змейку».",
        "Повторяйте и то, что ребёнок сам делает с тестом.",
        "После занятия вместе вымойте руки — это часть рутины.",
      ],
      kk: [
        "Бір үзім қамыр ұсыныңыз. Кейбір бала алдымен жай қарап отырғысы келеді — бұл қалыпты.",
        "Бір-бір қимылдан көрсетіңіз: қысу, саусақпен түрту, шар домалату, «жылан» жасау.",
        "Баланың қамырмен өзі істегенін де қайталаңыз.",
        "Соңынан қолды бірге жуыңыз — бұл да күнделікті істің бір бөлігі.",
      ],
    },
    materials: { en: "Home-made salt dough or modelling clay", ru: "Домашнее солёное тесто или пластилин", kk: "Үйде жасалған тұзды қамыр не пластилин" },
    easier: {
      en: "If the texture is unwelcome, put the dough in a sealed bag to press.",
      ru: "Если текстура неприятна, положите тесто в закрытый пакет и мните через него.",
      kk: "Қамырдың сезілуі ұнамаса, оны жабық қалтаға салып, сыртынан басыңыз.",
    },
    review: DRAFT,
  },
  {
    slug: "show-me-with-your-hand",
    domain: "communication",
    level: "cognition",
    minutes: 4,
    tags: ["point", "gesture", "указательный жест", "показывать", "жест", "көрсету", "ым", "request", "просьба", "сұрау", "reach", "тянуться"],
    title: { en: "Show me with your hand", ru: "Покажи рукой", kk: "Қолыңмен көрсет" },
    why: {
      en: "Gestures are real communication, and they often come before, and alongside, words.",
      ru: "Жесты — это полноценное общение; они часто появляются раньше слов и вместе с ними.",
      kk: "Ым-ишара — нағыз қарым-қатынас; ол көбіне сөзден бұрын және сөзбен қатар келеді.",
    },
    steps: {
      en: [
        "Put a favourite thing where your child can see it but not reach it.",
        "When they reach or look, point to it yourself and name it.",
        "Give it straight away. You are showing that pointing works.",
        "Over time, wait a moment after their reach before you point.",
      ],
      ru: [
        "Положите любимую вещь так, чтобы ребёнок её видел, но не мог достать.",
        "Когда он потянется или посмотрит, сами покажите на неё пальцем и назовите.",
        "Сразу дайте. Так вы показываете, что указательный жест работает.",
        "Со временем делайте небольшую паузу после его движения, прежде чем показать самим.",
      ],
      kk: [
        "Сүйікті затты бала көретін, бірақ жете алмайтын жерге қойыңыз.",
        "Ол қол созғанда не қарағанда, өзіңіз саусақпен көрсетіп, атын айтыңыз.",
        "Бірден беріңіз. Осылай көрсету ишарасының нәтиже беретінін көрсетесіз.",
        "Уақыт өте келе, өзіңіз көрсетпес бұрын оның қимылынан кейін сәл кідіріңіз.",
      ],
    },
    materials: { en: "A favourite toy or snack, a shelf", ru: "Любимая игрушка или лакомство, полка", kk: "Сүйікті ойыншық не тағам, сөре" },
    easier: {
      en: "Hold the item in your hand rather than on a shelf.",
      ru: "Держите предмет в руке, а не на полке.",
      kk: "Затты сөреде емес, қолыңызда ұстаңыз.",
    },
    review: DRAFT,
  },
];

export const ACTIVITIES: Activity[] = [...CORE_ACTIVITIES, ...MOVEMENT_ACTIVITIES];

const bySlug = new Map(ACTIVITIES.map((a) => [a.slug, a]));

export function getActivity(slug: string): Activity | undefined {
  return bySlug.get(slug);
}

/** Activities allowed in a plan under the current content gate. */
export function usableActivities(requireReviewed: boolean): Activity[] {
  return requireReviewed ? ACTIVITIES.filter((a) => a.review.status === "reviewed") : ACTIVITIES;
}

/**
 * Deterministic retrieval: score activities against free text and goal
 * domains. Deliberately simple and inspectable — the model only ever
 * chooses among the candidates this returns.
 */
export function retrieveActivities(
  query: string,
  domains: Domain[],
  opts: { requireReviewed: boolean; limit?: number },
): Activity[] {
  const text = query.toLowerCase();
  const scored = usableActivities(opts.requireReviewed).map((a) => {
    let score = 0;
    if (domains.includes(a.domain)) score += 3;
    for (const tag of a.tags) if (text.includes(tag)) score += 2;
    return { a, score };
  });
  scored.sort((x, y) => y.score - x.score || x.a.slug.localeCompare(y.a.slug));
  return scored.slice(0, opts.limit ?? 8).map((s) => s.a);
}
