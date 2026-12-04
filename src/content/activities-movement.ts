/**
 * Movement and sensory activities, organised by the Pyramid of Learning
 * (src/content/pyramid.ts) and written in the spirit of adapted physical
 * education. Same rules as activities.ts: original text, draft until a
 * named clinician (ideally an occupational therapist or adapted-PE
 * specialist) signs off, Kazakh needs native review.
 *
 * Safety rules for every movement activity:
 *  - the child can always say no or stop; distress means stop at once;
 *  - an adult stays within arm's reach;
 *  - nothing is spun, swung or squeezed hard to "get a reaction".
 */
import type { Activity, ReviewRecord } from "./activities";

const DRAFT: ReviewRecord = { status: "draft" };

export const MOVEMENT_ACTIVITIES: Activity[] = [
  {
    slug: "heavy-work-helper",
    domain: "regulation",
    level: "sensory",
    minutes: 5,
    tags: ["heavy work", "тяжёлая работа", "проприоцеп", "carry", "носить", "толкать", "push", "calm", "успокоиться", "тынышта", "көтеру", "ауыр жұмыс"],
    title: { en: "Heavy-work helper", ru: "Помощник с «тяжёлой работой»", kk: "«Ауыр жұмыстағы» көмекші" },
    why: {
      en: "Carrying and pushing give the muscles and joints strong, clear signals, which many children find calming and organising.",
      ru: "Когда ребёнок носит и толкает, мышцы и суставы получают сильные, понятные сигналы — многих детей это успокаивает и собирает.",
      kk: "Бала көтеріп, итергенде бұлшықеттер мен буындар күшті, түсінікті сигнал алады — көп баланы бұл тыныштандырып, жинақтайды.",
    },
    steps: {
      en: [
        "Choose a real job with some weight: carrying the laundry basket, pushing a box of books, carrying shopping bags.",
        "Make it the child's job and say thank you: “You're my strong helper.”",
        "Keep the weight comfortable — the child should be able to move it without straining.",
        "Try it before an activity that needs calm and focus, and notice whether it helps.",
      ],
      ru: [
        "Выберите настоящее дело с небольшим весом: отнести корзину с бельём, подвинуть коробку с книгами, донести пакет с покупками.",
        "Сделайте это заданием ребёнка и поблагодарите: «Ты мой сильный помощник».",
        "Вес должен быть посильным — ребёнок двигает его без перенапряжения.",
        "Попробуйте перед занятием, где нужны спокойствие и внимание, и заметьте, помогает ли.",
      ],
      kk: [
        "Аздап салмағы бар нақты іс таңдаңыз: кір себетін апару, кітап салынған қорапты жылжыту, сатып алған заттарды көтеру.",
        "Мұны баланың тапсырмасы етіп, алғыс айтыңыз: «Сен менің күшті көмекшімсің».",
        "Салмақ шамасы келетіндей болсын — бала оны қатты күшенбей жылжытады.",
        "Тыныштық пен назар қажет іс алдында жасап көріп, көмектесетінін байқаңыз.",
      ],
    },
    materials: { en: "Laundry basket, a box of books, shopping bags", ru: "Корзина для белья, коробка с книгами, пакеты", kk: "Кір себеті, кітап салынған қорап, пакеттер" },
    easier: { en: "Carry it together, one handle each.", ru: "Несите вместе, каждый за свою ручку.", kk: "Бірге, әрқайсыңыз бір тұтқасынан ұстап апарыңыз." },
    review: DRAFT,
  },
  {
    slug: "texture-treasure-box",
    domain: "play",
    level: "sensory",
    minutes: 5,
    tags: ["texture", "текстур", "тактил", "touch", "осязан", "рис", "rice", "крупа", "sensory box", "сенсорная коробка", "сипап", "жанасу"],
    title: { en: "Texture treasure box", ru: "Коробка с сокровищами", kk: "Қазынасы бар қорап" },
    why: {
      en: "Exploring textures at their own pace helps a child get used to different kinds of touch, with the fun of finding something.",
      ru: "Исследуя текстуры в своём темпе, ребёнок привыкает к разным прикосновениям — и радуется находкам.",
      kk: "Текстураларды өз қарқынымен зерттей отырып, бала түрлі жанасуға үйренеді — әрі олжа тауып қуанады.",
    },
    steps: {
      en: [
        "Fill a box or bowl with dry rice, buckwheat or beans and hide two or three small toys in it.",
        "Show how you dig and find one. Then let your child try.",
        "If your child doesn't want to touch it, offer a spoon or a scoop — that is a fine way to take part.",
        "Stop while it is still fun. Pour back together.",
      ],
      ru: [
        "Насыпьте в коробку или миску сухой рис, гречку или фасоль и спрячьте внутри две-три маленькие игрушки.",
        "Покажите, как вы копаете и находите одну. Потом пусть попробует ребёнок.",
        "Если ребёнок не хочет трогать крупу руками, дайте ложку или совок — это тоже участие.",
        "Заканчивайте, пока интересно. Ссыпьте всё обратно вместе.",
      ],
      kk: [
        "Қорапқа не тостағанға құрғақ күріш, қарақұмық не бұршақ салып, ішіне екі-үш кішкентай ойыншық тығыңыз.",
        "Қалай қазып, біреуін тапқаныңызды көрсетіңіз. Содан кейін бала байқап көрсін.",
        "Бала жармаға қолымен тигісі келмесе, қасық не күрекше беріңіз — бұл да қатысу.",
        "Қызық болып тұрғанда аяқтаңыз. Бәрін бірге қайта салыңыз.",
      ],
    },
    materials: { en: "A box, dry grains, small toys (too big to swallow)", ru: "Коробка, крупа, небольшие игрушки (такие, чтобы нельзя было проглотить)", kk: "Қорап, жарма, кішкентай ойыншықтар (жұтып қоюға болмайтындай)" },
    easier: { en: "Start with one toy on top of the grains, half visible.", ru: "Начните с одной игрушки, лежащей сверху и наполовину видной.", kk: "Жарманың үстінде жартылай көрініп жатқан бір ойыншықтан бастаңыз." },
    review: DRAFT,
  },
  {
    slug: "gentle-swinging",
    domain: "regulation",
    level: "sensory",
    minutes: 5,
    tags: ["swing", "качели", "качание", "вестибул", "balance", "равновесие", "әткеншек", "тепе-теңдік", "movement", "движение"],
    title: { en: "Swinging on your child's terms", ru: "Качели в темпе ребёнка", kk: "Баланың қарқынындағы әткеншек" },
    why: {
      en: "Rhythmic swinging gives the balance system information it enjoys — when the child is in control of how much.",
      ru: "Ритмичное покачивание даёт системе равновесия приятную ей информацию — если ребёнок сам решает, сколько и как.",
      kk: "Ырғақты тербелу тепе-теңдік жүйесіне ұнайтын ақпарат береді — егер бала қаншалықты екенін өзі шешсе.",
    },
    steps: {
      en: [
        "Use a playground swing or a blanket held by two adults, low to the ground.",
        "Swing gently forwards and backwards. Avoid spinning.",
        "Pause and wait for your child to ask for more — a look, a sound, a word.",
        "Stop at once if your child looks pale, sweaty, frightened or upset.",
      ],
      ru: [
        "Используйте качели на площадке или плед, который держат двое взрослых низко над полом.",
        "Мягко качайте вперёд-назад. Не кружите.",
        "Сделайте паузу и подождите, пока ребёнок попросит ещё — взглядом, звуком, словом.",
        "Сразу остановитесь, если ребёнок побледнел, вспотел, испугался или расстроился.",
      ],
      kk: [
        "Ойын алаңындағы әткеншекті не еденнен төмен екі ересек ұстаған көрпені пайдаланыңыз.",
        "Алға-артқа ақырын тербетіңіз. Айналдырмаңыз.",
        "Кідіріп, бала тағы сұрағанша — көзқараспен, дыбыспен, сөзбен — күтіңіз.",
        "Бала бозарса, терлесе, қорықса не ренжісе, бірден тоқтаңыз.",
      ],
    },
    materials: { en: "A swing, or a strong blanket and two adults", ru: "Качели или прочный плед и двое взрослых", kk: "Әткеншек не берік көрпе және екі ересек" },
    easier: { en: "Rock slowly on your lap or on a big ball you hold steady.", ru: "Медленно покачайтесь вместе, сидя у вас на коленях или на большом мяче, который вы держите.", kk: "Тізеңізде не өзіңіз ұстап тұрған үлкен доптың үстінде бірге баяу тербеліңіз." },
    review: DRAFT,
  },
  {
    slug: "animal-walks",
    domain: "motor",
    level: "sensorimotor",
    minutes: 5,
    tags: ["animal walk", "звери", "животн", "медведь", "bear", "лягушка", "frog", "crawl", "ползать", "жануар", "аю", "бақа", "body", "тело"],
    title: { en: "Animal walks", ru: "Ходим как звери", kk: "Жануарлар сияқты жүреміз" },
    why: {
      en: "Moving like animals uses the whole body and helps a child feel where their arms and legs are.",
      ru: "Движения «как звери» задействуют всё тело и помогают ребёнку почувствовать, где его руки и ноги.",
      kk: "«Жануарлар сияқты» қимыл бүкіл денені жұмысқа қосып, балаға қолы мен аяғының қайда екенін сезінуге көмектеседі.",
    },
    steps: {
      en: [
        "Pick two animals: bear (walk on hands and feet), frog (squat and jump), snake (crawl on the tummy).",
        "Show the first one yourself and make it silly. Then do it together across the room.",
        "Let your child choose the next animal, or invent one.",
        "Four or five crossings are plenty.",
      ],
      ru: [
        "Выберите двух зверей: медведь (идём на руках и ногах), лягушка (присели — прыгнули), змейка (ползём на животе).",
        "Покажите первого сами, весело. Потом пройдите вместе через комнату.",
        "Пусть ребёнок выберет следующего зверя или придумает своего.",
        "Четырёх-пяти проходов вполне достаточно.",
      ],
      kk: [
        "Екі жануар таңдаңыз: аю (қол мен аяқпен жүреміз), бақа (отырып — секіреміз), жылан (ішпен жорғалаймыз).",
        "Біріншісін өзіңіз көңілді етіп көрсетіңіз. Содан кейін бөлмені бірге кесіп өтіңіз.",
        "Келесі жануарды бала өзі таңдасын не өзі ойлап тапсын.",
        "Төрт-бес рет өту жеткілікті.",
      ],
    },
    materials: { en: "A clear stretch of floor", ru: "Свободное место на полу", kk: "Еденде бос орын" },
    easier: { en: "Only one animal, and only a few steps.", ru: "Только один зверь и всего несколько шагов.", kk: "Бір ғана жануар және бірнеше қадам ғана." },
    review: DRAFT,
  },
  {
    slug: "pillow-path",
    domain: "motor",
    level: "sensorimotor",
    minutes: 5,
    tags: ["balance", "равновесие", "подушк", "pillow", "path", "дорожка", "тепе-теңдік", "жастық", "posture", "поза", "уверенн"],
    title: { en: "Pillow path", ru: "Дорожка из подушек", kk: "Жастық соқпақ" },
    why: {
      en: "Walking on a soft, wobbly surface helps a child feel steady in their body and trust their balance.",
      ru: "Ходьба по мягкой, неустойчивой поверхности помогает ребёнку почувствовать уверенность в теле и равновесии.",
      kk: "Жұмсақ, тербелмелі бетпен жүру балаға денесі мен тепе-теңдігіне сенімділік сезінуге көмектеседі.",
    },
    steps: {
      en: [
        "Lay cushions and folded blankets in a line on the floor, close together.",
        "Hold your child's hand and walk the path together.",
        "When it looks easy, offer one finger instead of a hand, then only stay close.",
        "Add a “treasure” at the end to carry back.",
      ],
      ru: [
        "Выложите на полу в ряд подушки и сложенные пледы, близко друг к другу.",
        "Держите ребёнка за руку и пройдите дорожку вместе.",
        "Когда станет легко, предложите вместо руки один палец, потом просто будьте рядом.",
        "Положите в конце «сокровище», которое нужно принести обратно.",
      ],
      kk: [
        "Еденге жастықтар мен бүктелген көрпелерді бір-біріне жақын қатарға қойыңыз.",
        "Баланы қолынан ұстап, соқпақпен бірге жүріңіз.",
        "Жеңіл болғанда, қолдың орнына бір саусақ ұсынып, кейін жай жанында болыңыз.",
        "Соңына қайтып әкелетін «қазына» қойыңыз.",
      ],
    },
    materials: { en: "Cushions, folded blankets", ru: "Подушки, сложенные пледы", kk: "Жастықтар, бүктелген көрпелер" },
    easier: { en: "Use flat, firm cushions and keep holding hands.", ru: "Возьмите плоские, плотные подушки и держитесь за руки.", kk: "Жалпақ, тығыз жастықтар алып, қол ұстасып жүріңіз." },
    review: DRAFT,
  },
  {
    slug: "big-figure-eights",
    domain: "motor",
    level: "sensorimotor",
    minutes: 5,
    tags: ["both hands", "обе руки", "екі қол", "midline", "средняя линия", "восьмёрк", "figure eight", "drawing", "рисован", "ribbon", "лента"],
    title: { en: "Big figure-eights", ru: "Большие восьмёрки", kk: "Үлкен сегіздіктер" },
    why: {
      en: "Big sweeping movements across the body help both sides of the body work together.",
      ru: "Большие плавные движения через середину тела помогают двум сторонам тела работать вместе.",
      kk: "Дененің ортасы арқылы өтетін үлкен баяу қимылдар дененің екі жағының бірге жұмыс істеуіне көмектеседі.",
    },
    steps: {
      en: [
        "Tape a large sheet of paper to the wall at your child's chest height, or use a ribbon.",
        "Draw a big sideways eight together, your hand over theirs if they like.",
        "Trace it again and again with a crayon, a toy car or a finger.",
        "Swap hands. Then try both hands at once.",
      ],
      ru: [
        "Приклейте к стене большой лист бумаги на уровне груди ребёнка или возьмите ленту.",
        "Нарисуйте вместе большую лежащую восьмёрку — вашей рукой поверх руки ребёнка, если он не против.",
        "Обводите её снова и снова мелком, машинкой или пальцем.",
        "Поменяйте руку. Потом попробуйте двумя руками сразу.",
      ],
      kk: [
        "Қабырғаға баланың кеуде тұсына үлкен қағаз жапсырыңыз не таспа алыңыз.",
        "Бірге үлкен жатқан сегіздік салыңыз — бала қарсы болмаса, қолыңызды оның қолының үстіне қойып.",
        "Оны бор, ойыншық мәшине не саусақпен қайта-қайта сызыңыз.",
        "Қолды ауыстырыңыз. Содан кейін екі қолмен бірден көріңіз.",
      ],
    },
    materials: { en: "Large paper and tape, crayons, or a ribbon", ru: "Большой лист бумаги и скотч, мелки или лента", kk: "Үлкен қағаз бен скотч, борлар не таспа" },
    easier: { en: "Draw a big circle instead.", ru: "Нарисуйте вместо этого большой круг.", kk: "Оның орнына үлкен шеңбер салыңыз." },
    review: DRAFT,
  },
  {
    slug: "obstacle-course",
    domain: "motor",
    level: "sensorimotor",
    minutes: 8,
    tags: ["obstacle", "полоса препятствий", "кедергі", "crawl under", "пролезть", "motor planning", "планирование", "туннель", "tunnel"],
    title: { en: "A three-step obstacle course", ru: "Полоса препятствий из трёх шагов", kk: "Үш қадамдық кедергі жолы" },
    why: {
      en: "Working out how to get under, over and through things builds the planning of movements.",
      ru: "Когда ребёнок решает, как пролезть под, перешагнуть и пройти сквозь, он учится планировать движения.",
      kk: "Астынан өтуді, үстінен аттауды және ішінен өтуді ойлау арқылы бала қимылды жоспарлауға үйренеді.",
    },
    steps: {
      en: [
        "Set up three stations: crawl under a table, step over a pillow, go through a big box or between chairs.",
        "Walk it slowly together the first time, naming each step: “under, over, through”.",
        "Let your child go first next time while you follow.",
        "Change one station when it gets easy.",
      ],
      ru: [
        "Сделайте три станции: проползти под столом, перешагнуть через подушку, пройти через большую коробку или между стульями.",
        "В первый раз пройдите медленно вместе, называя шаги: «под, через, сквозь».",
        "В следующий раз пусть ребёнок идёт первым, а вы — за ним.",
        "Когда станет легко, замените одну станцию.",
      ],
      kk: [
        "Үш бекет жасаңыз: үстелдің астымен жорғалау, жастықтан аттау, үлкен қорап арқылы не орындықтар арасынан өту.",
        "Алғаш рет қадамдарды атап, баяу бірге өтіңіз: «астынан, үстінен, ішінен».",
        "Келесі жолы бала алда жүрсін, сіз артынан.",
        "Жеңіл болғанда бір бекетті ауыстырыңыз.",
      ],
    },
    materials: { en: "A table, a pillow, a big box or two chairs", ru: "Стол, подушка, большая коробка или два стула", kk: "Үстел, жастық, үлкен қорап не екі орындық" },
    easier: { en: "Two stations only.", ru: "Только две станции.", kk: "Тек екі бекет." },
    review: DRAFT,
  },
  {
    slug: "balloon-tap",
    domain: "motor",
    level: "perceptual_motor",
    minutes: 5,
    tags: ["balloon", "шарик", "шар", "әуе шары", "catch", "ловить", "eye hand", "глаза и руки", "көз бен қол", "throw", "бросать"],
    title: { en: "Keep the balloon up", ru: "Не дай шарику упасть", kk: "Шарды түсірме" },
    why: {
      en: "A slow balloon gives eyes and hands time to work together.",
      ru: "Медленный воздушный шарик даёт глазам и рукам время сработать вместе.",
      kk: "Баяу ұшатын әуе шары көз бен қолға бірге жұмыс істеуге уақыт береді.",
    },
    steps: {
      en: [
        "Blow up a balloon and tap it gently towards your child.",
        "Count each tap together: “one, two…”.",
        "Try tapping with a hand, then an elbow, then a knee.",
        "If the balloon bursts, collect every piece straight away.",
      ],
      ru: [
        "Надуйте воздушный шарик и мягко подбросьте его в сторону ребёнка.",
        "Считайте каждый удар вместе: «раз, два…».",
        "Попробуйте отбивать рукой, потом локтем, потом коленом.",
        "Если шарик лопнул, сразу соберите все кусочки.",
      ],
      kk: [
        "Әуе шарын үрлеп, балаға қарай ақырын лақтырыңыз.",
        "Әр соққыны бірге санаңыз: «бір, екі…».",
        "Қолмен, содан кейін шынтақпен, содан кейін тізеңізбен соғып көріңіз.",
        "Шар жарылса, барлық бөлшектерін бірден жинаңыз.",
      ],
    },
    materials: { en: "A balloon (adult supervision; balloon pieces are a choking risk)", ru: "Воздушный шарик (под присмотром взрослого: кусочки шарика опасны)", kk: "Әуе шары (ересектің қадағалауымен: шар бөлшектері қауіпті)" },
    easier: { en: "Pass the balloon hand to hand while sitting down.", ru: "Передавайте шарик из рук в руки сидя.", kk: "Отырып, шарды қолдан қолға беріңіз." },
    review: DRAFT,
  },
  {
    slug: "follow-the-torch",
    domain: "motor",
    level: "perceptual_motor",
    minutes: 4,
    tags: ["torch", "фонарик", "қалта шам", "eyes", "глаза", "взгляд", "көз", "follow", "следить", "қадағалау", "light", "свет"],
    title: { en: "Follow the torch", ru: "Следи за фонариком", kk: "Қалта шамды қадағала" },
    why: {
      en: "Following a moving light practises smooth eye movements in a calm, game-like way.",
      ru: "Слежение за движущимся светом спокойно, в игре, тренирует плавные движения глаз.",
      kk: "Қозғалған жарықты қадағалау көздің бірқалыпты қимылын тыныш, ойын түрінде жаттықтырады.",
    },
    steps: {
      en: [
        "Dim the room a little. Lie on the floor together and shine a torch on the ceiling.",
        "Move the light slowly: left and right, then in a big circle.",
        "Let your child “catch” the light with a finger or their own torch.",
        "Never shine the light into anyone's eyes.",
      ],
      ru: [
        "Слегка приглушите свет. Лягте вместе на пол и посветите фонариком на потолок.",
        "Медленно ведите луч: влево-вправо, потом по большому кругу.",
        "Пусть ребёнок «ловит» пятно пальцем или своим фонариком.",
        "Никогда не светите никому в глаза.",
      ],
      kk: [
        "Бөлмедегі жарықты сәл бәсеңдетіңіз. Бірге еденге жатып, төбеге қалта шам түсіріңіз.",
        "Жарықты баяу жүргізіңіз: солға-оңға, содан кейін үлкен шеңбермен.",
        "Бала дақты саусағымен не өз қалта шамымен «ұстасын».",
        "Ешқашан ешкімнің көзіне жарық түсірмеңіз.",
      ],
    },
    materials: { en: "A torch (or phone light)", ru: "Фонарик (или фонарик телефона)", kk: "Қалта шам (не телефон шамы)" },
    easier: { en: "Keep the light still and let your child find it.", ru: "Держите луч неподвижно — пусть ребёнок его найдёт.", kk: "Жарықты қозғалтпай ұстаңыз — бала оны тапсын." },
    review: DRAFT,
  },
  {
    slug: "listening-walk",
    domain: "communication",
    level: "perceptual_motor",
    minutes: 8,
    tags: ["listening", "слушать", "звуки", "sounds", "тыңдау", "дыбыстар", "walk", "прогулка", "серуен", "hearing", "слух", "attention", "внимание"],
    title: { en: "Listening walk", ru: "Прогулка-слушалка", kk: "Тыңдау серуені" },
    why: {
      en: "Stopping to notice sounds builds listening and attention, and gives you shared things to talk about.",
      ru: "Когда вы останавливаетесь и замечаете звуки, развиваются слух и внимание — и появляются общие темы для разговора.",
      kk: "Тоқтап, дыбыстарды байқау есту мен назарды дамытады — әрі ортақ әңгіме тақырыптарын береді.",
    },
    steps: {
      en: [
        "On a short walk, stop and put a hand behind your ear: “Listen!”",
        "Wait quietly. Name the first sound you both hear: “a car”, “a bird”.",
        "Point towards where it came from.",
        "Collect three sounds, then go home.",
      ],
      ru: [
        "Во время короткой прогулки остановитесь и приложите ладонь к уху: «Слушай!»",
        "Подождите молча. Назовите первый звук, который вы услышали вместе: «машина», «птичка».",
        "Покажите, откуда он донёсся.",
        "Соберите три звука — и домой.",
      ],
      kk: [
        "Қысқа серуенде тоқтап, алақаныңызды құлағыңызға қойыңыз: «Тыңда!»",
        "Үнсіз күтіңіз. Бірге естіген алғашқы дыбысты атаңыз: «мәшине», «құс».",
        "Ол қайдан шыққанын көрсетіңіз.",
        "Үш дыбыс жинаңыз — сосын үйге.",
      ],
    },
    materials: { en: "Nothing — just a few minutes outside", ru: "Ничего — только несколько минут на улице", kk: "Ештеңе — тек далада бірнеше минут" },
    easier: { en: "Do it at home with one sound you make: a bell, a clap, a tap on the window.", ru: "Сделайте дома с одним звуком, который издаёте вы: колокольчик, хлопок, стук в окно.", kk: "Үйде өзіңіз шығаратын бір дыбыспен жасаңыз: қоңырау, шапалақ, терезені тықылдату." },
    review: DRAFT,
  },
];
