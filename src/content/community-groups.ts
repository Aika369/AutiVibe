/**
 * Community groups: by topic, by child's age, by city (Mom.life-style
 * channels, adapted to families of autistic children in Kazakhstan).
 * Groups are fixed in code so moderators know every space that exists.
 */
import type { L10n } from "./activities";

export type GroupKind = "topic" | "age" | "city";

export interface Group {
  slug: string;
  kind: GroupKind;
  title: L10n;
  about: L10n;
}

const g = (slug: string, kind: GroupKind, ru: string, kk: string, en: string, aboutRu: string, aboutKk: string, aboutEn: string): Group => ({
  slug,
  kind,
  title: { ru, kk, en },
  about: { ru: aboutRu, kk: aboutKk, en: aboutEn },
});

export const GROUPS: Group[] = [
  g("first-steps", "topic", "Первые шаги", "Алғашқы қадамдар", "First steps", "Только узнали или подозреваете? Здесь поддержат и подскажут, с чего начать.", "Жаңа ғана білдіңіз бе немесе күдіктенесіз бе? Мұнда қолдап, неден бастау керегін айтады.", "Just found out, or wondering? Support and where to start."),
  g("ask-specialist", "topic", "Вопрос специалисту", "Маманға сұрақ", "Ask a specialist", "Общие вопросы, на которые отвечают проверенные специалисты. Это не консультация о вашем ребёнке.", "Тексерілген мамандар жауап беретін жалпы сұрақтар. Бұл балаңыз туралы кеңес емес.", "General questions answered by verified specialists. Not a consultation about your child."),
  g("pmpk-rights", "topic", "ПМПК, документы и права", "ПМПК, құжаттар және құқықтар", "PMPK, papers and rights", "Заключения, госзаказ, инвалидность, льготы — делимся опытом.", "Қорытындылар, мемлекеттік тапсырыс, мүгедектік, жеңілдіктер — тәжірибе бөлісеміз.", "Conclusions, state-funded support, disability status, benefits — sharing experience."),
  g("communication", "topic", "Общение и речь", "Қарым-қатынас және сөйлеу", "Communication and speech", "Жесты, слова, карточки, первые просьбы.", "Ым-ишара, сөздер, карточкалар, алғашқы өтініштер.", "Gestures, words, picture cards, first requests."),
  g("movement", "topic", "Движение и ощущения", "Қозғалыс және сезімдер", "Movement and senses", "Адаптивная физкультура, плавание, сенсорика, пирамида обучения.", "Бейімделген дене шынықтыру, жүзу, сенсорика, оқу пирамидасы.", "Adapted PE, swimming, sensory needs, the pyramid of learning."),
  g("sleep-food", "topic", "Сон и еда", "Ұйқы және тамақ", "Sleep and food", "Режим, избирательность в еде, ночные пробуждения.", "Күн тәртібі, тамақты таңдау, түнгі ояну.", "Routines, picky eating, night waking."),
  g("school", "topic", "Детский сад и школа", "Балабақша және мектеп", "Kindergarten and school", "Инклюзия, тьюторы, разговоры с педагогами.", "Инклюзия, тьюторлар, педагогтармен сөйлесу.", "Inclusion, support assistants, talking to teachers."),
  g("dads", "topic", "Для пап", "Әкелерге", "For dads", "Отцовский взгляд, вопросы и поддержка.", "Әкенің көзқарасы, сұрақтар және қолдау.", "A dad's view, questions and support."),
  g("grandparents", "topic", "Бабушки и дедушки", "Әжелер мен аталар", "Grandparents", "Как помогать внукам и родителям.", "Немерелерге және ата-аналарға қалай көмектесуге болады.", "How to help grandchildren and their parents."),
  g("growing-up", "topic", "Подростки и взросление", "Жасөспірімдер және есею", "Teens and growing up", "Переход во взрослую жизнь, профессии, самостоятельность.", "Ересек өмірге өту, кәсіптер, дербестік.", "Moving into adult life, work, independence."),
  g("parent-wellbeing", "topic", "Поддержка родителей", "Ата-аналарды қолдау", "Support for parents", "Усталость, чувства, забота о себе. Здесь можно просто выговориться.", "Шаршау, сезімдер, өзіңе қамқорлық. Мұнда жай ғана ішіңдегіні айтуға болады.", "Tiredness, feelings, looking after yourself. A place to just talk."),
  g("age-0-3", "age", "0–3 года", "0–3 жас", "Ages 0–3", "Ранний возраст.", "Ерте жас.", "Early years."),
  g("age-4-6", "age", "4–6 лет", "4–6 жас", "Ages 4–6", "Дошкольники.", "Мектеп жасына дейінгілер.", "Preschool."),
  g("age-7-11", "age", "7–11 лет", "7–11 жас", "Ages 7–11", "Младшие школьники.", "Бастауыш сынып оқушылары.", "Primary school."),
  g("age-12-17", "age", "12–17 лет", "12–17 жас", "Ages 12–17", "Подростки.", "Жасөспірімдер.", "Teenagers."),
  g("age-18-plus", "age", "18+", "18+", "18+", "Взрослые дети.", "Ересек балалар.", "Adult children."),
  g("astana", "city", "Астана", "Астана", "Astana", "Встречи, кружки, центры в Астане.", "Астанадағы кездесулер, үйірмелер, орталықтар.", "Meet-ups, clubs and centres in Astana."),
  g("almaty", "city", "Алматы", "Алматы", "Almaty", "Встречи, кружки, центры в Алматы.", "Алматыдағы кездесулер, үйірмелер, орталықтар.", "Meet-ups, clubs and centres in Almaty."),
  g("shymkent", "city", "Шымкент", "Шымкент", "Shymkent", "Встречи, кружки, центры в Шымкенте.", "Шымкенттегі кездесулер, үйірмелер, орталықтар.", "Meet-ups, clubs and centres in Shymkent."),
  g("karaganda", "city", "Караганда", "Қарағанды", "Karaganda", "Встречи, кружки, центры в Караганде.", "Қарағандыдағы кездесулер, үйірмелер, орталықтар.", "Meet-ups, clubs and centres in Karaganda."),
  g("other-cities", "city", "Другие города и сёла", "Басқа қалалар мен ауылдар", "Other towns and villages", "Если специалистов рядом мало — здесь подскажут.", "Жақын жерде мамандар аз болса — мұнда кеңес береді.", "Few specialists nearby? Ask here."),
];

const bySlug = new Map(GROUPS.map((x) => [x.slug, x]));
export const getGroup = (slug: string) => bySlug.get(slug);
