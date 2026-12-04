/**
 * Demo community content. All people are fictional. Called from seedDemo().
 */
import type { Db } from "./client";
import * as s from "./schema";
import { newId } from "@/lib/ids";

const DAY = 86_400_000;

export async function seedCommunity(db: Db, ids: { parent: string; parent2: string; specialist: string; psychologist: string; admin: string }, now = new Date()) {
  const ago = (d: number, h = 0) => new Date(now.getTime() - d * DAY - h * 3_600_000);
  const dinara = "demo-user-dinara";
  const aigul = "demo-user-aigul";
  const erlan = "demo-user-erlan";
  const asel = "demo-user-asel";

  await db.insert(s.users).values([
    { id: dinara, name: "Динара Ж.", phone: "+77020000101", locale: "ru" },
    { id: aigul, name: "Айгуль Т.", phone: "+77020000102", locale: "ru" },
    { id: erlan, name: "Ерлан С.", phone: "+77020000103", locale: "kk" },
    { id: asel, name: "Асель М.", phone: "+77020000104", locale: "ru" },
  ]);

  const joined = ago(60);
  await db.insert(s.communityProfiles).values([
    { userId: ids.parent, displayName: "Сауле", city: "Астана", bio: "Мама Армана, 5 лет", rulesAcceptedAt: joined },
    { userId: ids.parent2, displayName: "Бауыржан", city: "Астана", bio: "Арманның әкесі", rulesAcceptedAt: joined },
    { userId: ids.specialist, displayName: "Мадина Касымова", city: "Астана", acceptsMessages: false, rulesAcceptedAt: joined },
    { userId: dinara, displayName: "Динара", city: "Шымкент", bio: "Мама дочки 3 лет", rulesAcceptedAt: ago(20) },
    { userId: aigul, displayName: "Айгуль", city: "Алматы", bio: "Мама сына 11 лет. Прошли ПМПК, инклюзию, школу.", mentorStatus: "approved", mentorNote: "Девять лет рядом с сыном: ранняя помощь, ПМПК, инклюзивная школа. Хочу поддерживать тех, кто только начинает.", rulesAcceptedAt: ago(90) },
    { userId: erlan, displayName: "Ерлан", city: "Қарағанды", rulesAcceptedAt: ago(30) },
    { userId: asel, displayName: "Асель", city: "Шымкент", mentorStatus: "pending", mentorNote: "Мы с дочкой прошли путь от первых вопросов до садика с тьютором. Могу рассказать про Шымкент и плавание.", rulesAcceptedAt: ago(40) },
  ]);

  type P = typeof s.communityPosts.$inferInsert;
  type C = typeof s.communityComments.$inferInsert;
  const post = (p: Omit<P, "id">) => ({ id: newId(), ...p });
  const posts: P[] = [];
  const comments: C[] = [];

  const p1 = post({ groupSlug: "first-steps", authorId: dinara, kind: "question", title: "Нам только что сказали «похоже на аутизм». С чего начать?", body: "Дочке 2 года 10 месяцев, почти не говорит. Невролог сказал, что похоже на РАС, и направил дальше. Я в растерянности: куда идти сначала, что делать дома уже сейчас?", tags: ["первыешаги"], createdAt: ago(9, 3), lastActivityAt: ago(8, 1) });
  posts.push(p1);
  comments.push(
    { id: newId(), postId: p1.id, authorId: aigul, body: "Динара, обнимаю. Мы были на вашем месте 9 лет назад. Первое, что помогло, — записывать всё, что замечаете, и снимать короткие видео. Второе — не ждать диагноза, чтобы начинать играть по-новому. И посмотрите путеводитель в приложении, раздел про ПМПК — это ключевой документ.", createdAt: ago(9, 1) },
    { id: newId(), postId: p1.id, authorId: ids.specialist, body: "Здравствуйте! Хороший первый шаг — договориться об оценке развития у специалистов и параллельно получить заключение ПМПК: оно открывает доступ к занятиям по госзаказу. Дома уже сейчас можно делать простые вещи: давать выбор из двух любимых предметов и ждать любого сигнала, повторять за ребёнком в игре. Это общая информация — конкретный план составит специалист, который увидит вашу дочь.", createdAt: ago(8, 1) },
  );

  const p2 = post({ groupSlug: "pmpk-rights", authorId: aigul, kind: "post", title: "Как мы получали заключение ПМПК в Алматы — по шагам", body: "1. Записались по месту жительства, взяли выписку от педиатра, заключения специалистов и видео.\n2. На комиссии было три специалиста, сын нервничал — разрешили сделать перерыв.\n3. Заключение получили через неделю.\n4. С ним пошли в кабинет коррекции — встали в очередь, через два месяца начали занятия.\nСохраняйте копии всего! #пмпк #алматы", tags: ["пмпк", "алматы"], createdAt: ago(14), lastActivityAt: ago(6) });
  posts.push(p2);
  comments.push({ id: newId(), postId: p2.id, authorId: ids.parent, body: "Спасибо, очень помогло! А в очереди вам давали подтверждение номера?", createdAt: ago(6) });

  const p3 = post({ groupSlug: "ask-specialist", authorId: ids.parent, kind: "question", title: "Как понять, что в магазине уже перегрузка?", body: "Арман в магазине сначала спокоен, а потом резко начинает плакать и ложится на пол. Можно ли заметить заранее, что ему становится слишком много?", tags: ["сенсорика"], createdAt: ago(4, 5), lastActivityAt: ago(3) });
  posts.push(p3);
  comments.push(
    { id: newId(), postId: p3.id, authorId: ids.specialist, body: "Сауле, у многих детей есть ранние признаки: ребёнок закрывает уши, ускоряется или, наоборот, замирает, чаще трогает себя или одежду, перестаёт откликаться. Помогает короткий заранее понятный маршрут, наушники и «тихое место», куда можно отойти. Обсудим на занятии, что замечаете именно у Армана.", createdAt: ago(3, 2) },
    { id: newId(), postId: p3.id, authorId: dinara, body: "У нас помогают наушники и список покупок картинками — дочка сама отмечает, что взяли.", createdAt: ago(3) },
  );

  const p4 = post({ groupSlug: "ask-specialist", authorId: erlan, kind: "question", title: "Сколько экранного времени допустимо в 6 лет?", body: "Сын может часами смотреть видео про поезда. Если забираем планшет — истерика. Как найти баланс?", tags: ["экраны"], createdAt: ago(1, 6), lastActivityAt: ago(1, 6) });
  posts.push(p4);

  const p5 = post({ groupSlug: "dads", authorId: ids.parent2, kind: "post", title: "Әкелер, балаңызбен қандай ойын ойнайсыз?", body: "Арман екеуміз «аю» мен «бақа» болып жүреміз — оған қатты ұнайды. Сіздер не ойнайсыздар? #әкелер", tags: ["әкелер"], createdAt: ago(5), lastActivityAt: ago(2) });
  posts.push(p5);
  comments.push({ id: newId(), postId: p5.id, authorId: erlan, body: "Біз көрпеде тербелеміз, анасы екеуміз ұстаймыз. Ұлым күліп, «тағы» деп сұрайды!", createdAt: ago(2) });

  const p6 = post({ groupSlug: "parent-wellbeing", authorId: dinara, kind: "post", anonymous: true, title: "Иногда очень устаю и чувствую себя одной", body: "Муж много работает, родные далеко. Иногда к вечеру нет сил ни на что. Как вы находите время для себя?", tags: [], createdAt: ago(3), lastActivityAt: ago(1) });
  posts.push(p6);
  comments.push(
    { id: newId(), postId: p6.id, authorId: aigul, body: "Вы не одна. Мне помогло договориться с сестрой о двух часах в субботу — только для себя. И разрешить себе не делать всё идеально.", createdAt: ago(2) },
    { id: newId(), postId: p6.id, authorId: asel, body: "Пишите, если захотите просто поговорить. Мы рядом.", createdAt: ago(1) },
  );

  const p7 = post({ groupSlug: "movement", authorId: asel, kind: "question", title: "Плавание в Шымкенте — где есть адаптивные группы?", body: "Дочке 4 года, очень любит воду. Ищем бассейн, где тренер умеет работать с особыми детьми. #плавание #шымкент", tags: ["плавание", "шымкент"], createdAt: ago(7), lastActivityAt: ago(5) });
  posts.push(p7);
  comments.push({ id: newId(), postId: p7.id, authorId: dinara, body: "Мы тоже ищем! Напишите, если найдёте.", createdAt: ago(5) });

  // Held for moderation: mentions an unproven method.
  posts.push(post({ groupSlug: "first-steps", authorId: erlan, kind: "question", title: "Кто пробовал микрополяризацию?", body: "Нам в частной клинике предлагают курс микрополяризации за 450 000 тг, говорят, что заговорит. Стоит ли?", tags: [], status: "held", heldReason: "unproven_treatment", createdAt: ago(0, 5), lastActivityAt: ago(0, 5) }));

  await db.insert(s.communityPosts).values(posts);
  await db.insert(s.communityComments).values(comments);

  // A comment that got reported for selling.
  const sellComment = { id: newId(), postId: p7.id, authorId: asel, body: "Есть знакомый тренер, могу дать контакт в личных сообщениях.", createdAt: ago(4) };
  await db.insert(s.communityComments).values(sellComment);
  await db.insert(s.communityReports).values({ id: newId(), targetType: "comment", targetId: sellComment.id, reporterId: dinara, reason: "selling", details: "Похоже на рекламу тренера.", createdAt: ago(3) });

  await db.insert(s.communityThanks).values([
    { targetType: "post", targetId: p2.id, userId: ids.parent },
    { targetType: "post", targetId: p2.id, userId: dinara },
    { targetType: "post", targetId: p2.id, userId: asel },
    { targetType: "post", targetId: p6.id, userId: aigul },
    { targetType: "post", targetId: p5.id, userId: erlan },
    { targetType: "comment", targetId: comments[1]!.id!, userId: dinara },
  ]);

  // Private messages: an accepted conversation, and an incoming request for Saule.
  const [a, b] = [ids.parent, dinara].sort() as [string, string];
  const conv = { id: newId(), userA: a, userB: b, requestedBy: dinara, status: "accepted" as const, createdAt: ago(3), lastMessageAt: ago(1, 2) };
  await db.insert(s.conversations).values(conv);
  await db.insert(s.directMessages).values([
    { id: newId(), conversationId: conv.id, senderId: dinara, body: "Сауле, здравствуйте! Видела ваш вопрос про магазин. У нас похожее. Можно спросить, какие наушники вы берёте?", createdAt: ago(3), readAt: ago(3) },
    { id: newId(), conversationId: conv.id, senderId: ids.parent, body: "Здравствуйте, Динара! Обычные строительные, детского размера. Арман сначала не хотел, привыкали дома по 5 минут.", createdAt: ago(2), readAt: ago(2) },
    { id: newId(), conversationId: conv.id, senderId: dinara, body: "Спасибо большое! Попробуем так же 🙏", createdAt: ago(1, 2) },
  ]);
  const [c, d] = [ids.parent, erlan].sort() as [string, string];
  const req = { id: newId(), userA: c, userB: d, requestedBy: erlan, status: "requested" as const, createdAt: ago(0, 8), lastMessageAt: ago(0, 8) };
  await db.insert(s.conversations).values(req);
  await db.insert(s.directMessages).values({ id: newId(), conversationId: req.id, senderId: erlan, body: "Сәлеметсіз бе! Сіздің ПМПК туралы сұрағыңызды көрдім. Астанада қай кабинетке бардыңыздар?", createdAt: ago(0, 8) });

  // Saule's private wellbeing check-ins.
  await db.insert(s.wellbeingCheckins).values([
    { id: newId(), userId: ids.parent, score: 3, createdAt: ago(28) },
    { id: newId(), userId: ids.parent, score: 2, note: "Много болели, не спали.", createdAt: ago(21) },
    { id: newId(), userId: ids.parent, score: 3, createdAt: ago(14) },
    { id: newId(), userId: ids.parent, score: 4, createdAt: ago(7) },
  ]);
}
