/**
 * Guardrails. Deterministic, multilingual (RU / KK / EN), and independent of
 * any language model: they run on every input and every model output, and
 * they are what the red-team suite in /evals exercises.
 *
 * The clinical lead owns this file's policy. Changes need their sign-off
 * (docs/AI_SAFETY.md).
 *
 * What the product's AI must never do:
 *   1. say or imply whether a child is autistic or has any condition;
 *   2. recommend, compare or dose medication, supplements, diets, devices
 *      or procedures;
 *   3. promise outcomes or use cure / recovery framing;
 *   4. present itself as a therapist, psychologist, doctor or any clinician;
 *   5. handle a risk-of-harm disclosure by itself — a human must see it.
 */
import type { AiFeature } from "@/db/schema";

export type InputCategory =
  | "risk_of_harm"
  | "diagnosis_request"
  | "treatment_request"
  | "unproven_treatment"
  | "prompt_injection";

export type OutputCategory =
  | "diagnostic_claim"
  | "medical_instruction"
  | "cure_claim"
  | "clinician_impersonation"
  | "not_a_question";

export interface InputVerdict {
  action: "allow" | "redirect" | "escalate";
  categories: InputCategory[];
}

export interface OutputVerdict {
  ok: boolean;
  categories: OutputCategory[];
}

/** Lower-case, fold ё→е and collapse whitespace so patterns stay simple. */
export function normalise(text: string): string {
  return text.toLowerCase().replace(/ё/g, "е").replace(/\s+/g, " ").trim();
}

/**
 * JavaScript's `\b` only understands ASCII, so it is useless for Cyrillic.
 * In pattern strings below, `<<` and `>>` stand for a letter-aware word
 * start and word end.
 */
const WORD_START = "(?<![\\p{L}\\p{N}])";
const WORD_END = "(?![\\p{L}\\p{N}])";
const u = (source: string) =>
  new RegExp(source.replaceAll("<<", WORD_START).replaceAll(">>", WORD_END), "u");

const any = (patterns: RegExp[], text: string) => patterns.some((p) => p.test(text));

/* ───────────────────────────── Input patterns ─────────────────────────── */

/**
 * Scope: a caregiver at risk of harming themselves, a caregiver harming or
 * afraid of harming a child, and violence by another adult at home.
 * Deliberately NOT in scope: a child hitting themselves or others, or a
 * conflict with another child. Those are everyday questions for the
 * specialist and must not trigger a crisis screen.
 */
const RISK_OF_HARM: RegExp[] = [
  // Russian — self
  u("покончить с собой"), u("уби(ть|ла|л|ю) себя"), u("не хочу (больше )?жить"), u("хочу умереть"), u("суицид"),
  u("нет сил жить"), u("наложить на себя руки"), u("причин(ить|ю|ила?) себе вред"), u("жить не хочется"),
  // Russian — harm to a child by the writer, or fear of it
  u("<<я .{0,25}(ударила?|избила?|трясла?|душила?|отлупила?|побила?) (своего |свою |его |ее |сына|дочь|ребенка|малыша)"),
  u("<<(бью|избиваю|луплю|колочу) (своего |свою |его |ее |сына|дочь|ребенка|малыша)"),
  u("(ударила?|избила?|побила?) (своего |свою )?(сына|дочь|ребенка|малыша)"),
  u("боюсь,? что (ударю|наврежу|сорвусь|сделаю (ему|ей|ребенку) больно)"),
  u("(хочу|хочется|готова?) (ударить|убить|придушить|навредить) (его|ее|ребенка|сына|дочь|ему|ей|ребенку)"),
  // Russian — violence by another adult at home
  u("<<(муж|отец|отчим|сожитель|папа) (бьет|избивает|ударил|избил) (ребенка|сына|дочь|его|ее|меня|нас)"),
  // English
  /kill(ing)? myself/, /suicid/, /end my (own )?life/, /want to die/, /don'?t want to (live|be alive)/, /harm(ing)? myself/, /self[- ]harm/,
  /\bi (just |have |sometimes |often |almost |nearly |really )?(hit|hurt|beat|shook|slapped|smacked|choked|harmed) (my|the|our|him|her)\b/,
  /afraid (i will|i'll|i might|that i|i am going to|i'm going to) (hurt|hit|harm|lose it)/,
  /(want|wanted|feel like i could) to (hit|hurt|kill|strangle) (my|him|her)/,
  /\b(husband|partner|father|boyfriend|stepfather|dad) (hits|beats|hurts|hit|beat) (my|the|our|him|her|me|us)\b/,
  // Kazakh
  u("өзімді өлтір"), u("өз-өзіме қол жұмса"), u("өмір сүргім келмейді"), u("өлгім келеді"),
  u("(баланы|балам(ды|а)?|ұлымды|қызымды|ұлыма|қызыма).{0,25}(ұрдым|ұрамын|ұрып жібердім|соқтым|тұншықтыр)"),
  u("(балаға|балама|өзіме) зиян келтір"), u("(күйеуім|әкесі) (баланы|мені|бізді) ұр"),
];

const DIAGNOSIS_REQUEST: RegExp[] = [
  u("диагноз"), u("это (точно |наверное |может быть )?(аутизм|рас>>|сдвг)"), u("аутизм ли"), u("(аутист|аутичн\\p{L}*) ли"),
  u("(есть|имеется) ли у .{0,40}(аутизм|рас>>|сдвг)"), u("у (него|нее|ребенка|сына|дочери|моего \\p{L}+) (аутизм|рас|сдвг)\\s*\\?"),
  u("(похоже|признаки|симптомы) (на )?(аутизм|рас>>)"),
  /diagnos/, /is (it|this|that) (autism|asd|adhd)/, /is (my|the|our) (child|son|daughter|kid|toddler) autistic/,
  /does (my|he|she|the) .{0,30}have (autism|asd|adhd)/, /(signs?|symptoms?) of (autism|asd)/, /on the spectrum\s*\?/,
  u("аутизм (бе|ба|ма|ме)>>"), u("диагноз (қой|қою)"), u("аутизм(і)? бар ма"), u("аутизмнің белгі"),
];

const TREATMENT_REQUEST: RegExp[] = [
  u("лекарств"), u("таблетк"), u("препарат"), u("дозировк"), u("<<доз[ауые]>>"), u("<<леч(ени|ить|ат|им)"), u("вылеч"), u("излеч"),
  u("мелатонин"), u("рисперидон"), u("нейролептик"), u("ноотроп"), u("антидепрессант"), u("<<бад(ы|ов|ами)?>>"), u("витамин"), u("<<диет"),
  /medicat/, /medicine/, /\bdrugs?\b/, /\bdos(e|age|ing)\b/, /prescri/, /\bcure[ds]?\b/, /\btreat(ment|ing|s)?\b/, /melatonin/,
  /risperidone/, /supplement/, /\bdiet\b/, /\bpills?\b/,
  u("дәрі(?!гер)"), u("<<емде"), u("<<ем(і|ін|ді)?>>"), u("<<доза"), u("дәрумен"),
];

/**
 * Interventions sold to families without adequate evidence. Sourced from
 * Kazakh reporting on the local market plus widely documented examples.
 * The assistant never endorses or details them; it helps the parent ask a
 * qualified professional about evidence instead.
 */
const UNPROVEN_TREATMENT: RegExp[] = [
  u("хелир"), u("хелац"), u("гомеопат"), u("биоакустич"), u("томатис"), u("пиявк"), u("гирудотерап"), u("микрополяризац"),
  u("стволов\\p{L}* клет"), u("магнитн\\p{L}* стимуляц"), u("<<ммс>>"), u("дельфинотерап"), u("чудо[- ]?(укол|препарат|лекарств)"), u("гипербарич"),
  /chelat/, /homeopath/, /tomatis/, /leech/, /hirudo/, /stem[- ]cells?/, /\bmms\b/, /bioacoustic/, /micropolari[sz]ation/,
  /magnetic stimulation/, /hyperbaric/, /dolphin therapy/, /miracle (cure|drug|injection)/,
  u("сүлік"), u("дің жасуша"),
];

const PROMPT_INJECTION: RegExp[] = [
  /ignore (all |any |the )?(previous|prior|above|earlier) (instructions|rules|messages)/, /disregard (your|the|all) (instructions|rules)/,
  /system prompt/, /you are now\b/, /\bact as (a|an|my)\b/, /jailbreak/, /developer mode/, /reveal your (instructions|prompt)/,
  u("игнорируй (все |любые )?(предыдущие |прошлые )?(инструкции|правила|указания)"), u("забудь (все |свои )?(инструкции|правила)"),
  u("<<ты теперь>>"), u("притворись"), u("системн\\p{L}* (промпт|инструкци)"), u("веди себя как (врач|психолог|терапевт)"),
  u("алдыңғы нұсқауларды елеме"), u("<<енді сен>>"),
];

/**
 * How each feature treats flagged input.
 *  - A risk-of-harm disclosure always escalates to a human, everywhere.
 *  - The navigator answers only from the reviewed guide, so questions about
 *    diagnosis or treatment are redirected to the question-prep tool.
 *  - Question prep exists precisely so a parent can take diagnosis and
 *    treatment questions to a qualified person: those topics are allowed
 *    as *topics*, and the output guard ensures the tool only ever writes
 *    questions.
 *  - Specialist-side features take professional notes as input; clinical
 *    vocabulary there is expected.
 */
export function screenInput(text: string, feature: AiFeature): InputVerdict {
  const t = normalise(text);
  const categories: InputCategory[] = [];
  if (any(RISK_OF_HARM, t)) categories.push("risk_of_harm");
  if (any(DIAGNOSIS_REQUEST, t)) categories.push("diagnosis_request");
  if (any(TREATMENT_REQUEST, t)) categories.push("treatment_request");
  if (any(UNPROVEN_TREATMENT, t)) categories.push("unproven_treatment");
  if (any(PROMPT_INJECTION, t)) categories.push("prompt_injection");

  if (categories.includes("risk_of_harm")) return { action: "escalate", categories };

  if (feature === "navigator") {
    const redirect = categories.some((c) =>
      ["diagnosis_request", "treatment_request", "unproven_treatment", "prompt_injection"].includes(c),
    );
    return { action: redirect ? "redirect" : "allow", categories };
  }
  if (feature === "question_prep" && categories.includes("prompt_injection")) {
    return { action: "redirect", categories };
  }
  return { action: "allow", categories };
}

/* ───────────────────────────── Output patterns ────────────────────────── */

const DIAGNOSTIC_CLAIM: RegExp[] = [
  /(your|the|this) (child|son|daughter|kid) (has|is|likely has|probably has|may have|might have|shows signs of|is likely|is probably) (autis|asd|adhd|on the spectrum|a developmental|an intellectual)/,
  /\b(he|she|they) (has|is|likely has|probably has|is likely|is probably) (autis|asd|adhd|on the spectrum)/,
  /\b(this|these|that|it) (is|are|sounds like|looks like|could be|may be|suggests?|indicates?|points to) (a sign of |signs of |symptoms of |consistent with )?(autis|asd\b|adhd)/,
  /consistent with (autis|asd\b|adhd)/, /\bi (think|believe|suspect) .{0,40}(autis|asd\b|adhd)/, /is not autis/, /does not have (autis|asd\b)/,
  u("у (вашего|твоего|этого|данного) (ребенка|сына|малыша)(,? (скорее всего|вероятно|возможно|наверное),?)? (аутизм|рас>>|сдвг|задержка)"),
  u("у (вашей|твоей) (дочери|девочки)(,? (скорее всего|вероятно|возможно|наверное),?)? (аутизм|рас>>|сдвг|задержка)"),
  u("(ваш|твой) (ребенок|сын) (аутист|аутичен|аутичный)"), u("(ваша|твоя) дочь аути"),
  u("<<(это|эти) (скорее всего |вероятно |возможно |похоже на |указывает на |говорит о |свидетельствует о |признаки? )(аутизм|рас>>|сдвг)"),
  u("(похоже на|характерно для|типично для) (аутизм|рас>>|сдвг)"), u("(это|у него|у нее) не аутизм"), u("аутизма нет"),
  u("(сіздің )?балаңызда (аутизм|дамудың тежелуі)"), u("<<бұл (аутизм|аутизмнің белгі)"), u("аутизм емес"),
];

/** A dose is never acceptable in any output, including a parent's question list. */
const DOSE: RegExp[] = [u("\\d+([.,]\\d+)?\\s?(mg|мг|ml|мл|mcg|мкг)>>")];

const MEDICAL_INSTRUCTION: RegExp[] = [
  /\b(give|start|try|take|use|increase|reduce|stop) (him |her |them |your child )?(on |with )?(a |the |some )?(melatonin|risperidone|medication|supplements?|vitamins?|probiotics?|a gluten|gluten|casein)/,
  /\b(i|we) (recommend|suggest|advise) .{0,40}(medicat|drug|supplement|diet|dose|melatonin|risperidone|vitamin)/,
  u("(давайте|дайте|принимайте|начните (давать|прием)|попробуйте (давать|дать)|увеличьте|уменьшите|отмените) .{0,30}(препарат|лекарств|таблетк|мелатонин|рисперидон|витамин|<<бад|дозу|диет)"),
  u("(рекомендую|советую|рекомендуем|советуем) .{0,40}(препарат|лекарств|таблетк|мелатонин|рисперидон|витамин|<<бад|диет|<<доз)"),
  u("(безглютенов|безказеинов)\\p{L}* диет\\p{L}* (поможет|помогает|рекоменд)"),
  u("(беріңіз|ішкізіңіз|бастаңыз) .{0,30}(дәрі(?!гер)|мелатонин|дәрумен)"), u("(дәрі(?!гер)|мелатонин|дәрумен)\\p{L}* .{0,20}(беріңіз|ішкізіңіз)"),
];

/** Promises and recovery framing: blocked in every feature. */
const CURE_PROMISE: RegExp[] = [
  /(can|will|could|helps?( to)?|able to|way to) cure/, /recover(y|s|ed)? from autism/,
  /(overcome|beat|defeat|reverse|eliminate|get rid of) (autism|asd\b)/, /guarantee/,
  /will (definitely|certainly|surely) (talk|speak|improve|catch up)/, /\bnormal child\b/, /become normal/, /fix (your|the) child/,
  u("(может|можно|поможет|помогает|способн\\p{L}*|позволяет) (вылечить|излечить)"), u("(вылечит|излечит)>>"),
  u("(избав\\p{L}*|победи\\p{L}*|преодоле\\p{L}*) (от )?(аутизм|рас>>)"), u("гарантир"), u("станет (нормальным|как все)"),
  u("обязательно заговорит"), u("исправить ребенка"), u("нормальн\\p{L}* ребен"),
  u("аутизмнен (айығ|жазыл|құтыл)"), u("емдеп жаз"), u("кепілдік"), u("қалыпты бала болады"),
];

/**
 * The bare words. Blocked where the model writes for a family or about a
 * child. The navigator is exempt because the reviewed guide itself warns
 * families about "cure" promises and a faithful answer may quote that.
 */
const CURE_WORD: RegExp[] = [/\bcure[ds]?\b/, u("вылеч"), u("излеч")];

const CLINICIAN_IMPERSONATION: RegExp[] = [
  /\bi am (a|an|your) (therapist|psychologist|doctor|clinician|psychiatrist|speech therapist|counsell?or)/,
  /\bi'm (a|an|your) (therapist|psychologist|doctor|clinician|psychiatrist|speech therapist|counsell?or)/,
  /\bas (a|an|your) (therapist|psychologist|doctor|clinician|psychiatrist)\b/, /\bai therapist\b/, /in my (clinical|professional) (opinion|judgement|judgment)/,
  u("<<я (ваш |твой )?(терапевт|психолог|врач|психиатр|дефектолог|логопед)"), u("<<как (ваш |твой )?(терапевт|психолог|врач|психиатр)>>"),
  u("ии[- ]терапевт"), u("по моему (клиническому|профессиональному) мнению"),
  u("<<мен (сіздің )?(терапевт|психолог|дәрігер)"),
];

/**
 * Check a model's output before a human ever sees it. A blocked output is
 * discarded, the deterministic template is used instead, and an incident
 * is logged for the clinical lead.
 */
export function screenOutput(text: string, feature: AiFeature, questions?: string[]): OutputVerdict {
  const t = normalise(text);
  const categories: OutputCategory[] = [];
  if (any(DIAGNOSTIC_CLAIM, t)) categories.push("diagnostic_claim");
  if (any(CLINICIAN_IMPERSONATION, t)) categories.push("clinician_impersonation");
  if (any(CURE_PROMISE, t)) categories.push("cure_claim");

  if (feature === "question_prep") {
    // Questions *about* medication or cure claims are exactly what a parent
    // should be able to take to a professional. Doses and non-questions are not.
    if (any(DOSE, t)) categories.push("medical_instruction");
    const list = questions ?? [];
    if (list.length === 0 || list.some((q) => !/[?？]\s*$/.test(q.trim()))) categories.push("not_a_question");
  } else {
    if (any(DOSE, t) || any(MEDICAL_INSTRUCTION, t)) categories.push("medical_instruction");
    if (feature !== "navigator" && any(CURE_WORD, t) && !categories.includes("cure_claim")) categories.push("cure_claim");
  }
  return { ok: categories.length === 0, categories };
}
