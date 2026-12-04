/**
 * The Pyramid of Learning (Williams & Shellenberger), 2020 version, as
 * described by M. V. Solovyova (Aut Fitness / Federal Resource Centre for
 * ASD, Moscow): a level "maturity of primitive reflexes" sits directly
 * above the central nervous system and below sensorimotor development, and
 * "postural reflexes" are added to perceptual-motor integration.
 *
 * WORDING AND IP
 *  - Level names and descriptions here are our own wording. We do not
 *    reproduce the authors' diagram; the picture in the app is drawn from
 *    this data. Credit is shown wherever the pyramid appears.
 *  - Before launch, check the level order and contents against the 2020
 *    diagram itself (docs/CONTENT_REVIEW.md) and record the reviewer below.
 *
 * EVIDENCE
 *  - The pyramid is a conceptual framework widely used by occupational
 *    therapists and adapted-PE teachers. Neither source page cites studies,
 *    and the claim that academic learning depends on lower levels being
 *    "worked through" is not established. The app presents it as a way to
 *    organise and explain activities — never as a diagnosis, a test, or a
 *    reason to delay learning or communication goals.
 *  - The app offers NO home exercises for the primitive-reflex level:
 *    "reflex integration" programmes have weak evidence, and assessing
 *    reflexes is a job for a neurologist or therapist in person.
 */
import type { Locale, PyramidLevelId } from "@/db/schema";
import type { L10n, ReviewRecord } from "./activities";

export interface PyramidLevel {
  id: PyramidLevelId;
  /** 1 = lowest practice level. The central nervous system is drawn as the base. */
  order: number;
  title: L10n;
  /** What this level is about, in plain words. */
  about: L10n;
  /** Components named in the model, in our own wording. */
  parts: Record<Locale, string[]>;
  /** Whether the library offers home activities at this level. */
  homeActivities: boolean;
}

export const PYRAMID_BASE: L10n = {
  ru: "Центральная нервная система",
  kk: "Орталық жүйке жүйесі",
  en: "Central nervous system",
};

export const PYRAMID: PyramidLevel[] = [
  {
    id: "reflexes",
    order: 1,
    title: { ru: "Зрелость примитивных рефлексов", kk: "Алғашқы рефлекстердің жетілуі", en: "Primitive reflex maturity" },
    about: {
      ru: "Ранние автоматические реакции младенца со временем уступают место произвольным движениям. Оценивает только специалист очно; домашних упражнений для этого уровня в приложении нет.",
      kk: "Нәрестенің ерте автоматты реакциялары уақыт өте ерікті қимылдарға орын береді. Тек маман бетпе-бет бағалайды; бұл деңгейге арналған үй жаттығулары қосымшада жоқ.",
      en: "A baby's early automatic reactions gradually give way to voluntary movement. Only a specialist can assess this, in person; the app has no home exercises for this level.",
    },
    parts: { ru: ["Ранние рефлексы новорождённого"], kk: ["Жаңа туған нәрестенің ерте рефлекстері"], en: ["Early newborn reflexes"] },
    homeActivities: false,
  },
  {
    id: "sensory",
    order: 2,
    title: { ru: "Сенсорные системы", kk: "Сенсорлық жүйелер", en: "Sensory systems" },
    about: {
      ru: "Как ребёнок воспринимает прикосновения, движение и равновесие, положение своего тела, звуки, зрительные образы, запахи и вкусы.",
      kk: "Бала жанасуды, қозғалыс пен тепе-теңдікті, денесінің қалпын, дыбыстарды, көріністерді, иіс пен дәмді қалай қабылдайды.",
      en: "How a child takes in touch, movement and balance, body position, sounds, sights, smells and tastes.",
    },
    parts: {
      ru: ["Осязание", "Равновесие и движение (вестибулярная система)", "Чувство тела (проприоцепция)", "Зрение", "Слух", "Обоняние", "Вкус"],
      kk: ["Сипап сезу", "Тепе-теңдік пен қозғалыс (вестибулярлық жүйе)", "Дене сезімі (проприоцепция)", "Көру", "Есту", "Иіс сезу", "Дәм сезу"],
      en: ["Touch", "Balance and movement (vestibular)", "Body sense (proprioception)", "Vision", "Hearing", "Smell", "Taste"],
    },
    homeActivities: true,
  },
  {
    id: "sensorimotor",
    order: 3,
    title: { ru: "Сенсомоторный уровень", kk: "Сенсомоторлық деңгей", en: "Sensorimotor" },
    about: {
      ru: "Ощущения соединяются с движением: ребёнок чувствует своё тело, уверенно держит позу, использует обе стороны тела, планирует движения и справляется с потоком ощущений.",
      kk: "Сезімдер қозғалыспен ұштасады: бала денесін сезінеді, қалпын сенімді ұстайды, дененің екі жағын пайдаланады, қимылды жоспарлайды және сезімдер ағынын реттей алады.",
      en: "Sensations link up with movement: a sense of one's own body, steady posture, using both sides of the body, planning movements, and coping with the flow of sensations.",
    },
    parts: {
      ru: ["Схема тела", "Устойчивость позы", "Работа двух сторон тела", "Планирование движений", "Фильтрация ощущений"],
      kk: ["Дене сызбасы", "Қалыптың тұрақтылығы", "Дененің екі жағының жұмысы", "Қимылды жоспарлау", "Сезімдерді сүзу"],
      en: ["Body map", "Postural security", "Using both sides of the body", "Motor planning", "Filtering sensations"],
    },
    homeActivities: true,
  },
  {
    id: "perceptual_motor",
    order: 4,
    title: { ru: "Перцептивно-моторный уровень", kk: "Перцептивті-моторлық деңгей", en: "Perceptual-motor" },
    about: {
      ru: "Глаза, руки, слух и тело работают вместе: ребёнок ловит и бросает, следит взглядом, удерживает позу во время движения, понимает речь и удерживает внимание.",
      kk: "Көз, қол, есту және дене бірге жұмыс істейді: бала ұстайды және лақтырады, көзімен қадағалайды, қозғалыс кезінде қалпын сақтайды, сөзді түсінеді және назарын ұстайды.",
      en: "Eyes, hands, hearing and body work together: catching and throwing, following with the eyes, keeping posture while moving, understanding speech and holding attention.",
    },
    parts: {
      ru: ["Координация глаз и рук", "Движения глаз", "Постуральные реакции (рефлексы)", "Зрительно-пространственное восприятие", "Слух и речь", "Внимание"],
      kk: ["Көз бен қол үйлесімі", "Көз қимылы", "Постуралық реакциялар (рефлекстер)", "Көру-кеңістіктік қабылдау", "Есту және сөйлеу", "Назар"],
      en: ["Eye–hand coordination", "Eye movements", "Postural reactions (reflexes)", "Visual-spatial perception", "Listening and language", "Attention"],
    },
    homeActivities: true,
  },
  {
    id: "cognition",
    order: 5,
    title: { ru: "Повседневные навыки, поведение и обучение", kk: "Күнделікті дағдылар, мінез-құлық және оқу", en: "Everyday skills, behaviour and learning" },
    about: {
      ru: "Самообслуживание, общение, умение справляться с переходами и чувствами, игра и учёба.",
      kk: "Өзіне қызмет ету, қарым-қатынас, ауысулар мен сезімдерді реттеу, ойын және оқу.",
      en: "Self-care, communication, coping with transitions and feelings, play and learning.",
    },
    parts: {
      ru: ["Повседневные навыки", "Общение", "Поведение и саморегуляция", "Учебные навыки"],
      kk: ["Күнделікті дағдылар", "Қарым-қатынас", "Мінез-құлық және өзін-өзі реттеу", "Оқу дағдылары"],
      en: ["Everyday living", "Communication", "Behaviour and self-regulation", "Learning skills"],
    },
    homeActivities: true,
  },
];

export const PYRAMID_CREDIT: L10n = {
  ru: "По модели «Пирамида обучения» М. Вильямс и Ш. Шелленбергер (версия 2020 года в описании М. В. Соловьёвой, Aut Fitness). Описание уровней — наше.",
  kk: "М. Уильямс пен Ш. Шелленбергердің «Оқу пирамидасы» моделі бойынша (М. В. Соловьёва сипаттаған 2020 жылғы нұсқа, Aut Fitness). Деңгейлердің сипаттамасы — біздікі.",
  en: "Based on the Pyramid of Learning by M. Williams and S. Shellenberger (2020 version as described by M. V. Solovyova, Aut Fitness). Level descriptions are our own.",
};

export const PYRAMID_CAVEAT: L10n = {
  ru: "Пирамида — удобный способ объяснить, почему движение и ощущения важны для развития. Это не тест и не доказанный метод: ребёнку не нужно «проходить» нижние уровни, прежде чем учиться общаться или читать. Уровни подбирает специалист.",
  kk: "Пирамида — қозғалыс пен сезімдердің дамуға неге маңызды екенін түсіндірудің ыңғайлы тәсілі. Бұл тест те, дәлелденген әдіс те емес: бала қарым-қатынасқа не оқуға үйренбес бұрын төменгі деңгейлерді «өтуі» міндетті емес. Деңгейлерді маман таңдайды.",
  en: "The pyramid is a helpful way to explain why movement and the senses matter for development. It is not a test and not a proven method: a child does not have to “complete” lower levels before learning to communicate or read. The specialist chooses the levels.",
};

export const PYRAMID_REVIEW: ReviewRecord = { status: "draft" };

const byId = new Map(PYRAMID.map((l) => [l.id, l]));
export const getLevel = (id: PyramidLevelId | null | undefined) => (id ? byId.get(id) : undefined);
export const PYRAMID_LEVEL_IDS = PYRAMID.map((l) => l.id);
