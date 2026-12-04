/**
 * Demo data. Every person, organisation and child here is fictional.
 * Runs only when DEMO_MODE=1 (never in production — see lib/config.ts).
 *
 * The practice history is generated deterministically so the centre
 * dashboard shows realistic, reproducible numbers on first load.
 */
import { count } from "drizzle-orm";
import type { Db } from "./client";
import * as s from "./schema";
import { newId } from "@/lib/ids";
import { CONSENT_TEXT_VERSION } from "@/lib/consent";
import { audit } from "@/lib/audit";
import { seedCommunity } from "./seed-community";

const DAY = 86_400_000;

/** Small deterministic PRNG (mulberry32). */
function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const DEMO_IDS = {
  admin: "demo-user-admin",
  director: "demo-user-director",
  specialist: "demo-user-specialist",
  specialist2: "demo-user-specialist-2",
  psychologist: "demo-user-psychologist",
  parent: "demo-user-parent",
  parent2: "demo-user-parent-2",
  centre: "demo-org-kadam",
} as const;

export async function seedDemoIfEmpty(db: Db): Promise<boolean> {
  const [row] = await db.select({ n: count() }).from(s.users);
  if ((row?.n ?? 0) > 0) return false;
  await seedDemo(db);
  return true;
}

export async function seedDemo(db: Db, now = new Date()): Promise<void> {
  const ago = (days: number, hour = 18) => {
    const d = new Date(now.getTime() - days * DAY);
    d.setUTCHours(hour - 5, (days * 7) % 60, 0, 0); // local evening in UTC+5
    return d;
  };

  /* ── People ── */
  await db.insert(s.users).values([
    { id: DEMO_IDS.admin, name: "Дана Сейтқали", email: "admin@demo.autivibe.kz", locale: "ru", platformRole: "platform_admin" },
    { id: DEMO_IDS.director, name: "Гульнара Ахметова", email: "director@demo.autivibe.kz", locale: "ru" },
    { id: DEMO_IDS.specialist, name: "Мадина Касымова", email: "madina@demo.autivibe.kz", locale: "ru" },
    { id: DEMO_IDS.specialist2, name: "Ержан Абдрахманов", email: "erzhan@demo.autivibe.kz", locale: "kk" },
    { id: DEMO_IDS.psychologist, name: "Жанар Омарова", email: "zhanar@demo.autivibe.kz", locale: "ru" },
    { id: DEMO_IDS.parent, name: "Сауле Бекова", phone: "+77010000001", locale: "ru" },
    { id: DEMO_IDS.parent2, name: "Бауыржан Беков", phone: "+77010000002", locale: "kk" },
  ]);

  /* ── Organisations (directory) ── */
  const verifiedAt = new Date(now.getTime() - 40 * DAY);
  const reverify = new Date(now.getTime() + 325 * DAY);
  await db.insert(s.organizations).values([
    {
      id: DEMO_IDS.centre,
      name: "Центр развития «Қадам»",
      kind: "private_centre",
      city: "Астана",
      region: "Астана",
      description: "Индивидуальные и групповые занятия для детей 2–10 лет: логопед, дефектолог, специалист по прикладному анализу поведения, психолог.",
      languages: ["ru", "kk"],
      services: ["speech_therapy", "defectology", "behavioural", "psychology", "parent_training"],
      contact: "+7 700 000 00 10",
      listedPublicly: true,
      verificationStatus: "verified",
      verificationScope: "Регистрация юридического лица; дипломы и сертификаты 4 специалистов; запись психолога в государственном реестре; отсутствие услуг с обещанием излечения.",
      verifiedAt,
      verifiedBy: DEMO_IDS.admin,
      reverifyDueAt: reverify,
      seatsContracted: 40,
      isDemo: true,
    },
    {
      id: "demo-org-shanyrak",
      name: "Общественный фонд «Шаңырақ»",
      kind: "ngo",
      city: "Шымкент",
      region: "Шымкент",
      description: "Родительские группы поддержки, консультации по правам и сопровождение семей после заключения ПМПК.",
      languages: ["kk", "ru"],
      services: ["parent_training", "rights_advice"],
      contact: "+7 700 000 00 20",
      listedPublicly: true,
      verificationStatus: "verified",
      verificationScope: "Регистрация общественного фонда; состав правления; программы для родителей.",
      verifiedAt,
      verifiedBy: DEMO_IDS.admin,
      reverifyDueAt: reverify,
      isDemo: true,
    },
    {
      id: "demo-org-kabinet-karaganda",
      name: "Кабинет психолого-педагогической коррекции №3",
      kind: "state_facility",
      city: "Караганда",
      region: "Карагандинская область",
      description: "Психолого-педагогическая поддержка по государственному образовательному заказу при наличии заключения ПМПК.",
      languages: ["ru", "kk"],
      services: ["defectology", "speech_therapy", "psychology"],
      contact: "+7 700 000 00 30",
      listedPublicly: true,
      verificationStatus: "verified",
      verificationScope: "Статус государственной организации образования; перечень услуг по государственному заказу.",
      verifiedAt,
      verifiedBy: DEMO_IDS.admin,
      reverifyDueAt: reverify,
      isDemo: true,
    },
    {
      id: "demo-org-almaty-pending",
      name: "Студия раннего развития «Балапан»",
      kind: "private_centre",
      city: "Алматы",
      region: "Алматы",
      description: "Заявка на включение в каталог.",
      languages: ["ru"],
      services: ["speech_therapy", "sensory"],
      contact: "+7 700 000 00 40",
      listedPublicly: false,
      verificationStatus: "pending",
      isDemo: true,
    },
  ]);

  await db.insert(s.memberships).values([
    { id: newId(), orgId: DEMO_IDS.centre, userId: DEMO_IDS.director, role: "director" },
    { id: newId(), orgId: DEMO_IDS.centre, userId: DEMO_IDS.specialist, role: "specialist" },
    { id: newId(), orgId: DEMO_IDS.centre, userId: DEMO_IDS.specialist2, role: "specialist" },
    { id: newId(), orgId: DEMO_IDS.centre, userId: DEMO_IDS.psychologist, role: "specialist" },
  ]);

  await db.insert(s.specialistProfiles).values([
    {
      userId: DEMO_IDS.specialist,
      profession: "speech_therapist",
      verificationStatus: "verified",
      verificationEvidence: "Диплом логопеда, проверен 2026-10-08",
      verifiedAt,
      verifiedBy: DEMO_IDS.admin,
      reverifyDueAt: reverify,
      bio: "Логопед, 9 лет работы с детьми 2–8 лет. Альтернативная коммуникация, ранняя помощь.",
    },
    {
      userId: DEMO_IDS.specialist2,
      profession: "defectologist",
      verificationStatus: "verified",
      verificationEvidence: "Диплом дефектолога, проверен 2026-10-08",
      verifiedAt,
      verifiedBy: DEMO_IDS.admin,
      reverifyDueAt: reverify,
      bio: "Дефектолог. Навыки самообслуживания, подготовка к школе.",
    },
    {
      userId: DEMO_IDS.psychologist,
      profession: "psychologist",
      registerNumber: "PSY-DEMO-0412",
      // Deliberately pending: the state register opened 2 Sep 2026 and this
      // entry has not been checked yet. Shows the gate in /admin.
      verificationStatus: "pending",
      bio: "Психолог, работа с родителями.",
    },
  ]);

  /* ── Children & practice history ── */
  type Profile = {
    name: string;
    birthYear: number;
    lang: s.Locale;
    joinedDaysAgo: number | null; // null → awaiting consent
    lead: string;
    /** Probability of practising on a given day, by week since joining. */
    engagement: (week: number) => number;
    strengths: string;
  };
  const steady = (p: number) => () => p;
  const fading = (start: number, perWeek: number) => (w: number) => Math.max(0, start - perWeek * w);

  const profiles: Profile[] = [
    { name: "Арман", birthYear: now.getFullYear() - 5, lang: "ru", joinedDaysAgo: 91, lead: DEMO_IDS.specialist, engagement: steady(0.5), strengths: "Обожает машинки и мыльные пузыри. Хорошо запоминает песни. Тяжело переносит шум в магазине." },
    { name: "Алия", birthYear: now.getFullYear() - 4, lang: "kk", joinedDaysAgo: 84, lead: DEMO_IDS.specialist2, engagement: fading(0.55, 0.04), strengths: "Любит рисовать и раскладывать предметы по цвету." },
    { name: "Тимур", birthYear: now.getFullYear() - 6, lang: "ru", joinedDaysAgo: 70, lead: DEMO_IDS.specialist, engagement: fading(0.45, 0.06), strengths: "Интересуется цифрами и часами. Любит качели." },
    { name: "Дана", birthYear: now.getFullYear() - 3, lang: "ru", joinedDaysAgo: 49, lead: DEMO_IDS.specialist, engagement: steady(0.42), strengths: "Любит музыку, танцует под знакомые песни." },
    { name: "Санжар", birthYear: now.getFullYear() - 7, lang: "kk", joinedDaysAgo: 35, lead: DEMO_IDS.specialist2, engagement: steady(0.3), strengths: "Хорошо собирает конструктор. Любит животных." },
    { name: "Амина", birthYear: now.getFullYear() - 5, lang: "ru", joinedDaysAgo: 21, lead: DEMO_IDS.specialist, engagement: steady(0.55), strengths: "Любит книги с животными и игры с водой." },
    { name: "Мирас", birthYear: now.getFullYear() - 4, lang: "ru", joinedDaysAgo: 9, lead: DEMO_IDS.specialist, engagement: steady(0.35), strengths: "Любит, когда его кружат. Легко включается в игры с движением." },
    { name: "Айша", birthYear: now.getFullYear() - 6, lang: "ru", joinedDaysAgo: 98, lead: DEMO_IDS.specialist2, engagement: fading(0.45, 0.07), strengths: "Любит пазлы и мультфильмы про животных." },
    { name: "Данияр", birthYear: now.getFullYear() - 5, lang: "kk", joinedDaysAgo: 63, lead: DEMO_IDS.specialist, engagement: fading(0.4, 0.09), strengths: "Любит лепить и строить башни." },
    { name: "Ерасыл", birthYear: now.getFullYear() - 6, lang: "kk", joinedDaysAgo: 2, lead: DEMO_IDS.specialist2, engagement: steady(0.5), strengths: "" },
    { name: "Камила", birthYear: now.getFullYear() - 3, lang: "ru", joinedDaysAgo: null, lead: DEMO_IDS.specialist, engagement: steady(0), strengths: "" },
    { name: "Әли", birthYear: now.getFullYear() - 5, lang: "kk", joinedDaysAgo: null, lead: DEMO_IDS.specialist2, engagement: steady(0), strengths: "" },
  ];

  const planSets: Record<string, { domain: s.Domain; goal: string; success: string; slugs: string[]; level?: s.PyramidLevelId }[]> = {
    a: [
      { domain: "communication", goal: "Просить желаемое любым способом: жест, звук, слово", success: "Сам инициирует просьбу хотя бы 3 раза в день", slugs: ["offer-two-choices", "pause-and-wait"], level: "cognition" },
      { domain: "joint_attention", goal: "Разделять внимание со взрослым во время игры", success: "Смотрит на взрослого, чтобы продолжить игру", slugs: ["copy-my-child"], level: "perceptual_motor" },
      { domain: "motor", goal: "Чувствовать своё тело и уверенно двигаться", success: "С удовольствием проходит «звериную» дорожку", slugs: ["animal-walks"], level: "sensorimotor" },
    ],
    b: [
      { domain: "daily_living", goal: "Самостоятельно мыть руки", success: "Выполняет последние два шага без помощи", slugs: ["handwashing-last-step-first"] },
      { domain: "learning", goal: "Сортировать предметы по одному признаку", success: "Раскладывает 8 предметов по двум цветам", slugs: ["sorting-by-colour", "picture-steps-for-a-routine"] },
    ],
    c: [
      { domain: "regulation", goal: "Спокойнее переходить от одного занятия к другому", success: "Переход без протеста в большинстве случаев", slugs: ["first-then", "movement-break"] },
      { domain: "communication", goal: "Использовать указательный жест для просьбы", success: "Показывает пальцем на желаемое", slugs: ["show-me-with-your-hand"] },
    ],
  };
  const setFor = (i: number) => (["a", "b", "c"] as const)[i % 3]!;

  const notesPool: Record<"well" | "mixed" | "hard", string[]> = {
    well: ["Сегодня сам потянулся к пузырям и сказал «ещё»!", "Получилось с первого раза, был очень доволен.", "Делали вместе с папой, всем понравилось.", ""],
    mixed: ["Начали хорошо, потом отвлёкся на телевизор.", "Получилось только два раза из пяти.", "Устал после садика, сделали коротко.", ""],
    hard: ["Сегодня не захотел, плакал. Остановились.", "Не понял, что от него нужно, попробуем завтра.", "Был слишком возбуждён после гостей.", ""],
  };

  const caseload: { childId: string; name: string }[] = [];

  for (const [idx, p] of profiles.entries()) {
    const random = rng(1000 + idx);
    const childId = idx === 0 ? "demo-child-arman" : newId();
    caseload.push({ childId, name: p.name });
    const activatedAt = p.joinedDaysAgo === null ? null : ago(p.joinedDaysAgo, 12);

    await db.insert(s.children).values({
      id: childId,
      orgId: DEMO_IDS.centre,
      displayName: p.name,
      birthYear: p.birthYear,
      homeLanguage: p.lang,
      strengths: p.strengths || null,
      status: activatedAt ? "active" : "awaiting_consent",
      createdBy: p.lead,
      createdAt: activatedAt ? new Date(activatedAt.getTime() - 2 * DAY) : ago(1, 11),
      activatedAt,
    });
    await db.insert(s.childSpecialists).values({ childId, userId: p.lead, isLead: true });

    if (!activatedAt) {
      await db.insert(s.invitations).values({
        code: p.name === "Камила" ? "KAMIL-A2026" : `DEMO${idx}-INVITE`,
        childId,
        kind: "legal_representative",
        createdBy: p.lead,
        expiresAt: new Date(now.getTime() + 14 * DAY),
      });
      continue;
    }

    // Family. The first child belongs to the demo parents; others get a fictional parent.
    let familyIds: string[];
    if (idx === 0) {
      familyIds = [DEMO_IDS.parent, DEMO_IDS.parent2];
      await db.insert(s.childCaregivers).values([
        { childId, userId: DEMO_IDS.parent, relation: "mother", isLegalRepresentative: true },
        { childId, userId: DEMO_IDS.parent2, relation: "father", isLegalRepresentative: true },
      ]);
    } else {
      const parentId = newId();
      familyIds = [parentId];
      await db.insert(s.users).values({ id: parentId, name: `Родитель (${p.name})`, phone: `+7701000${String(100 + idx).padStart(4, "0")}`, locale: p.lang });
      await db.insert(s.childCaregivers).values({ childId, userId: parentId, relation: "mother", isLegalRepresentative: true });
    }

    const grants: s.ConsentPurpose[] = idx % 4 === 3 ? ["service"] : ["service", "ai_assist"];
    if (idx === 0) grants.push("research_contact");
    await db.insert(s.consents).values(
      grants.map((purpose) => ({
        id: newId(),
        childId,
        purpose,
        grantedBy: familyIds[0]!,
        textVersion: CONSENT_TEXT_VERSION,
        locale: p.lang,
        grantedAt: activatedAt,
      })),
    );

    // Goals and the current plan.
    const set = planSets[setFor(idx)]!;
    const goalRows = set.map((g) => ({
      id: newId(),
      childId,
      createdBy: p.lead,
      domain: g.domain,
      pyramidLevel: g.level ?? null,
      title: g.goal,
      successLooksLike: g.success,
      createdAt: activatedAt,
    }));
    await db.insert(s.goals).values(goalRows);

    const noteId = newId();
    const lastSession = ago(Math.min(p.joinedDaysAgo! - 1, 6), 11);
    await db.insert(s.sessionNotes).values({
      id: noteId,
      childId,
      authorId: p.lead,
      sessionDate: lastSession,
      body:
        idx === 0
          ? "Хорошее занятие. Арман трижды сам потянулся к пузырям и один раз сказал «ещё». Устаёт к 25-й минуте. С выбором из двух машинок справляется, если подождать. Дома: продолжать паузы в любимых играх, не торопить."
          : `Занятие прошло спокойно. ${p.name} включается лучше, когда начинаем с движения. Продолжаем текущие цели.`,
    });

    const planId = newId();
    await db.insert(s.plans).values({
      id: planId,
      childId,
      sessionNoteId: noteId,
      status: "sent",
      origin: idx % 2 === 0 ? "ai_draft" : "specialist",
      noteToFamily: idx === 0 ? "Арман сегодня молодец: трижды сам попросил пузыри. На этой неделе продолжаем паузы — не спешите, ждите его сигнала." : null,
      createdBy: p.lead,
      approvedBy: p.lead,
      approvedAt: activatedAt,
      createdAt: activatedAt,
    });

    const items = set.flatMap((g, gi) =>
      g.slugs.map((slug) => ({ id: newId(), planId, goalId: goalRows[gi]!.id, activitySlug: slug, timesPerWeek: 3, adaptation: null as string | null })),
    );
    if (idx === 0) {
      items[0]!.adaptation = "Используйте две машинки — красную и синюю. Ждите, пока Арман посмотрит или потянется к одной.";
      items[1]!.adaptation = "Лучше всего работает с мыльными пузырями в ванной.";
    }
    await db.insert(s.planItems).values(items.map((it, position) => ({ ...it, position })));

    // Practice history.
    const logs: (typeof s.activityLogs.$inferInsert)[] = [];
    for (let d = p.joinedDaysAgo! - 1; d >= 0; d--) {
      const week = Math.floor((p.joinedDaysAgo! - d) / 7);
      if (random() > p.engagement(week)) continue;
      const tries = 1 + (random() < 0.35 ? 1 : 0);
      for (let t = 0; t < tries; t++) {
        const item = items[Math.floor(random() * items.length)]!;
        const roll = random();
        const how: s.HowItWent = roll < 0.55 ? "went_well" : roll < 0.85 ? "mixed" : "hard";
        const pool = notesPool[how === "went_well" ? "well" : how === "mixed" ? "mixed" : "hard"];
        const note = random() < 0.3 ? pool[Math.floor(random() * pool.length)]! : "";
        logs.push({
          id: newId(),
          planItemId: item.id,
          childId,
          loggedBy: familyIds[Math.floor(random() * familyIds.length)]!,
          howItWent: how,
          note: note || null,
          doneAt: ago(d, 19 + t),
        });
      }
    }
    if (logs.length) await db.insert(s.activityLogs).values(logs);

    // A few messages.
    const msgs: (typeof s.messages.$inferInsert)[] = [];
    if (idx === 0) {
      msgs.push(
        { id: newId(), childId, authorId: DEMO_IDS.parent, authorSide: "family", body: "Здравствуйте! Пузыри в ванной работают отлично. А с машинками он берёт обе сразу — так можно?", createdAt: ago(4, 20) },
        { id: newId(), childId, authorId: DEMO_IDS.specialist, authorSide: "specialist", body: "Здравствуйте, Сауле! Да, это нормально на первых порах. Попробуйте держать машинки чуть дальше друг от друга и подождать его взгляда. Обсудим подробнее в четверг.", createdAt: ago(3, 10) },
        { id: newId(), childId, authorId: DEMO_IDS.parent2, authorSide: "family", body: "Сегодня он сам принёс мне баночку с пузырями!", createdAt: ago(1, 21) },
      );
    } else if (idx === 3) {
      msgs.push({ id: newId(), childId, authorId: familyIds[0]!, authorSide: "family", body: "Подскажите, пожалуйста, можно ли делать «Сначала – потом» с мультиками?", createdAt: ago(2, 9) });
    } else if (idx === 2) {
      msgs.push(
        { id: newId(), childId, authorId: familyIds[0]!, authorSide: "family", body: "На этой неделе было тяжело, мало занимались.", createdAt: ago(9, 22) },
        { id: newId(), childId, authorId: p.lead, authorSide: "specialist", body: "Спасибо, что написали. Давайте на этой неделе оставим одно занятие — то, что получается легче всего.", createdAt: ago(8, 12) },
      );
    }
    if (msgs.length) await db.insert(s.messages).values(msgs);
  }

  /* ── Safety & oversight examples ── */
  await db.insert(s.safetyIncidents).values([
    {
      id: newId(),
      kind: "unproven_treatment",
      source: "message",
      childId: caseload[2]!.childId,
      reportedBy: DEMO_IDS.specialist,
      summary: "Семья спрашивает о курсе «микрополяризации» в частной клинике, предоплата 450 000 тг. Нужен разговор о доказательности.",
      status: "triaged",
      triagedBy: DEMO_IDS.admin,
      triagedAt: ago(5, 11),
      resolution: "Специалист обсудила с семьёй вопросы о доказательности и пробном занятии. Каталог не включает эту клинику.",
      createdAt: ago(6, 15),
    },
    {
      id: newId(),
      kind: "credential_complaint",
      source: "directory",
      reportedBy: null,
      summary: "Запрос: студия «Балапан» указывает в Instagram «психолог-нейрокорректор». Проверить перед включением в каталог.",
      status: "open",
      createdAt: ago(1, 14),
    },
  ]);

  await seedCommunity(db, { parent: DEMO_IDS.parent, parent2: DEMO_IDS.parent2, specialist: DEMO_IDS.specialist, psychologist: DEMO_IDS.psychologist, admin: DEMO_IDS.admin }, now);

  await audit(db, DEMO_IDS.admin, "demo.seeded", "system", null, { children: profiles.length });
}
