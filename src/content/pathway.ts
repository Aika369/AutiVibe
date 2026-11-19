/**
 * Stage-based navigation guide for families in Kazakhstan.
 *
 * This is general information about how the system is organised. It is not
 * legal or medical advice, and it never tells a family whether their child
 * is autistic.
 *
 * Every stage carries a review record and dated sources. Procedural content
 * goes stale: `nextReviewDue` drives the "review due" list in /admin/content.
 * With REQUIRE_REVIEWED_CONTENT=1, draft stages are hidden from families.
 *
 * Kazakh text needs review by a native speaker with legal vocabulary.
 */
import type { Locale } from "@/db/schema";
import type { L10n, ReviewRecord } from "./activities";

export interface Source {
  title: string;
  url: string;
  /** Publication or last-amended date as stated by the source. */
  dated: string;
}

export interface Stage {
  slug: string;
  order: number;
  title: L10n;
  summary: L10n;
  /** Concrete next steps a family can take this week. */
  steps: Record<Locale, string[]>;
  goodToKnow: Record<Locale, string[]>;
  sources: Source[];
  review: ReviewRecord;
}

const DRAFT: ReviewRecord = { status: "draft" };

const SRC = {
  order532: {
    title: "Order of the Minister of Education No. 532 (29 Dec 2022): state educational order for special psychological-pedagogical support",
    url: "https://adilet.zan.kz/rus/docs/V2200031505",
    dated: "2022-12-29",
  },
  moe2026: {
    title: "Qazinform: Kazakhstan expands support for children with special educational needs",
    url: "https://qazinform.com/news/kazakhstan-expands-support-for-children-with-special-educational-needs-48c9e8",
    dated: "2026-01-12",
  },
  psychLaw: {
    title: "Law on Psychological Activity — signed 2 Jul 2026 (Informburo)",
    url: "https://informburo.kz/novosti/psixologi-v-kazaxstane-budut-registrirovatsia-v-reestre-tokaev-podpisal-zakon",
    dated: "2026-07-02",
  },
  egovDisability: {
    title: "eGov: establishing disability status (medical-social examination)",
    url: "https://egov.kz/cms/ru/articles/disabled_persons/ustanovlenie_invalidnosti",
    dated: "eGov, undated",
  },
  egovPortal: {
    title: "eGov: Social Services Portal",
    url: "https://egov.kz/cms/ru/articles/social_services_portal",
    dated: "eGov, undated",
  },
  egovPmpk: {
    title: "eGov: psychological-pedagogical support for children in education organisations",
    url: "https://egov.kz/cms/ru/services/child/pass59-60_mon",
    dated: "eGov, undated",
  },
  who: {
    title: "WHO: Autism fact sheet",
    url: "https://www.who.int/news-room/fact-sheets/detail/autism-spectrum-disorders",
    dated: "2025-09-17",
  },
  petition: {
    title: "Informburo: petition on the rights of adults with ASD in Kazakhstan",
    url: "https://informburo.kz/stati/osobyx-nadezd-i-illiuzii-my-ne-pitaem-peticiiu-za-prava-vzroslyx-s-ras-zapustili-v-kazaxstane",
    dated: "2025-04-09",
  },
  employment: {
    title: "Bulat Utemuratov Foundation and RAOUL Charity Foundation: supported employment programme",
    url: "https://www.prnewswire.com/news-releases/bulat-utemuratov-foundation-and-raoul-charity-foundation-launch-supported-employment-program-for-young-people-with-autism-in-kazakhstan-302691676.html",
    dated: "2026-02-18",
  },
} satisfies Record<string, Source>;

export const STAGES: Stage[] = [
  {
    slug: "first-questions",
    order: 1,
    title: { en: "First questions", ru: "Первые вопросы", kk: "Алғашқы сұрақтар" },
    summary: {
      en: "You have noticed your child develops or communicates differently from other children. You do not need a diagnosis to start asking for support, and noticing early is a good thing.",
      ru: "Вы заметили, что ребёнок развивается или общается иначе, чем другие дети. Чтобы начать искать поддержку, диагноз не нужен, а замечать рано — это хорошо.",
      kk: "Балаңыздың басқа балалардан өзгеше дамитынын не араласатынын байқадыңыз. Қолдау іздеуді бастау үшін диагноз қажет емес, ал ерте байқау — жақсы нәрсе.",
    },
    steps: {
      en: [
        "Write down what you see, with dates and examples. Short videos of everyday moments help professionals a great deal.",
        "Ask your child's paediatrician for a developmental check and say plainly what worries you.",
        "If you are told to “wait and see” and you are still worried, you may ask for a referral or seek a second opinion.",
        "Use the “Prepare my questions” tool here to turn your worries into a list for the appointment.",
      ],
      ru: [
        "Запишите, что вы замечаете, с датами и примерами. Короткие видео обычных моментов очень помогают специалистам.",
        "Попросите педиатра оценить развитие ребёнка и прямо скажите, что вас беспокоит.",
        "Если вам говорят «подождите», а беспокойство остаётся, вы можете попросить направление или получить второе мнение.",
        "Воспользуйтесь здесь инструментом «Подготовить вопросы», чтобы превратить тревоги в список для приёма.",
      ],
      kk: [
        "Байқағаныңызды күндері мен мысалдарымен жазып қойыңыз. Күнделікті сәттердің қысқа бейнелері мамандарға көп көмектеседі.",
        "Педиатрдан баланың дамуын бағалауды сұраңыз және сізді не мазалайтынын ашық айтыңыз.",
        "Сізге «күте тұрыңыз» десе, ал алаңдаушылық басылмаса, жолдама сұрауға не екінші пікір алуға болады.",
        "Осындағы «Сұрақтарды дайындау» құралымен уайымыңызды қабылдауға арналған тізімге айналдырыңыз.",
      ],
    },
    goodToKnow: {
      en: [
        "Differences in development have many causes. Only a qualified professional who has met your child can assess them.",
        "Nothing you did caused this. Parenting style does not cause autism.",
      ],
      ru: [
        "У особенностей развития много причин. Оценить их может только квалифицированный специалист, который видел вашего ребёнка.",
        "Вы ни в чём не виноваты. Стиль воспитания не вызывает аутизм.",
      ],
      kk: [
        "Даму ерекшеліктерінің себептері көп. Оларды тек балаңызды көрген білікті маман бағалай алады.",
        "Бұған сіз кінәлі емессіз. Тәрбие тәсілі аутизмге себеп болмайды.",
      ],
    },
    sources: [SRC.who],
    review: DRAFT,
  },
  {
    slug: "finding-reliable-information",
    order: 2,
    title: { en: "Finding reliable information", ru: "Где искать надёжную информацию", kk: "Сенімді ақпаратты қайдан іздеу керек" },
    summary: {
      en: "There is a great deal of advice online and in parent chats, and some of it is sold with promises nobody can keep. A few questions help you tell support from sales.",
      ru: "В интернете и родительских чатах очень много советов, и часть из них продаётся с обещаниями, которые никто не может выполнить. Несколько вопросов помогают отличить поддержку от продажи.",
      kk: "Интернетте және ата-аналар чаттарында кеңес өте көп, олардың бір бөлігі ешкім орындай алмайтын уәдемен сатылады. Бірнеше сұрақ қолдауды саудадан ажыратуға көмектеседі.",
    },
    steps: {
      en: [
        "Be cautious of anything that promises to “cure” or “remove” autism. Autism is not an illness to be cured; good support helps a child communicate, learn and feel comfortable.",
        "Ask any provider: what is this method meant to change, how will we know it is working, and what published evidence supports it?",
        "Ask who will work with your child and what their qualification is. Since 2 September 2026 psychologists in Kazakhstan must be entered in a state register.",
        "Before paying for a course in advance, ask for a trial session and written terms.",
      ],
      ru: [
        "С осторожностью относитесь ко всему, что обещает «вылечить» или «убрать» аутизм. Аутизм — не болезнь, которую лечат; хорошая поддержка помогает ребёнку общаться, учиться и чувствовать себя комфортно.",
        "Спросите у любого центра: что должен изменить этот метод, как мы поймём, что он работает, и какие опубликованные данные его подтверждают?",
        "Узнайте, кто будет работать с ребёнком и какая у него квалификация. Со 2 сентября 2026 года психологи в Казахстане должны быть внесены в государственный реестр.",
        "Прежде чем оплачивать курс заранее, попросите пробное занятие и письменные условия.",
      ],
      kk: [
        "Аутизмді «емдеймін» не «жоямын» деген уәденің бәріне сақ болыңыз. Аутизм — емделетін ауру емес; жақсы қолдау балаға араласуға, үйренуге және өзін жайлы сезінуге көмектеседі.",
        "Кез келген орталықтан сұраңыз: бұл әдіс нені өзгертуі керек, оның нәтиже бергенін қалай білеміз және оны қандай жарияланған деректер растайды?",
        "Баламен кім жұмыс істейтінін және оның біліктілігін біліңіз. 2026 жылғы 2 қыркүйектен бастап Қазақстанда психологтар мемлекеттік тізілімге енгізілуі тиіс.",
        "Курсқа алдын ала төлемес бұрын сынақ сабағы мен жазбаша шарттарды сұраңыз.",
      ],
    },
    goodToKnow: {
      en: [
        "AutiVibe lists a provider as verified only after checking what is stated on its directory page — and says exactly what was checked.",
        "We do not accept advertising, and we do not list services that promise a cure.",
      ],
      ru: [
        "AutiVibe отмечает центр как проверенный только после проверки того, что указано на его странице в каталоге, — и прямо пишет, что именно проверено.",
        "Мы не размещаем рекламу и не включаем в каталог услуги, обещающие излечение.",
      ],
      kk: [
        "AutiVibe орталықты тек каталогтағы бетінде көрсетілген мәліметтер тексерілгеннен кейін ғана «тексерілген» деп белгілейді — және нақты не тексерілгенін жазады.",
        "Біз жарнама орналастырмаймыз және емдеп жазамыз деп уәде беретін қызметтерді каталогқа қоспаймыз.",
      ],
    },
    sources: [SRC.psychLaw, SRC.who],
    review: DRAFT,
  },
  {
    slug: "assessment",
    order: 3,
    title: { en: "Assessment", ru: "Обследование и оценка", kk: "Тексеру және бағалау" },
    summary: {
      en: "An assessment describes how your child communicates, plays and learns, and what support would help. It is carried out by qualified professionals — never by an app.",
      ru: "Обследование описывает, как ребёнок общается, играет и учится и какая поддержка ему поможет. Его проводят квалифицированные специалисты — и никогда приложение.",
      kk: "Тексеру баланың қалай араласатынын, ойнайтынын, үйренетінін және оған қандай қолдау көмектесетінін сипаттайды. Оны білікті мамандар жүргізеді — ешқашан қосымша емес.",
    },
    steps: {
      en: [
        "Ask your polyclinic which specialists carry out developmental assessment in your area and how to be referred.",
        "Bring your notes, videos, and any earlier reports. Ask which assessment tools will be used.",
        "Ask for the conclusions in writing and for an explanation in plain language.",
        "Ask what the conclusion entitles your child to, and what the next step is.",
      ],
      ru: [
        "Узнайте в поликлинике, какие специалисты проводят оценку развития в вашем районе и как получить направление.",
        "Возьмите записи, видео и прежние заключения. Спросите, какие инструменты оценки будут использоваться.",
        "Попросите заключение в письменном виде и объяснение простыми словами.",
        "Спросите, на что это заключение даёт ребёнку право и каков следующий шаг.",
      ],
      kk: [
        "Емханадан сіздің ауданда дамуды кім бағалайтынын және жолдаманы қалай алуға болатынын біліңіз.",
        "Жазбаларыңызды, бейнелерді және бұрынғы қорытындыларды ала барыңыз. Қандай бағалау құралдары қолданылатынын сұраңыз.",
        "Қорытындыны жазбаша түрде және қарапайым тілмен түсіндіруді сұраңыз.",
        "Бұл қорытынды балаға қандай құқық беретінін және келесі қадам қандай екенін сұраңыз.",
      ],
    },
    goodToKnow: {
      en: [
        "Waiting times and available specialists differ a lot between regions. If the wait is long, you can begin home support and ask a centre about a place in the meantime.",
        "You are entitled to ask questions until you understand.",
      ],
      ru: [
        "Сроки ожидания и доступность специалистов сильно различаются по регионам. Если ждать долго, можно уже сейчас начать поддержку дома и узнать в центре о свободных местах.",
        "Вы вправе задавать вопросы, пока не станет понятно.",
      ],
      kk: [
        "Күту мерзімі мен мамандардың қолжетімділігі өңірлерде әртүрлі. Ұзақ күту керек болса, үйдегі қолдауды қазірден бастап, орталықтан бос орын туралы сұрауға болады.",
        "Түсінікті болғанша сұрақ қоюға құқығыңыз бар.",
      ],
    },
    sources: [SRC.who],
    review: DRAFT,
  },
  {
    slug: "pmpk-conclusion",
    order: 4,
    title: { en: "The PMPK conclusion", ru: "Заключение ПМПК", kk: "ПМПК қорытындысы" },
    summary: {
      en: "The psychological-medical-pedagogical consultation (PMPK) issues a conclusion on your child's educational needs. This document is the key to state-funded psychological-pedagogical support.",
      ru: "Психолого-медико-педагогическая консультация (ПМПК) выдаёт заключение об образовательных потребностях ребёнка. Этот документ открывает доступ к психолого-педагогической поддержке за счёт государства.",
      kk: "Психологиялық-медициналық-педагогикалық консультация (ПМПК) баланың білім алу қажеттіліктері туралы қорытынды береді. Бұл құжат мемлекет есебінен психологиялық-педагогикалық қолдау алуға жол ашады.",
    },
    steps: {
      en: [
        "Find the PMPK for your place of residence and ask which documents to bring.",
        "After you receive the conclusion, ask which organisations in your area provide support under the state educational order and whether they have free places.",
        "You apply to a listed organisation directly. If there is no place, ask to be put on the waiting list and for confirmation of your position.",
        "Keep a copy of the conclusion. Centres, kindergartens and schools will ask for it.",
      ],
      ru: [
        "Найдите ПМПК по месту жительства и уточните, какие документы нужно принести.",
        "Получив заключение, узнайте, какие организации в вашем районе оказывают поддержку по государственному образовательному заказу и есть ли у них свободные места.",
        "Вы обращаетесь в организацию из перечня напрямую. Если мест нет, попросите поставить вас в очередь и подтвердить ваш номер в ней.",
        "Сохраните копию заключения. Её попросят центры, детские сады и школы.",
      ],
      kk: [
        "Тұрғылықты жеріңіздегі ПМПК-ны тауып, қандай құжаттар қажет екенін нақтылаңыз.",
        "Қорытындыны алғаннан кейін сіздің ауданда мемлекеттік білім беру тапсырысы бойынша қолдау көрсететін ұйымдарды және оларда бос орын бар-жоғын біліңіз.",
        "Тізімдегі ұйымға тікелей жүгінесіз. Орын болмаса, кезекке қоюды және кезектегі нөміріңізді растауды сұраңыз.",
        "Қорытындының көшірмесін сақтаңыз. Оны орталықтар, балабақшалар мен мектептер сұрайды.",
      ],
    },
    goodToKnow: {
      en: [
        "Under the rules, support is funded in three intensity groups, and both public and private organisations can be listed providers.",
        "Rules and lists change. Confirm the current procedure with your local education department.",
      ],
      ru: [
        "По правилам поддержка финансируется по трём группам интенсивности, а поставщиками могут быть и государственные, и частные организации.",
        "Правила и перечни меняются. Уточняйте действующий порядок в местном отделе образования.",
      ],
      kk: [
        "Ереже бойынша қолдау қарқындылықтың үш тобы бойынша қаржыландырылады, ал қызмет көрсетуші мемлекеттік те, жеке ұйым да бола алады.",
        "Ережелер мен тізімдер өзгеріп тұрады. Қолданыстағы тәртіпті жергілікті білім бөлімінен нақтылаңыз.",
      ],
    },
    sources: [SRC.order532, SRC.egovPmpk, SRC.moe2026],
    review: DRAFT,
  },
  {
    slug: "support-and-rights",
    order: 5,
    title: { en: "Support and entitlements", ru: "Поддержка и права", kk: "Қолдау және құқықтар" },
    summary: {
      en: "Support comes from several systems at once: education, health and social protection. Each has its own door. Knowing which document opens which door saves months.",
      ru: "Поддержка приходит сразу из нескольких систем: образования, здравоохранения и социальной защиты. У каждой свой вход. Понимание того, какой документ что открывает, экономит месяцы.",
      kk: "Қолдау бірнеше жүйеден қатар келеді: білім беру, денсаулық сақтау және әлеуметтік қорғау. Әрқайсысының өз есігі бар. Қай құжат қай есікті ашатынын білу айларды үнемдейді.",
    },
    steps: {
      en: [
        "Education: the PMPK conclusion opens psychological-pedagogical support and adapted learning conditions.",
        "Social protection: disability status is established separately, through medical-social examination. It is a family's choice whether to apply; ask what it would give your child.",
        "If disability status is established, ask about the individual rehabilitation plan and the Social Services Portal.",
        "Ask your centre for a written plan with goals you understand, and how progress will be reviewed.",
      ],
      ru: [
        "Образование: заключение ПМПК открывает психолого-педагогическую поддержку и адаптированные условия обучения.",
        "Социальная защита: инвалидность устанавливается отдельно, через медико-социальную экспертизу. Обращаться или нет — решает семья; узнайте, что это даст ребёнку.",
        "Если инвалидность установлена, спросите об индивидуальной программе реабилитации и о Портале социальных услуг.",
        "Попросите в центре письменный план с понятными вам целями и узнайте, как будет оцениваться прогресс.",
      ],
      kk: [
        "Білім беру: ПМПК қорытындысы психологиялық-педагогикалық қолдауға және бейімделген оқу жағдайларына жол ашады.",
        "Әлеуметтік қорғау: мүгедектік бөлек, медициналық-әлеуметтік сараптама арқылы белгіленеді. Жүгіну-жүгінбеуді отбасы шешеді; бұл балаға не беретінін біліңіз.",
        "Мүгедектік белгіленсе, жеке оңалту бағдарламасы мен Әлеуметтік қызметтер порталы туралы сұраңыз.",
        "Орталықтан өзіңізге түсінікті мақсаттары бар жазбаша жоспарды сұраңыз және ілгерілеу қалай бағаланатынын біліңіз.",
      ],
    },
    goodToKnow: {
      en: [
        "A few sessions a month are only part of the picture. What happens at home between sessions matters, and your specialist can show you how.",
        "Caring is work. Ask about support for parents and carers as well.",
      ],
      ru: [
        "Несколько занятий в месяц — лишь часть картины. То, что происходит дома между занятиями, важно, и специалист может показать, как это делать.",
        "Уход — это труд. Спросите и о поддержке для родителей и ухаживающих.",
      ],
      kk: [
        "Айына бірнеше сабақ — жалпы көріністің бір бөлігі ғана. Сабақтар арасында үйде не болатыны маңызды, ал маман мұны қалай жасау керегін көрсете алады.",
        "Күтім — еңбек. Ата-аналар мен күтушілерге арналған қолдау туралы да сұраңыз.",
      ],
    },
    sources: [SRC.order532, SRC.egovDisability, SRC.egovPortal],
    review: DRAFT,
  },
  {
    slug: "kindergarten-and-school",
    order: 6,
    title: { en: "Kindergarten and school", ru: "Детский сад и школа", kk: "Балабақша және мектеп" },
    summary: {
      en: "Children with special educational needs may learn in mainstream kindergartens and schools with support, or in special organisations. The PMPK conclusion describes the conditions your child needs.",
      ru: "Дети с особыми образовательными потребностями могут учиться в обычных детских садах и школах с поддержкой либо в специальных организациях. Заключение ПМПК описывает условия, необходимые ребёнку.",
      kk: "Ерекше білім беру қажеттіліктері бар балалар қолдаумен жалпы балабақшалар мен мектептерде не арнайы ұйымдарда оқи алады. ПМПК қорытындысы балаға қажет жағдайларды сипаттайды.",
    },
    steps: {
      en: [
        "Give the school a copy of the PMPK conclusion and ask in writing how its recommendations will be met.",
        "Ask whether the school has a support room and which specialists work there.",
        "Share what works at home — the one-page profile in AutiVibe can be printed for teachers.",
        "Agree how you and the teacher will stay in touch, and how often.",
      ],
      ru: [
        "Передайте школе копию заключения ПМПК и письменно спросите, как будут выполняться его рекомендации.",
        "Узнайте, есть ли в школе кабинет поддержки и какие специалисты там работают.",
        "Расскажите, что помогает дома: одностраничный профиль в AutiVibe можно распечатать для педагогов.",
        "Договоритесь, как и как часто вы с учителем будете на связи.",
      ],
      kk: [
        "Мектепке ПМПК қорытындысының көшірмесін беріп, оның ұсынымдары қалай орындалатынын жазбаша сұраңыз.",
        "Мектепте қолдау кабинеті бар-жоғын және онда қандай мамандар жұмыс істейтінін біліңіз.",
        "Үйде не көмектесетінін айтыңыз: AutiVibe-тағы бір беттік профильді мұғалімдер үшін басып шығаруға болады.",
        "Мұғаліммен қалай және қаншалықты жиі байланыста болатыныңызды келісіңіз.",
      ],
    },
    goodToKnow: {
      en: [
        "At the end of 2025 the Ministry of Enlightenment reported that most schools had created conditions for children with special needs; what that means in practice varies by school, so ask for specifics.",
      ],
      ru: [
        "В конце 2025 года Министерство просвещения сообщало, что большинство школ создали условия для детей с особыми потребностями; на практике это означает разное, поэтому спрашивайте о конкретике.",
      ],
      kk: [
        "2025 жылдың соңында Оқу-ағарту министрлігі мектептердің көпшілігінде ерекше қажеттілігі бар балаларға жағдай жасалғанын хабарлады; іс жүзінде бұл әр мектепте әртүрлі, сондықтан нақты мәліметтерді сұраңыз.",
      ],
    },
    sources: [SRC.moe2026, SRC.egovPmpk],
    review: DRAFT,
  },
  {
    slug: "growing-up",
    order: 7,
    title: { en: "Growing up: 14 and beyond", ru: "Взросление: 14 лет и старше", kk: "Есею: 14 жас және одан кейін" },
    summary: {
      en: "Planning for adult life is best started early and with the young person, not only for them. Support for autistic adults in Kazakhstan is still limited, and families are campaigning to change that.",
      ru: "Планировать взрослую жизнь лучше заранее и вместе с самим подростком, а не только за него. Поддержка аутичных взрослых в Казахстане пока ограничена, и семьи добиваются изменений.",
      kk: "Ересек өмірді ертерек және жасөспірімнің өзімен бірге жоспарлаған дұрыс, тек оның орнына емес. Қазақстанда аутизмі бар ересектерге қолдау әзірге шектеулі, отбасылар өзгерістерге қол жеткізуге тырысуда.",
    },
    steps: {
      en: [
        "From around 14, ask the young person what they enjoy and want, in whatever way they communicate, and write it down.",
        "Ask your specialist which everyday skills to focus on for more independence.",
        "Well before the 18th birthday, ask what happens to documents, status and support at 18, and get the answers in writing.",
        "Ask about vocational options and supported-employment programmes in your city.",
      ],
      ru: [
        "Примерно с 14 лет спрашивайте самого подростка — тем способом, которым он общается, — что ему нравится и чего он хочет, и записывайте это.",
        "Узнайте у специалиста, на каких бытовых навыках сосредоточиться ради большей самостоятельности.",
        "Задолго до 18-летия выясните, что происходит с документами, статусом и поддержкой в 18 лет, и получите ответы письменно.",
        "Спросите о профессиональном обучении и программах сопровождаемого трудоустройства в вашем городе.",
      ],
      kk: [
        "Шамамен 14 жастан бастап жасөспірімнің өзінен — ол қалай араласса, солай — оған не ұнайтынын және не қалайтынын сұрап, жазып қойыңыз.",
        "Дербестікті арттыру үшін қандай тұрмыстық дағдыларға көңіл бөлу керегін маманнан біліңіз.",
        "18 жасқа толардан көп бұрын 18 жаста құжаттарға, мәртебеге және қолдауға не болатынын анықтап, жауапты жазбаша алыңыз.",
        "Қалаңыздағы кәсіптік оқыту және сүйемелдеумен жұмысқа орналастыру бағдарламалары туралы сұраңыз.",
      ],
    },
    goodToKnow: {
      en: [
        "A supported-employment programme for young autistic people was launched in Kazakhstan in February 2026.",
        "Parent organisations have petitioned for the autism diagnosis to be kept after 18. Ask an advocacy organisation for the current position.",
      ],
      ru: [
        "В феврале 2026 года в Казахстане запущена программа сопровождаемого трудоустройства для молодых людей с аутизмом.",
        "Родительские организации подали петицию о сохранении диагноза после 18 лет. Актуальное положение дел уточняйте в общественных организациях.",
      ],
      kk: [
        "2026 жылғы ақпанда Қазақстанда аутизмі бар жастарды сүйемелдеумен жұмысқа орналастыру бағдарламасы іске қосылды.",
        "Ата-аналар ұйымдары диагнозды 18 жастан кейін сақтау туралы петиция берді. Қазіргі жағдайды қоғамдық ұйымдардан нақтылаңыз.",
      ],
    },
    sources: [SRC.petition, SRC.employment],
    review: DRAFT,
  },
];

export function visibleStages(requireReviewed: boolean): Stage[] {
  const list = requireReviewed ? STAGES.filter((s) => s.review.status === "reviewed") : STAGES;
  return [...list].sort((a, b) => a.order - b.order);
}

export function getStage(slug: string): Stage | undefined {
  return STAGES.find((s) => s.slug === slug);
}
