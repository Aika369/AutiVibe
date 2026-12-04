/**
 * Interface strings in Russian, Kazakh and English.
 *
 * Kazakh strings were drafted by a non-native author. They need review by a
 * native speaker before launch (tracked in docs/LAUNCH_CHECKLIST.md).
 *
 * Wording rules (from the due-diligence language review):
 *  - never "cure", "overcome", "recovery", "normal";
 *  - "non-speaking / minimally speaking", not "non-verbal";
 *  - families are "further along", never "successful";
 *  - the AI is a "writing assistant", never a therapist.
 */
import type { Locale } from "@/db/schema";
import { FEATURE_STRINGS } from "./i18n-features";

type Entry = Record<Locale, string>;

const D = {
  /* ── Brand & shell ── */
  "brand.tagline": { ru: "Общий план поддержки для центра и семьи", kk: "Орталық пен отбасыға ортақ қолдау жоспары", en: "One support plan for the centre and the family" },
  "nav.guide": { ru: "Путеводитель", kk: "Бағдар", en: "Guide" },
  "nav.directory": { ru: "Каталог", kk: "Каталог", en: "Directory" },
  "nav.data": { ru: "Ваши данные", kk: "Деректеріңіз", en: "Your data" },
  "nav.signin": { ru: "Войти", kk: "Кіру", en: "Sign in" },
  "nav.signout": { ru: "Выйти", kk: "Шығу", en: "Sign out" },
  "nav.settings": { ru: "Настройки", kk: "Баптаулар", en: "Settings" },
  "nav.workspace": { ru: "Мои дети", kk: "Балаларым", en: "Caseload" },
  "nav.family": { ru: "Наша неделя", kk: "Біздің апта", en: "Our week" },
  "nav.centre": { ru: "Центр", kk: "Орталық", en: "Centre" },
  "nav.admin": { ru: "Платформа", kk: "Платформа", en: "Platform" },
  "nav.skip": { ru: "Перейти к содержанию", kk: "Мазмұнға өту", en: "Skip to content" },
  "demo.banner": { ru: "Демо-режим: все люди и данные вымышлены.", kk: "Демо режимі: барлық адамдар мен деректер ойдан алынған.", en: "Demo mode: every person and record here is fictional." },
  "draft.content": { ru: "Черновик: ещё не проверено специалистом", kk: "Жоба: маман әлі тексермеген", en: "Draft: not yet clinically reviewed" },
  "reviewed.by": { ru: "Проверено: {name}, {date}", kk: "Тексерген: {name}, {date}", en: "Reviewed by {name}, {date}" },

  /* ── Landing ── */
  "home.title": { ru: "То, что начинается на занятии, продолжается дома", kk: "Сабақта басталған іс үйде жалғасады", en: "What starts in the session carries on at home" },
  "home.lede": {
    ru: "AutiVibe соединяет специалиста центра и семью одним планом: цели с занятия превращаются в понятные домашние задания, а то, что получилось дома, возвращается к специалисту перед следующей встречей.",
    kk: "AutiVibe орталық маманы мен отбасын бір жоспармен байланыстырады: сабақтағы мақсаттар түсінікті үй тапсырмаларына айналады, ал үйде не шыққаны келесі кездесу алдында маманға қайтады.",
    en: "AutiVibe connects a centre's specialist and the family through one plan: goals from the session become clear things to try at home, and what happened at home comes back to the specialist before the next visit.",
  },
  "home.for_families": { ru: "Для семей", kk: "Отбасыларға", en: "For families" },
  "home.for_families.body": { ru: "План на неделю на вашем языке, отметка «сделали» за пару секунд, вопросы специалисту без звонков. Бесплатно — доступ даёт центр.", kk: "Апталық жоспар өз тіліңізде, «жасадық» белгісі бірнеше секундта, маманға сұрақ қоңыраусыз. Тегін — қолжетімділікті орталық береді.", en: "A week's plan in your language, logging a try in seconds, questions to your specialist without phone calls. Free — your centre provides access." },
  "home.for_specialists": { ru: "Для специалистов", kk: "Мамандарға", en: "For specialists" },
  "home.for_specialists.body": { ru: "Заметка после занятия становится черновиком домашнего плана из проверенной библиотеки. Перед встречей — сводка того, что было дома.", kk: "Сабақтан кейінгі жазба тексерілген кітапханадан үй жоспарының жобасына айналады. Кездесу алдында — үйде не болғаны туралы шолу.", en: "Your post-session note becomes a draft home plan from a reviewed library. Before the next visit, a summary of what happened at home." },
  "home.for_centres": { ru: "Для центров", kk: "Орталықтарға", en: "For centres" },
  "home.for_centres.body": { ru: "Показатели вовлечённости семей и нагрузки команды — без доступа к личным записям детей.", kk: "Отбасылардың белсенділігі мен команда жүктемесінің көрсеткіштері — балалардың жеке жазбаларына қол жеткізусіз.", en: "Family engagement and team workload numbers — without access to any child's personal record." },
  "home.guide_cta": { ru: "Открыть путеводитель для семей", kk: "Отбасыларға арналған бағдарды ашу", en: "Open the family guide" },
  "home.directory_cta": { ru: "Проверенные центры", kk: "Тексерілген орталықтар", en: "Verified centres" },
  "home.limits.title": { ru: "Чего AutiVibe не делает", kk: "AutiVibe не істемейді", en: "What AutiVibe does not do" },
  "home.limits.body": {
    ru: "Не ставит диагнозов, не назначает лечение и не заменяет специалиста. Помощник для письма работает только внутри плана, который утверждает человек. Данные хранятся в Казахстане и никогда не продаются.",
    kk: "Диагноз қоймайды, ем тағайындамайды және маманды алмастырмайды. Жазу көмекшісі тек адам бекіткен жоспар ішінде жұмыс істейді. Деректер Қазақстанда сақталады және ешқашан сатылмайды.",
    en: "It does not diagnose, prescribe or replace a specialist. The writing assistant works only inside a plan that a person approves. Data is stored in Kazakhstan and is never sold.",
  },

  /* ── Sign in ── */
  "login.title": { ru: "Вход", kk: "Кіру", en: "Sign in" },
  "login.identifier": { ru: "Телефон или e-mail", kk: "Телефон немесе e-mail", en: "Phone or e-mail" },
  "login.send": { ru: "Получить код", kk: "Код алу", en: "Send me a code" },
  "login.code": { ru: "Код из сообщения", kk: "Хабарламадағы код", en: "Code from the message" },
  "login.name": { ru: "Как к вам обращаться", kk: "Сізге қалай жүгінейік", en: "Your name" },
  "login.verify": { ru: "Войти", kk: "Кіру", en: "Sign in" },
  "login.sent": { ru: "Мы отправили шестизначный код на {to}. Он действует 10 минут.", kk: "{to} мекенжайына алты таңбалы код жібердік. Ол 10 минут жарамды.", en: "We sent a six-digit code to {to}. It works for 10 minutes." },
  "login.console": { ru: "Разработка: код выведен в журнал сервера.", kk: "Әзірлеу: код сервер журналына шығарылды.", en: "Development: the code is printed in the server log." },
  "login.bad_code": { ru: "Код не подошёл или устарел. Запросите новый.", kk: "Код сәйкес келмеді немесе ескірді. Жаңасын сұраңыз.", en: "That code didn't work or has expired. Ask for a new one." },
  "login.bad_identifier": { ru: "Введите номер телефона (+7…) или e-mail.", kk: "Телефон нөмірін (+7…) немесе e-mail енгізіңіз.", en: "Enter a phone number (+7…) or an e-mail address." },
  "login.demo.title": { ru: "Демо-вход", kk: "Демо кіру", en: "Demo sign-in" },
  "login.demo.body": { ru: "Войдите как один из вымышленных участников, чтобы посмотреть платформу с каждой стороны.", kk: "Платформаны әр қырынан көру үшін ойдан алынған қатысушылардың бірі ретінде кіріңіз.", en: "Sign in as one of the fictional people to see the platform from each side." },
  "persona.specialist": { ru: "Логопед центра", kk: "Орталық логопеді", en: "Centre speech therapist" },
  "persona.parent": { ru: "Мама Армана", kk: "Арманның анасы", en: "Arman's mother" },
  "persona.parent2": { ru: "Папа Армана (на казахском)", kk: "Арманның әкесі (қазақша)", en: "Arman's father (in Kazakh)" },
  "persona.director": { ru: "Директор центра", kk: "Орталық директоры", en: "Centre director" },
  "persona.admin": { ru: "Команда платформы", kk: "Платформа командасы", en: "Platform team" },
  "persona.psychologist": { ru: "Психолог (запись в реестре проверяется)", kk: "Психолог (тізілімдегі жазба тексерілуде)", en: "Psychologist (register entry being checked)" },

  /* ── Join ── */
  "join.title": { ru: "Подключиться к плану ребёнка", kk: "Бала жоспарына қосылу", en: "Join your child's plan" },
  "join.body": { ru: "Введите код, который дал специалист центра.", kk: "Орталық маманы берген кодты енгізіңіз.", en: "Enter the code your centre's specialist gave you." },
  "join.code": { ru: "Код приглашения", kk: "Шақыру коды", en: "Invitation code" },
  "join.relation": { ru: "Кем вы приходитесь ребёнку", kk: "Балаға кім боласыз", en: "Your relationship to the child" },
  "join.submit": { ru: "Подключиться", kk: "Қосылу", en: "Join" },
  "join.invalid": { ru: "Код не найден, уже использован или устарел. Попросите у специалиста новый.", kk: "Код табылмады, қолданылған немесе ескірген. Маманнан жаңасын сұраңыз.", en: "That code wasn't found, was already used, or has expired. Ask your specialist for a new one." },
  "relation.mother": { ru: "Мама", kk: "Анасы", en: "Mother" },
  "relation.father": { ru: "Папа", kk: "Әкесі", en: "Father" },
  "relation.grandparent": { ru: "Бабушка или дедушка", kk: "Әжесі немесе атасы", en: "Grandparent" },
  "relation.guardian": { ru: "Опекун", kk: "Қамқоршы", en: "Guardian" },
  "relation.nanny": { ru: "Няня", kk: "Күтуші", en: "Nanny" },
  "relation.other": { ru: "Другое", kk: "Басқа", en: "Other" },

  /* ── Consent ── */
  "consent.title": { ru: "Согласия", kk: "Келісімдер", en: "Consents" },
  "consent.lede": { ru: "Каждое согласие отдельное. Вы можете дать или отозвать любое из них в любой момент. Решение принимает законный представитель ребёнка.", kk: "Әр келісім бөлек. Кез келгенін кез келген уақытта беріп немесе қайтарып ала аласыз. Шешімді баланың заңды өкілі қабылдайды.", en: "Each consent is separate. You can give or withdraw any of them at any time. A legal representative of the child makes the decision." },
  "consent.service.title": { ru: "Вести общий план с центром", kk: "Орталықпен ортақ жоспар жүргізу", en: "Keep a shared plan with the centre" },
  "consent.service.body": { ru: "Специалисты центра {centre}, назначенные вашему ребёнку, видят цели, план, ваши отметки и сообщения. Без этого согласия план не работает. Данные хранятся на серверах в Казахстане.", kk: "{centre} орталығының балаңызға тағайындалған мамандары мақсаттарды, жоспарды, белгілеріңізді және хабарламаларды көреді. Бұл келісімсіз жоспар жұмыс істемейді. Деректер Қазақстандағы серверлерде сақталады.", en: "Specialists at {centre} who are assigned to your child see the goals, plan, your logs and messages. The plan cannot work without this consent. Data is stored on servers in Kazakhstan." },
  "consent.ai_assist.title": { ru: "Помощник для письма", kk: "Жазу көмекшісі", en: "Writing assistant" },
  "consent.ai_assist.body": { ru: "Программа помогает специалисту быстрее составить черновик плана и сводку, а вам — подготовить вопросы. Перед обработкой из текста удаляются имена и контакты. Специалист проверяет каждый черновик. Программа не ставит диагнозов и не даёт медицинских советов.", kk: "Бағдарлама маманға жоспар мен шолудың жобасын тезірек құруға, ал сізге сұрақтар дайындауға көмектеседі. Өңдеу алдында мәтіннен есімдер мен байланыстар жойылады. Маман әр жобаны тексереді. Бағдарлама диагноз қоймайды және медициналық кеңес бермейді.", en: "Software helps the specialist draft the plan and summaries faster, and helps you prepare questions. Names and contact details are removed from text before processing. The specialist checks every draft. It does not diagnose or give medical advice." },
  "consent.ai_cross_border.title": { ru: "Обработка помощником за пределами Казахстана", kk: "Көмекшінің Қазақстаннан тыс өңдеуі", en: "Assistant processing outside Kazakhstan" },
  "consent.ai_cross_border.body": { ru: "Если центр использует помощника, работающего за рубежом, текст без имён и контактов будет отправляться туда. Без этого согласия используется только обработка в Казахстане или шаблоны.", kk: "Егер орталық шетелде жұмыс істейтін көмекшіні пайдаланса, есімдер мен байланыстарсыз мәтін сонда жіберіледі. Бұл келісімсіз тек Қазақстандағы өңдеу немесе үлгілер қолданылады.", en: "If your centre uses an assistant that runs abroad, text with names and contact details removed is sent there. Without this consent, only processing in Kazakhstan, or templates, is used." },
  "consent.research_contact.title": { ru: "Сообщать об исследованиях", kk: "Зерттеулер туралы хабарлау", en: "Tell me about research studies" },
  "consent.research_contact.body": { ru: "Мы можем написать вам о конкретном исследовании, одобренном этическим комитетом. Участие — отдельное решение. Мы никогда не продаём данные.", kk: "Этикалық комитет мақұлдаған нақты зерттеу туралы сізге жаза аламыз. Қатысу — жеке шешім. Біз деректерді ешқашан сатпаймыз.", en: "We may write to you about a specific study approved by an ethics committee. Taking part is a separate decision. We never sell data." },
  "consent.required": { ru: "Нужно для работы плана", kk: "Жоспар жұмысы үшін қажет", en: "Needed for the plan to work" },
  "consent.optional": { ru: "По желанию", kk: "Қалау бойынша", en: "Optional" },
  "consent.give": { ru: "Дать согласие", kk: "Келісім беру", en: "Give consent" },
  "consent.withdraw": { ru: "Отозвать", kk: "Қайтарып алу", en: "Withdraw" },
  "consent.given": { ru: "Дано", kk: "Берілді", en: "Given" },
  "consent.not_given": { ru: "Не дано", kk: "Берілмеді", en: "Not given" },
  "consent.not_rep": { ru: "Изменять согласия может только законный представитель ребёнка.", kk: "Келісімдерді тек баланың заңды өкілі өзгерте алады.", en: "Only the child's legal representative can change consents." },
  "consent.version": { ru: "Версия текста {v}", kk: "Мәтін нұсқасы {v}", en: "Wording version {v}" },

  /* ── Family ── */
  "family.week": { ru: "План на эту неделю", kk: "Осы аптаға арналған жоспар", en: "This week's plan" },
  "family.from": { ru: "От {name}", kk: "{name} жіберді", en: "From {name}" },
  "family.no_plan": { ru: "Специалист ещё не отправил план. Он появится здесь после следующего занятия.", kk: "Маман әлі жоспар жібермеді. Ол келесі сабақтан кейін осында пайда болады.", en: "Your specialist hasn't sent a plan yet. It will appear here after the next session." },
  "family.awaiting_consent": { ru: "Чтобы план начал работать, дайте согласие на ведение общего плана с центром.", kk: "Жоспар жұмыс істей бастауы үшін орталықпен ортақ жоспар жүргізуге келісім беріңіз.", en: "To start the plan, give consent to keep a shared plan with the centre." },
  "family.times_week": { ru: "{n} раза в неделю", kk: "Аптасына {n} рет", en: "{n} times a week" },
  "family.done_week": { ru: "На этой неделе: {done} из {target}", kk: "Осы аптада: {target} ішінен {done}", en: "This week: {done} of {target}" },
  "family.minutes": { ru: "≈ {n} мин", kk: "≈ {n} мин", en: "≈ {n} min" },
  "family.why": { ru: "Зачем", kk: "Не үшін", en: "Why" },
  "family.how": { ru: "Как делать", kk: "Қалай жасау керек", en: "How to do it" },
  "family.materials": { ru: "Что понадобится", kk: "Не қажет", en: "You'll need" },
  "family.easier": { ru: "Если трудно", kk: "Қиын болса", en: "If it's hard" },
  "family.specialist_note": { ru: "Для вашего ребёнка", kk: "Балаңыз үшін", en: "For your child" },
  "family.log.title": { ru: "Попробовали? Как прошло:", kk: "Жасап көрдіңіз бе? Қалай өтті:", en: "Tried it? How did it go:" },
  "family.log.note": { ru: "Заметка для специалиста (по желанию)", kk: "Маманға жазба (қалау бойынша)", en: "Note for your specialist (optional)" },
  "family.log.saved": { ru: "Отмечено. Спасибо!", kk: "Белгіленді. Рахмет!", en: "Logged. Thank you!" },
  "how.went_well": { ru: "Хорошо", kk: "Жақсы", en: "Went well" },
  "how.mixed": { ru: "Так себе", kk: "Орташа", en: "Mixed" },
  "how.hard": { ru: "Трудно", kk: "Қиын", en: "Hard" },
  "family.messages": { ru: "Сообщения", kk: "Хабарламалар", en: "Messages" },
  "family.questions": { ru: "Подготовить вопросы", kk: "Сұрақтарды дайындау", en: "Prepare my questions" },
  "family.people": { ru: "Кто видит план", kk: "Жоспарды кім көреді", en: "Who sees the plan" },
  "family.profile": { ru: "Профиль для школы", kk: "Мектепке арналған профиль", en: "Profile for school" },
  "family.choose_child": { ru: "Выберите ребёнка", kk: "Баланы таңдаңыз", en: "Choose a child" },
  "family.legal_rep": { ru: "Законный представитель", kk: "Заңды өкіл", en: "Legal representative" },
  "people.invite": { ru: "Пригласить члена семьи", kk: "Отбасы мүшесін шақыру", en: "Invite a family member" },
  "people.invite.body": { ru: "Передайте код бабушке, няне или другому взрослому, который занимается с ребёнком. Он увидит план и сможет отмечать занятия, но не сможет менять согласия. Код действует 14 дней.", kk: "Кодты әжеге, күтушіге немесе баламен айналысатын басқа ересекке беріңіз. Ол жоспарды көріп, жаттығуларды белгілей алады, бірақ келісімдерді өзгерте алмайды. Код 14 күн жарамды.", en: "Give this code to a grandparent, nanny or another adult who spends time with your child. They'll see the plan and can log activities, but can't change consents. The code is valid for 14 days." },
  "family.history": { ru: "Последние отметки", kk: "Соңғы белгілер", en: "Recent logs" },

  /* ── Messages ── */
  "messages.placeholder": { ru: "Напишите специалисту…", kk: "Маманға жазыңыз…", en: "Write to your specialist…" },
  "messages.placeholder_family": { ru: "Ответ семье…", kk: "Отбасына жауап…", en: "Reply to the family…" },
  "messages.send": { ru: "Отправить", kk: "Жіберу", en: "Send" },
  "messages.empty": { ru: "Сообщений пока нет.", kk: "Әзірге хабарлама жоқ.", en: "No messages yet." },
  "messages.sla": { ru: "Специалист обычно отвечает в рабочие дни в течение суток. Это не служба экстренной помощи.", kk: "Маман әдетте жұмыс күндері бір тәулік ішінде жауап береді. Бұл шұғыл көмек қызметі емес.", en: "Your specialist usually replies within one working day. This is not an emergency service." },

  /* ── Crisis help ── */
  "help.title": { ru: "Похоже, вам сейчас очень тяжело", kk: "Сізге қазір өте ауыр сияқты", en: "It sounds like things are very hard right now" },
  "help.body": { ru: "Вы не одни. Ваше сообщение увидит человек из команды поддержки. Если кому-то угрожает опасность прямо сейчас, позвоните:", kk: "Сіз жалғыз емессіз. Хабарламаңызды қолдау командасының адамы көреді. Егер біреуге дәл қазір қауіп төнсе, қоңырау шалыңыз:", en: "You are not alone. A person from the support team will see your message. If anyone is in danger right now, call:" },
  "helpline_111": { ru: "Единый контакт-центр по вопросам семьи, женщин и защиты прав детей (круглосуточно, бесплатно)", kk: "Отбасы, әйелдер және балалар құқығын қорғау мәселелері жөніндегі бірыңғай байланыс орталығы (тәулік бойы, тегін)", en: "Unified contact centre for family, women and child protection (24/7, free)" },
  "helpline_112": { ru: "Экстренные службы", kk: "Төтенше қызметтер", en: "Emergency services" },
  "helpline_103": { ru: "Скорая медицинская помощь", kk: "Жедел медициналық жәрдем", en: "Ambulance" },

  /* ── Question prep ── */
  "questions.title": { ru: "Подготовить вопросы к приёму", kk: "Қабылдауға сұрақтар дайындау", en: "Prepare questions for an appointment" },
  "questions.lede": { ru: "Опишите своими словами, что вас беспокоит. Помощник превратит это в список вопросов для специалиста или врача. Он не отвечает на вопросы и не ставит диагнозов — ответить может только человек, который знает вашего ребёнка.", kk: "Сізді не мазалайтынын өз сөзіңізбен жазыңыз. Көмекші оны маманға не дәрігерге арналған сұрақтар тізіміне айналдырады. Ол сұрақтарға жауап бермейді және диагноз қоймайды — балаңызды білетін адам ғана жауап бере алады.", en: "Describe in your own words what's on your mind. The assistant turns it into a list of questions for your specialist or doctor. It doesn't answer them and doesn't diagnose — only someone who knows your child can answer." },
  "questions.worry": { ru: "Что вас беспокоит", kk: "Сізді не мазалайды", en: "What's on your mind" },
  "questions.submit": { ru: "Составить вопросы", kk: "Сұрақтар құрастыру", en: "Write my questions" },
  "questions.result": { ru: "Ваши вопросы", kk: "Сіздің сұрақтарыңыз", en: "Your questions" },
  "questions.send": { ru: "Отправить специалисту", kk: "Маманға жіберу", en: "Send to my specialist" },
  "questions.copy": { ru: "Можно скопировать или показать на приёме.", kk: "Көшіріп алуға немесе қабылдауда көрсетуге болады.", en: "Copy them, or show this screen at the appointment." },
  "questions.redirected": { ru: "Этот запрос нельзя обработать. Опишите, пожалуйста, что вы замечаете у ребёнка, своими словами.", kk: "Бұл сұранысты өңдеу мүмкін емес. Балаңыздан не байқағаныңызды өз сөзіңізбен жазыңызшы.", en: "That request can't be processed. Please describe what you notice about your child, in your own words." },

  /* ── AI provenance ── */
  "ai.label": { ru: "Черновик помощника", kk: "Көмекші жобасы", en: "Assistant draft" },
  "ai.template": { ru: "Шаблон", kk: "Үлгі", en: "Template" },
  "ai.reason.ai_off": { ru: "помощник отключён", kk: "көмекші өшірулі", en: "assistant switched off" },
  "ai.reason.no_consent": { ru: "нет согласия семьи на помощника", kk: "отбасының көмекшіге келісімі жоқ", en: "family hasn't consented to the assistant" },
  "ai.reason.blocked_output": { ru: "ответ помощника заблокирован правилами безопасности", kk: "көмекші жауабы қауіпсіздік ережелерімен бұғатталды", en: "assistant output blocked by safety rules" },
  "ai.reason.invalid_output": { ru: "ответ помощника не прошёл проверку", kk: "көмекші жауабы тексеруден өтпеді", en: "assistant output failed validation" },
  "ai.reason.model_error": { ru: "помощник недоступен", kk: "көмекші қолжетімсіз", en: "assistant unavailable" },
  "ai.review_first": { ru: "Проверьте и отредактируйте перед отправкой. Семья ничего не увидит, пока вы не утвердите план.", kk: "Жіберер алдында тексеріп, өңдеңіз. Жоспарды бекітпейінше отбасы ештеңе көрмейді.", en: "Check and edit before sending. The family sees nothing until you approve the plan." },

  /* ── Navigator ── */
  "guide.title": { ru: "Путеводитель для семей", kk: "Отбасыларға арналған бағдар", en: "A guide for families" },
  "guide.lede": { ru: "Что делать на каждом этапе — от первых вопросов до взросления. Это общая информация о системе в Казахстане, а не медицинская или юридическая консультация.", kk: "Әр кезеңде не істеу керек — алғашқы сұрақтардан есеюге дейін. Бұл Қазақстандағы жүйе туралы жалпы ақпарат, медициналық не заңгерлік кеңес емес.", en: "What to do at each stage, from first questions to growing up. This is general information about how things work in Kazakhstan, not medical or legal advice." },
  "guide.ask": { ru: "Спросите путеводитель", kk: "Бағдардан сұраңыз", en: "Ask the guide" },
  "guide.ask.placeholder": { ru: "Например: где получить заключение ПМПК?", kk: "Мысалы: ПМПК қорытындысын қайдан алуға болады?", en: "For example: where do I get a PMPK conclusion?" },
  "guide.ask.submit": { ru: "Найти ответ", kk: "Жауап табу", en: "Find an answer" },
  "guide.ask.note": { ru: "Ответ составляется только из текста путеводителя, со ссылкой на раздел.", kk: "Жауап тек бағдар мәтінінен, бөлімге сілтемемен құрастырылады.", en: "Answers come only from the guide's text, with a link to the section used." },
  "guide.answer.none": { ru: "В путеводителе нет ответа на этот вопрос. Задайте его специалисту центра — инструмент «Подготовить вопросы» поможет сформулировать.", kk: "Бағдарда бұл сұраққа жауап жоқ. Оны орталық маманына қойыңыз — «Сұрақтарды дайындау» құралы тұжырымдауға көмектеседі.", en: "The guide doesn't answer this. Ask your centre's specialist — the “Prepare my questions” tool can help you phrase it." },
  "guide.answer.redirect": { ru: "Путеводитель не отвечает на вопросы о диагнозе и лечении — на них может ответить только специалист, который видел вашего ребёнка. Мы поможем подготовить вопросы к приёму.", kk: "Бағдар диагноз бен ем туралы сұрақтарға жауап бермейді — оларға тек балаңызды көрген маман жауап бере алады. Қабылдауға сұрақтар дайындауға көмектесеміз.", en: "The guide doesn't answer questions about diagnosis or treatment — only a specialist who has met your child can. We can help you prepare questions for the appointment." },
  "guide.answer.sources": { ru: "Из разделов:", kk: "Бөлімдерден:", en: "From:" },
  "guide.steps": { ru: "Что можно сделать", kk: "Не істеуге болады", en: "What you can do" },
  "guide.good_to_know": { ru: "Важно знать", kk: "Білген жөн", en: "Good to know" },
  "guide.sources": { ru: "Источники", kk: "Дереккөздер", en: "Sources" },
  "guide.stage": { ru: "Этап {n}", kk: "{n}-кезең", en: "Stage {n}" },
  "guide.next": { ru: "Следующий этап", kk: "Келесі кезең", en: "Next stage" },
  "guide.signin_for_questions": { ru: "Войдите, чтобы подготовить вопросы", kk: "Сұрақтар дайындау үшін кіріңіз", en: "Sign in to prepare questions" },

  /* ── Directory ── */
  "dir.title": { ru: "Проверенные центры и организации", kk: "Тексерілген орталықтар мен ұйымдар", en: "Verified centres and organisations" },
  "dir.lede": { ru: "В каталог попадают только организации, прошедшие проверку. На каждой карточке указано, что именно проверено и когда. Мы не берём плату за размещение и не включаем услуги, обещающие излечение.", kk: "Каталогқа тек тексеруден өткен ұйымдар енеді. Әр карточкада нақты не және қашан тексерілгені көрсетілген. Біз орналастыру үшін ақы алмаймыз және емдеп жазамыз деген қызметтерді қоспаймыз.", en: "Only organisations that passed verification are listed. Each card says exactly what was checked and when. We take no payment for listings and do not include services that promise a cure." },
  "dir.checked": { ru: "Что проверено", kk: "Не тексерілді", en: "What was checked" },
  "dir.verified_on": { ru: "Проверено {date}, следующая проверка до {next}", kk: "{date} тексерілді, келесі тексеру {next} дейін", en: "Checked {date}, next check by {next}" },
  "dir.city": { ru: "Город", kk: "Қала", en: "City" },
  "dir.all_cities": { ru: "Все города", kk: "Барлық қалалар", en: "All cities" },
  "dir.filter": { ru: "Показать", kk: "Көрсету", en: "Show" },
  "dir.empty": { ru: "В этом городе пока нет проверенных организаций.", kk: "Бұл қалада әзірге тексерілген ұйым жоқ.", en: "No verified organisations in this city yet." },
  "dir.report": { ru: "Сообщить о проблеме", kk: "Мәселе туралы хабарлау", en: "Report a problem" },
  "dir.languages": { ru: "Языки", kk: "Тілдер", en: "Languages" },

  /* ── Data promise ── */
  "data.title": { ru: "Наше обещание о данных", kk: "Деректер туралы уәдеміз", en: "Our data promise" },

  /* ── Workspace ── */
  "ws.title": { ru: "Мои дети", kk: "Балаларым", en: "Your caseload" },
  "ws.add": { ru: "Добавить ребёнка", kk: "Бала қосу", en: "Add a child" },
  "ws.col.child": { ru: "Ребёнок", kk: "Бала", en: "Child" },
  "ws.col.practice": { ru: "Дома за 7 дней", kk: "Үйде 7 күнде", en: "Home, last 7 days" },
  "ws.col.last": { ru: "Последняя отметка", kk: "Соңғы белгі", en: "Last log" },
  "ws.col.messages": { ru: "Ждут ответа", kk: "Жауап күтуде", en: "Awaiting reply" },
  "ws.col.status": { ru: "Статус", kk: "Мәртебе", en: "Status" },
  "ws.awaiting": { ru: "Ждём согласия семьи", kk: "Отбасы келісімін күтудеміз", en: "Waiting for family consent" },
  "ws.invite_code": { ru: "Код для семьи: {code}", kk: "Отбасыға арналған код: {code}", en: "Family code: {code}" },
  "ws.never": { ru: "ещё не было", kk: "әлі болмады", en: "none yet" },
  "ws.days_ago": { ru: "{n} дн. назад", kk: "{n} күн бұрын", en: "{n} days ago" },
  "ws.today": { ru: "сегодня", kk: "бүгін", en: "today" },
  "ws.pending_verification": { ru: "Ваша запись в государственном реестре психологов проверяется. До подтверждения нельзя вести детей — это требование Закона о психологической деятельности.", kk: "Психологтардың мемлекеттік тізіліміндегі жазбаңыз тексерілуде. Расталғанға дейін балаларды жүргізуге болмайды — бұл Психологиялық қызмет туралы заңның талабы.", en: "Your entry in the state register of psychologists is being checked. You can't take on children until it's confirmed — a requirement of the Law on Psychological Activity." },
  "ws.empty": { ru: "У вас пока нет детей. Добавьте ребёнка и передайте семье код.", kk: "Әзірге балаларыңыз жоқ. Бала қосып, отбасына код беріңіз.", en: "No children yet. Add a child and give the family their code." },

  "new.title": { ru: "Добавить ребёнка", kk: "Бала қосу", en: "Add a child" },
  "new.lede": { ru: "Храним минимум: имя или домашнее имя, год рождения и язык. Без ИИН, точной даты рождения, адреса и диагноза.", kk: "Ең азын сақтаймыз: есімі не үйдегі аты, туған жылы және тілі. ЖСН, нақты туған күні, мекенжайы мен диагнозы жоқ.", en: "We store the minimum: a first name or nickname, birth year and language. No IIN, full date of birth, address or diagnosis." },
  "new.name": { ru: "Имя, как его называет семья", kk: "Отбасы атайтын есімі", en: "Name the family uses" },
  "new.year": { ru: "Год рождения", kk: "Туған жылы", en: "Birth year" },
  "new.language": { ru: "Язык дома", kk: "Үйдегі тілі", en: "Home language" },
  "new.strengths": { ru: "Что ребёнок любит, что ему даётся легко и трудно", kk: "Бала нені жақсы көреді, не оңай, не қиын", en: "What the child enjoys, finds easy and finds hard" },
  "new.submit": { ru: "Создать и получить код для семьи", kk: "Жасау және отбасыға код алу", en: "Create and get a family code" },
  "new.done.title": { ru: "Код для семьи", kk: "Отбасыға арналған код", en: "Code for the family" },
  "new.done.body": { ru: "Передайте код законному представителю ребёнка. Он откроет раздел «Подключиться», введёт код и даст согласие. До этого вы не увидите записей семьи. Код действует 14 дней.", kk: "Кодты баланың заңды өкіліне беріңіз. Ол «Қосылу» бөлімін ашып, кодты енгізіп, келісім береді. Оған дейін отбасы жазбаларын көрмейсіз. Код 14 күн жарамды.", en: "Give this code to the child's legal representative. They open “Join”, enter the code and give consent. Until then you won't see anything from the family. The code is valid for 14 days." },

  "child.goals": { ru: "Цели", kk: "Мақсаттар", en: "Goals" },
  "child.add_goal": { ru: "Добавить цель", kk: "Мақсат қосу", en: "Add a goal" },
  "child.goal_title": { ru: "Цель простыми словами", kk: "Мақсат қарапайым сөзбен", en: "Goal in plain words" },
  "child.goal_success": { ru: "Как поймём, что получается", kk: "Шығып жатқанын қалай білеміз", en: "How we'll know it's working" },
  "child.domain": { ru: "Область", kk: "Сала", en: "Area" },
  "child.session": { ru: "После занятия", kk: "Сабақтан кейін", en: "After the session" },
  "child.session_note": { ru: "Заметка о занятии", kk: "Сабақ туралы жазба", en: "Session note" },
  "child.session_note.hint": { ru: "Что получилось, что было трудно, что стоит повторить дома.", kk: "Не шықты, не қиын болды, үйде нені қайталаған жөн.", en: "What went well, what was hard, what to repeat at home." },
  "child.draft_plan": { ru: "Сохранить и составить черновик плана", kk: "Сақтау және жоспар жобасын құру", en: "Save and draft a home plan" },
  "child.plan_draft": { ru: "Черновик домашнего плана", kk: "Үй жоспарының жобасы", en: "Draft home plan" },
  "child.plan_current": { ru: "Текущий план у семьи", kk: "Отбасындағы ағымдағы жоспар", en: "Plan the family has now" },
  "child.plan.note": { ru: "Сообщение семье", kk: "Отбасыға хабарлама", en: "Message to the family" },
  "child.plan.activity": { ru: "Занятие", kk: "Жаттығу", en: "Activity" },
  "child.plan.adaptation": { ru: "Как адаптировать для этого ребёнка", kk: "Осы балаға қалай бейімдеу керек", en: "How to adapt it for this child" },
  "child.plan.times": { ru: "Раз в неделю", kk: "Аптасына рет", en: "Times a week" },
  "child.plan.goal": { ru: "Цель", kk: "Мақсат", en: "Goal" },
  "child.plan.no_goal": { ru: "без привязки", kk: "байланыссыз", en: "not linked" },
  "child.plan.remove": { ru: "Убрать", kk: "Алып тастау", en: "Remove" },
  "child.plan.add": { ru: "Добавить занятие", kk: "Жаттығу қосу", en: "Add an activity" },
  "child.plan.save": { ru: "Сохранить черновик", kk: "Жобаны сақтау", en: "Save draft" },
  "child.plan.approve": { ru: "Утвердить и отправить семье", kk: "Бекіту және отбасыға жіберу", en: "Approve and send to family" },
  "child.plan.discard": { ru: "Удалить черновик", kk: "Жобаны жою", en: "Discard draft" },
  "child.plan.sent": { ru: "Отправлен {date}", kk: "{date} жіберілді", en: "Sent {date}" },
  "child.summary": { ru: "Перед занятием", kk: "Сабақ алдында", en: "Before the session" },
  "child.summary.make": { ru: "Подготовить сводку домашней практики", kk: "Үйдегі жаттығу шолуын дайындау", en: "Prepare a home-practice summary" },
  "child.summary.facts": { ru: "Факты (посчитаны программой из отметок семьи)", kk: "Деректер (бағдарлама отбасы белгілерінен есептеді)", en: "Facts (counted from the family's logs, not by the assistant)" },
  "child.summary.family_words": { ru: "Слова семьи", kk: "Отбасының сөздері", en: "In the family's words" },
  "child.summary.none": { ru: "Сводки ещё нет.", kk: "Әзірге шолу жоқ.", en: "No summary yet." },
  "child.about": { ru: "О ребёнке", kk: "Бала туралы", en: "About" },
  "child.age": { ru: "{n} лет", kk: "{n} жаста", en: "{n} years old" },
  "child.consents": { ru: "Согласия семьи", kk: "Отбасы келісімдері", en: "Family consents" },
  "child.report": { ru: "Сообщить о проблеме безопасности", kk: "Қауіпсіздік мәселесі туралы хабарлау", en: "Report a safety concern" },
  "child.report.placeholder": { ru: "Кратко, без лишних личных данных", kk: "Қысқаша, артық жеке деректерсіз", en: "Briefly, without unnecessary personal details" },
  "child.report.kind": { ru: "Тип", kk: "Түрі", en: "Type" },
  "child.report.sent": { ru: "Передано команде безопасности.", kk: "Қауіпсіздік командасына жіберілді.", en: "Sent to the safety team." },

  "new.error": { ru: "Проверьте имя (не короче двух букв) и год рождения.", kk: "Есімді (кемінде екі әріп) және туған жылын тексеріңіз.", en: "Check the name (at least two letters) and the birth year." },
  "child.no_goals": { ru: "Сначала добавьте хотя бы одну цель — тогда черновик плана будет точнее.", kk: "Алдымен кемінде бір мақсат қосыңыз — сонда жоспар жобасы дәлірек болады.", en: "Add at least one goal first — the draft plan will be more relevant." },
  "child.escalated": { ru: "В тексте есть признаки риска причинения вреда. Команда безопасности уведомлена, черновик не создан. Действуйте по протоколу безопасности вашего центра.", kk: "Мәтінде зиян келтіру қаупінің белгілері бар. Қауіпсіздік командасы хабардар етілді, жоба жасалмады. Орталығыңыздың қауіпсіздік хаттамасы бойынша әрекет етіңіз.", en: "The text contains signs of a risk of harm. The safety team has been notified and no draft was created. Follow your centre's safeguarding procedure." },
  "child.plan.sent_ok": { ru: "План отправлен семье.", kk: "Жоспар отбасыға жіберілді.", en: "Plan sent to the family." },
  "child.plan.empty": { ru: "В плане нет ни одного занятия.", kk: "Жоспарда бірде-бір жаттығу жоқ.", en: "The plan has no activities." },
  "child.plan.unreviewed": { ru: "В плане есть занятия, ещё не проверенные клиническим рецензентом. Их нельзя отправлять семьям.", kk: "Жоспарда клиникалық рецензент әлі тексермеген жаттығулар бар. Оларды отбасыларға жіберуге болмайды.", en: "The plan contains activities not yet signed off by a clinical reviewer. They can't be sent to families." },
  "goal.active": { ru: "В работе", kk: "Жұмыста", en: "Active" },
  "goal.achieved": { ru: "Достигнута", kk: "Орындалды", en: "Achieved" },
  "goal.paused": { ru: "На паузе", kk: "Кідіртілді", en: "Paused" },
  "table.activity": { ru: "Занятие", kk: "Жаттығу", en: "Activity" },
  "table.done": { ru: "Отмечено", kk: "Белгіленді", en: "Logged" },
  "table.target": { ru: "План/нед.", kk: "Жоспар/апта", en: "Plan/wk" },

  /* ── Centre ── */
  "centre.title": { ru: "Показатели центра", kk: "Орталық көрсеткіштері", en: "Centre dashboard" },
  "centre.privacy": { ru: "Здесь только обобщённые числа. Руководитель не видит записи, сообщения и отметки конкретных детей.", kk: "Мұнда тек жалпыланған сандар. Басшы нақты балалардың жазбаларын, хабарламалары мен белгілерін көрмейді.", en: "Aggregate numbers only. Directors never see an individual child's notes, messages or logs." },
  "centre.seats": { ru: "Места", kk: "Орындар", en: "Seats" },
  "centre.seats.body": { ru: "{active} активных из {contracted} по договору", kk: "Келісімшарт бойынша {contracted} ішінен {active} белсенді", en: "{active} active of {contracted} contracted" },
  "centre.invoice": { ru: "Счёт за месяц (оценка)", kk: "Айлық шот (бағалау)", en: "This month's invoice (estimate)" },
  "centre.invoice.body": { ru: "{n} активных детей × {price} ₸", kk: "{n} белсенді бала × {price} ₸", en: "{n} active children × {price} ₸" },
  "centre.metric": { ru: "Показатель", kk: "Көрсеткіш", en: "Measure" },
  "centre.value": { ru: "Сейчас", kk: "Қазір", en: "Now" },
  "centre.target": { ru: "Цель", kk: "Мақсат", en: "Target" },
  "centre.how": { ru: "Как считается", kk: "Қалай есептеледі", en: "How it's counted" },
  "m.activation": { ru: "Активация", kk: "Белсендіру", en: "Activation" },
  "m.activation.how": { ru: "Доля семей, отметивших первое занятие в течение 7 дней после подключения (среди подключившихся ≥7 дней назад).", kk: "Қосылғаннан кейін 7 күн ішінде алғашқы жаттығуды белгілеген отбасылар үлесі (≥7 күн бұрын қосылғандар арасында).", en: "Families who logged a first activity within 7 days of joining (among those who joined ≥7 days ago)." },
  "m.ttfv": { ru: "Время до первой пользы", kk: "Алғашқы пайдаға дейінгі уақыт", en: "Time to first value" },
  "m.ttfv.how": { ru: "Медиана часов от подключения до первой отметки.", kk: "Қосылудан алғашқы белгіге дейінгі сағаттар медианасы.", en: "Median hours from joining to the first logged activity." },
  "m.weekly": { ru: "Недельная вовлечённость", kk: "Апталық белсенділік", en: "Weekly engagement" },
  "m.weekly.how": { ru: "Доля активных семей с хотя бы одной отметкой за последние 7 дней.", kk: "Соңғы 7 күнде кемінде бір белгісі бар белсенді отбасылар үлесі.", en: "Active families with at least one log in the last 7 days." },
  "m.completions": { ru: "Занятий в неделю", kk: "Аптасына жаттығу", en: "Activities per week" },
  "m.completions.how": { ru: "Медиана отметок за 7 дней среди вовлечённых семей.", kk: "Белсенді отбасылар арасындағы 7 күндегі белгілер медианасы.", en: "Median logs in the last 7 days among engaged families." },
  "m.r4": { ru: "Удержание, 4 недели", kk: "Сақталу, 4 апта", en: "4-week retention" },
  "m.r4.how": { ru: "Доля семей, активных на 4-й неделе после подключения.", kk: "Қосылғаннан кейін 4-аптада белсенді отбасылар үлесі.", en: "Families active in their 4th week after joining." },
  "m.r12": { ru: "Удержание, 12 недель", kk: "Сақталу, 12 апта", en: "12-week retention" },
  "m.r12.how": { ru: "Доля семей, активных на 12-й неделе после подключения.", kk: "Қосылғаннан кейін 12-аптада белсенді отбасылар үлесі.", en: "Families active in their 12th week after joining." },
  "m.response": { ru: "Время ответа специалиста", kk: "Маманның жауап беру уақыты", en: "Specialist response time" },
  "m.response.how": { ru: "Медиана часов от сообщения семьи до ответа специалиста.", kk: "Отбасы хабарламасынан маман жауабына дейінгі сағаттар медианасы.", en: "Median hours from a family message to the specialist's reply." },
  "m.waiting": { ru: "Сообщений без ответа >24 ч", kk: ">24 сағ жауапсыз хабарламалар", en: "Messages unanswered >24h" },
  "m.na": { ru: "мало данных", kk: "дерек аз", en: "not enough data" },
  "unit.hours": { ru: "{n} ч", kk: "{n} сағ", en: "{n} h" },
  "centre.engagement": { ru: "Как семьи пользуются планом", kk: "Отбасылар жоспарды қалай пайдаланады", en: "How families use the plan" },
  "centre.team": { ru: "Команда", kk: "Команда", en: "Team" },
  "centre.team.name": { ru: "Специалист", kk: "Маман", en: "Specialist" },
  "centre.team.profession": { ru: "Профессия", kk: "Мамандығы", en: "Profession" },
  "centre.team.caseload": { ru: "Детей", kk: "Балалар", en: "Children" },
  "centre.team.verification": { ru: "Проверка", kk: "Тексеру", en: "Verification" },
  "centre.invite": { ru: "Пригласить специалиста", kk: "Маманды шақыру", en: "Invite a specialist" },
  "centre.invite.email": { ru: "E-mail", kk: "E-mail", en: "E-mail" },
  "centre.invite.name": { ru: "Имя и фамилия", kk: "Аты-жөні", en: "Full name" },
  "centre.invite.profession": { ru: "Профессия", kk: "Мамандығы", en: "Profession" },
  "centre.invite.register": { ru: "Номер в реестре психологов (для психологов)", kk: "Психологтар тізіліміндегі нөмірі (психологтар үшін)", en: "Psychologist register number (psychologists only)" },
  "centre.invite.submit": { ru: "Пригласить", kk: "Шақыру", en: "Invite" },
  "centre.ai": { ru: "Помощник: как специалисты используют черновики", kk: "Көмекші: мамандар жобаларды қалай пайдаланады", en: "Assistant: how specialists use the drafts" },
  "centre.ai.body": { ru: "Черновики планов за 30 дней — всего: {total}. Отправлено без изменений: {accepted}. Отредактировано: {edited}. Удалено: {discarded}. Много удалённых черновиков — сигнал, что помощник плохо подбирает занятия.", kk: "30 күндегі жоспар жобалары — барлығы: {total}. Өзгеріссіз жіберілді: {accepted}. Өңделді: {edited}. Жойылды: {discarded}. Жойылған жобалар көп болса, көмекші жаттығуларды нашар таңдап жатыр деген белгі.", en: "Plan drafts in the last 30 days — total: {total}. Sent unchanged: {accepted}. Edited: {edited}. Discarded: {discarded}. A high discard rate means the assistant is choosing activities badly." },

  /* ── Admin ── */
  "admin.title": { ru: "Платформа", kk: "Платформа", en: "Platform" },
  "admin.privacy": { ru: "Команда платформы не имеет доступа к записям детей. Журнал помощника хранит только текст после удаления имён и контактов.", kk: "Платформа командасының балалар жазбаларына қолжетімділігі жоқ. Көмекші журналы есімдер мен байланыстар жойылған мәтінді ғана сақтайды.", en: "The platform team has no access to children's records. The assistant log keeps only text with names and contact details removed." },
  "admin.tab.overview": { ru: "Обзор", kk: "Шолу", en: "Overview" },
  "admin.tab.verification": { ru: "Проверка", kk: "Тексеру", en: "Verification" },
  "admin.tab.safety": { ru: "Безопасность", kk: "Қауіпсіздік", en: "Safety" },
  "admin.tab.ai": { ru: "Журнал помощника", kk: "Көмекші журналы", en: "Assistant log" },
  "admin.tab.content": { ru: "Контент", kk: "Мазмұн", en: "Content" },
  "admin.verify": { ru: "Подтвердить", kk: "Растау", en: "Verify" },
  "admin.reject": { ru: "Отклонить", kk: "Қабылдамау", en: "Reject" },
  "admin.scope": { ru: "Что проверено (будет показано публично)", kk: "Не тексерілді (жария көрсетіледі)", en: "What was checked (shown publicly)" },
  "admin.evidence": { ru: "Чем подтверждено", kk: "Немен расталды", en: "Evidence" },
  "admin.list_publicly": { ru: "Показать в каталоге", kk: "Каталогта көрсету", en: "List in the directory" },
  "admin.triage": { ru: "Взять в работу", kk: "Жұмысқа алу", en: "Triage" },
  "admin.resolve": { ru: "Закрыть", kk: "Жабу", en: "Resolve" },
  "admin.resolution": { ru: "Что сделано", kk: "Не істелді", en: "What was done" },
  "admin.none": { ru: "Нет записей.", kk: "Жазбалар жоқ.", en: "Nothing here." },
  "admin.content.due": { ru: "Нужна проверка", kk: "Тексеру қажет", en: "Needs review" },

  /* ── Settings ── */
  "settings.title": { ru: "Настройки", kk: "Баптаулар", en: "Settings" },
  "settings.language": { ru: "Язык интерфейса", kk: "Интерфейс тілі", en: "Interface language" },
  "settings.identity": { ru: "Как говорить об аутизме в интерфейсе", kk: "Интерфейсте аутизм туралы қалай айту керек", en: "How the interface refers to autism" },
  "settings.identity.person_first": { ru: "«ребёнок с аутизмом»", kk: "«аутизмі бар бала»", en: "“child with autism”" },
  "settings.identity.identity_first": { ru: "«аутичный ребёнок»", kk: "«аутист бала»", en: "“autistic child”" },
  "settings.save": { ru: "Сохранить", kk: "Сақтау", en: "Save" },
  "settings.saved": { ru: "Сохранено.", kk: "Сақталды.", en: "Saved." },

  /* ── Common ── */
  "common.save": { ru: "Сохранить", kk: "Сақтау", en: "Save" },
  "common.back": { ru: "Назад", kk: "Артқа", en: "Back" },
  "common.open": { ru: "Открыть", kk: "Ашу", en: "Open" },
  "common.yes": { ru: "Да", kk: "Иә", en: "Yes" },
  "common.no": { ru: "Нет", kk: "Жоқ", en: "No" },
  "common.example": { ru: "пример", kk: "мысал", en: "example" },
  "common.demo_org": { ru: "Демо-организация", kk: "Демо ұйым", en: "Demo organisation" },
  "not_found": { ru: "Страница не найдена или у вас нет к ней доступа.", kk: "Бет табылмады немесе сізде оған қолжетімділік жоқ.", en: "This page doesn't exist, or you don't have access to it." },

  /* ── Status / enums ── */
  "status.active": { ru: "Активен", kk: "Белсенді", en: "Active" },
  "status.awaiting_consent": { ru: "Ждём согласия", kk: "Келісім күтілуде", en: "Awaiting consent" },
  "status.paused": { ru: "Приостановлен", kk: "Тоқтатылған", en: "Paused" },
  "status.closed": { ru: "Закрыт", kk: "Жабық", en: "Closed" },
  "ver.pending": { ru: "Проверяется", kk: "Тексерілуде", en: "Pending" },
  "ver.verified": { ru: "Проверено", kk: "Тексерілді", en: "Verified" },
  "ver.rejected": { ru: "Отклонено", kk: "Қабылданбады", en: "Rejected" },
  "ver.expired": { ru: "Истёк срок", kk: "Мерзімі өтті", en: "Expired" },
  "domain.communication": { ru: "Общение", kk: "Қарым-қатынас", en: "Communication" },
  "domain.joint_attention": { ru: "Совместное внимание", kk: "Ортақ назар", en: "Shared attention" },
  "domain.play": { ru: "Игра", kk: "Ойын", en: "Play" },
  "domain.daily_living": { ru: "Повседневные навыки", kk: "Күнделікті дағдылар", en: "Everyday skills" },
  "domain.regulation": { ru: "Спокойствие и переходы", kk: "Тыныштық пен ауысулар", en: "Calm and transitions" },
  "domain.motor": { ru: "Моторика", kk: "Моторика", en: "Movement" },
  "domain.learning": { ru: "Обучение", kk: "Оқу", en: "Learning" },
  "prof.psychologist": { ru: "Психолог", kk: "Психолог", en: "Psychologist" },
  "prof.defectologist": { ru: "Дефектолог", kk: "Дефектолог", en: "Defectologist" },
  "prof.speech_therapist": { ru: "Логопед", kk: "Логопед", en: "Speech therapist" },
  "prof.aba_specialist": { ru: "Специалист по анализу поведения", kk: "Мінез-құлықты талдау маманы", en: "Behaviour analyst" },
  "prof.occupational_therapist": { ru: "Эрготерапевт", kk: "Эрготерапевт", en: "Occupational therapist" },
  "prof.other": { ru: "Другой специалист", kk: "Басқа маман", en: "Other specialist" },
  "kind.private_centre": { ru: "Частный центр", kk: "Жеке орталық", en: "Private centre" },
  "kind.foundation_centre": { ru: "Центр фонда", kk: "Қор орталығы", en: "Foundation centre" },
  "kind.state_facility": { ru: "Государственная организация", kk: "Мемлекеттік ұйым", en: "State organisation" },
  "kind.ngo": { ru: "Общественная организация", kk: "Қоғамдық ұйым", en: "NGO" },
  "svc.speech_therapy": { ru: "Логопед", kk: "Логопед", en: "Speech therapy" },
  "svc.defectology": { ru: "Дефектолог", kk: "Дефектолог", en: "Special education" },
  "svc.behavioural": { ru: "Поведенческая поддержка", kk: "Мінез-құлықты қолдау", en: "Behavioural support" },
  "svc.psychology": { ru: "Психолог", kk: "Психолог", en: "Psychology" },
  "svc.parent_training": { ru: "Обучение родителей", kk: "Ата-аналарды оқыту", en: "Parent training" },
  "svc.rights_advice": { ru: "Консультации по правам", kk: "Құқықтар бойынша кеңес", en: "Rights advice" },
  "svc.sensory": { ru: "Сенсорные занятия", kk: "Сенсорлық сабақтар", en: "Sensory activities" },
  "lang.ru": { ru: "Русский", kk: "Орысша", en: "Russian" },
  "lang.kk": { ru: "Казахский", kk: "Қазақша", en: "Kazakh" },
  "lang.en": { ru: "Английский", kk: "Ағылшынша", en: "English" },
  "incident.risk_of_harm": { ru: "Риск причинения вреда", kk: "Зиян келтіру қаупі", en: "Risk of harm" },
  "incident.unproven_treatment": { ru: "Недоказанный метод", kk: "Дәлелденбеген әдіс", en: "Unproven treatment" },
  "incident.credential_complaint": { ru: "Квалификация", kk: "Біліктілік", en: "Credentials" },
  "incident.data_incident": { ru: "Данные", kk: "Деректер", en: "Data" },
  "incident.ai_output_blocked": { ru: "Заблокирован ответ помощника", kk: "Көмекші жауабы бұғатталды", en: "Assistant output blocked" },
  "incident.other": { ru: "Другое", kk: "Басқа", en: "Other" },
  "istatus.open": { ru: "Открыт", kk: "Ашық", en: "Open" },
  "istatus.triaged": { ru: "В работе", kk: "Жұмыста", en: "Triaged" },
  "istatus.resolved": { ru: "Закрыт", kk: "Жабық", en: "Resolved" },
} satisfies Record<string, Entry>;

const ALL = { ...D, ...(FEATURE_STRINGS satisfies Record<string, Entry>) };

export type MessageKey = keyof typeof ALL;

export function t(locale: Locale, key: MessageKey, vars?: Record<string, string | number>): string {
  const entry = ALL[key] as Entry | undefined;
  let s: string = entry?.[locale] ?? entry?.ru ?? key;
  if (vars) for (const [k, v] of Object.entries(vars)) s = s.replaceAll(`{${k}}`, String(v));
  return s;
}

/** Bind a locale once per page: `const tr = translator(locale); tr("nav.guide")`. */
export function translator(locale: Locale) {
  return (key: MessageKey, vars?: Record<string, string | number>) => t(locale, key, vars);
}

export const INTL_LOCALE: Record<Locale, string> = { ru: "ru-KZ", kk: "kk-KZ", en: "en-GB" };

export function fmtDate(locale: Locale, d: Date | null | undefined, opts: Intl.DateTimeFormatOptions = { day: "numeric", month: "short", year: "numeric" }): string {
  if (!d) return "—";
  return new Intl.DateTimeFormat(INTL_LOCALE[locale], { timeZone: "Asia/Almaty", ...opts }).format(d);
}

export function fmtNumber(locale: Locale, n: number, opts?: Intl.NumberFormatOptions): string {
  return new Intl.NumberFormat(INTL_LOCALE[locale], opts).format(n);
}

export function fmtPercent(locale: Locale, v: number | null): string {
  return v === null ? "—" : fmtNumber(locale, v, { style: "percent", maximumFractionDigits: 0 });
}
