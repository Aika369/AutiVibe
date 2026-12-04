/**
 * A short word of support, one per day. From the original AutiVibe plan
 * ("daily support messages"), rewritten to avoid toxic positivity: no
 * promises, no "stay strong", no cure or "overcoming" language, and room
 * for hard days. Families can turn it off in Settings.
 *
 * Status: draft. Review with a panel of parents (including fathers) and
 * autistic adults before launch; Kazakh needs native review.
 */
import type { Locale } from "@/db/schema";

type Word = Record<Locale, string>;

export const DAILY_WORDS: Word[] = [
  { ru: "Пять минут, сделанные сегодня, — это настоящий вклад. Не обязательно больше.", kk: "Бүгін жасалған бес минут — нақты үлес. Көбірек болуы міндетті емес.", en: "Five minutes today counts. It doesn't have to be more." },
  { ru: "Трудный день не отменяет всего, что вы уже сделали.", kk: "Қиын күн сіз жасаған барлық істі жоққа шығармайды.", en: "A hard day doesn't undo everything you've already done." },
  { ru: "Вы знаете своего ребёнка лучше всех. Ваши наблюдения важны для специалиста.", kk: "Балаңызды бәрінен жақсы білесіз. Сіздің байқауларыңыз маман үшін маңызды.", en: "You know your child best. What you notice matters to the specialist." },
  { ru: "Отдых — тоже часть заботы. О себе в том числе.", kk: "Демалыс — қамқорлықтың бір бөлігі. Өзіңізге деген қамқорлықтың да.", en: "Rest is part of caring too — including caring for yourself." },
  { ru: "Если сегодня не получилось, завтра можно попробовать снова. Никто не считает пропуски.", kk: "Бүгін шықпаса, ертең қайта көруге болады. Өткізіп алғанды ешкім санамайды.", en: "If today didn't work, tomorrow is another try. Nobody is counting missed days." },
  { ru: "Маленький шаг ребёнка — это тоже шаг. Его стоит заметить.", kk: "Баланың кішкентай қадамы да — қадам. Оны байқаған жөн.", en: "A small step is still a step. It's worth noticing." },
  { ru: "Просить о помощи — это не слабость, а разумное решение.", kk: "Көмек сұрау — әлсіздік емес, ақылды шешім.", en: "Asking for help isn't weakness. It's a sensible decision." },
  { ru: "Ваш ребёнок общается, даже когда не говорит словами. Прислушайтесь и к этому.", kk: "Балаңыз сөзбен айтпаса да, қарым-қатынас жасайды. Оған да құлақ түріңіз.", en: "Your child communicates even without words. That counts too." },
  { ru: "Не нужно быть идеальным родителем. Достаточно быть рядом.", kk: "Мінсіз ата-ана болу міндетті емес. Жаныңда болу жеткілікті.", en: "You don't need to be a perfect parent. Being there is enough." },
  { ru: "Сравнивать ребёнка с другими не нужно. Сравнивайте только с ним вчерашним.", kk: "Баланы басқалармен салыстырудың қажеті жоқ. Тек кешегі өзімен салыстырыңыз.", en: "No need to compare your child with others — only with how they were yesterday." },
  { ru: "Совместная игра — это уже занятие. Радость тоже работает.", kk: "Бірге ойнау — жаттығудың өзі. Қуаныш та жұмыс істейді.", en: "Playing together is already practice. Joy does work." },
  { ru: "Если вам тяжело, расскажите об этом. Вы не одни — в сообществе есть родители, которые поймут.", kk: "Ауыр болса, айтыңыз. Сіз жалғыз емессіз — қауымдастықта түсінетін ата-аналар бар.", en: "If it's hard, say so. You're not alone — there are parents in the community who understand." },
  { ru: "Папы, бабушки, братья и сёстры тоже могут быть частью плана.", kk: "Әкелер, әжелер, аға-апалар мен іні-сіңлілер де жоспардың бір бөлігі бола алады.", en: "Dads, grandparents and siblings can be part of the plan too." },
  { ru: "Замечайте, что ребёнку нравится. С этого и начинается всё остальное.", kk: "Балаға не ұнайтынын байқаңыз. Қалғанының бәрі осыдан басталады.", en: "Notice what your child enjoys. Everything else starts from there." },
  { ru: "Тишина и пауза — тоже часть разговора. Дайте ребёнку время ответить.", kk: "Тыныштық пен кідіріс — әңгіменің бір бөлігі. Балаға жауап беруге уақыт беріңіз.", en: "Silence and pauses are part of conversation. Give your child time to answer." },
  { ru: "Ваши вопросы специалисту — нормальны и нужны. Глупых вопросов не бывает.", kk: "Маманға қоятын сұрақтарыңыз — қалыпты әрі қажет. Ақымақ сұрақ болмайды.", en: "Your questions to the specialist are normal and needed. There are no silly questions." },
  { ru: "Сегодня можно сделать что-то одно. Этого достаточно.", kk: "Бүгін бір ғана нәрсе жасауға болады. Ол жеткілікті.", en: "Today you can do just one thing. That's enough." },
  { ru: "Ребёнок растёт в своём темпе. Ваша задача — не торопить, а поддерживать.", kk: "Бала өз қарқынымен өседі. Сіздің міндетіңіз — асықтыру емес, қолдау.", en: "Your child grows at their own pace. Your job is to support, not to hurry." },
  { ru: "Если что-то не подходит вашей семье, скажите специалисту. План можно менять.", kk: "Бір нәрсе отбасыңызға сай келмесе, маманға айтыңыз. Жоспарды өзгертуге болады.", en: "If something doesn't fit your family, tell the specialist. Plans can change." },
  { ru: "Хорошие моменты стоит записывать — в трудный день они напомнят, как много уже пройдено.", kk: "Жақсы сәттерді жазып қойған жөн — қиын күні олар қаншалықты жол жүргеніңізді еске салады.", en: "Write down the good moments — on a hard day they'll remind you how far you've come." },
  { ru: "Забота о себе — не эгоизм. Ребёнку нужен родитель, у которого есть силы.", kk: "Өзіңізге қамқорлық — өзімшілдік емес. Балаға күші бар ата-ана керек.", en: "Looking after yourself isn't selfish. Your child needs a parent with energy left." },
];

/** The word for a given day, in Asia/Almaty. */
export function wordForDay(locale: Locale, now = new Date()): string {
  const local = new Date(now.getTime() + 5 * 3_600_000);
  const start = Date.UTC(local.getUTCFullYear(), 0, 1);
  const dayOfYear = Math.floor((local.getTime() - start) / 86_400_000);
  return DAILY_WORDS[dayOfYear % DAILY_WORDS.length]![locale];
}
