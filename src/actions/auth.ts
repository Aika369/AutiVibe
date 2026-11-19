"use server";

import { redirect } from "next/navigation";
import { and, desc, eq, gt, isNull } from "drizzle-orm";
import { getDb } from "@/db/client";
import { loginCodes, users, type Locale } from "@/db/schema";
import { DEMO_IDS } from "@/db/seed";
import { config } from "@/lib/config";
import { newId, sha256, sixDigitCode } from "@/lib/ids";
import { audit } from "@/lib/audit";
import { createSession, destroySession, getViewer, homeFor, setLocaleCookie } from "@/lib/session";

const MAX_ATTEMPTS = 5;
const CODE_MINUTES = 10;

/** Normalise a phone (+7XXXXXXXXXX) or e-mail. Returns null when it is neither. */
function parseIdentifier(raw: string): { kind: "phone" | "email"; value: string } | null {
  const v = raw.trim();
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return { kind: "email", value: v.toLowerCase() };
  let digits = v.replace(/[^\d]/g, "");
  if (digits.length === 11 && digits.startsWith("8")) digits = "7" + digits.slice(1);
  if (digits.length === 10) digits = "7" + digits;
  if (digits.length === 11 && digits.startsWith("7")) return { kind: "phone", value: "+" + digits };
  return null;
}

function safeNext(next: unknown): string {
  return typeof next === "string" && next.startsWith("/") && !next.startsWith("//") ? next : "";
}

export async function requestCode(formData: FormData): Promise<void> {
  const id = parseIdentifier(String(formData.get("identifier") ?? ""));
  const next = safeNext(formData.get("next"));
  if (!id) redirect(`/login?error=identifier${next ? `&next=${encodeURIComponent(next)}` : ""}`);

  const db = await getDb();
  const code = sixDigitCode();
  await db.insert(loginCodes).values({
    id: newId(),
    identifier: id.value,
    codeHash: sha256(`${id.value}:${code}`),
    expiresAt: new Date(Date.now() + CODE_MINUTES * 60_000),
  });

  // Delivery. Before launch, replace with a Kazakhstan-based SMS / e-mail provider.
  if (config.codeDelivery === "console") {
    console.info(`[autivibe] sign-in code for ${id.value}: ${code}`);
  }

  const [existing] = await db
    .select({ id: users.id })
    .from(users)
    .where(id.kind === "email" ? eq(users.email, id.value) : eq(users.phone, id.value));
  const params = new URLSearchParams({ to: id.value, step: "code" });
  if (!existing) params.set("new", "1");
  if (next) params.set("next", next);
  redirect(`/login?${params}`);
}

export async function verifyCode(formData: FormData): Promise<void> {
  const id = parseIdentifier(String(formData.get("identifier") ?? ""));
  const code = String(formData.get("code") ?? "").replace(/\D/g, "");
  const next = safeNext(formData.get("next"));
  const back = (error: string) => {
    const p = new URLSearchParams({ step: "code", error });
    if (id) p.set("to", id.value);
    if (next) p.set("next", next);
    redirect(`/login?${p}`);
  };
  if (!id || code.length !== 6) back("code");

  const db = await getDb();
  const [row] = await db
    .select()
    .from(loginCodes)
    .where(and(eq(loginCodes.identifier, id!.value), isNull(loginCodes.usedAt), gt(loginCodes.expiresAt, new Date())))
    .orderBy(desc(loginCodes.createdAt))
    .limit(1);
  if (!row || row.attempts >= MAX_ATTEMPTS) back("code");

  if (row!.codeHash !== sha256(`${id!.value}:${code}`)) {
    await db.update(loginCodes).set({ attempts: row!.attempts + 1 }).where(eq(loginCodes.id, row!.id));
    back("code");
  }
  await db.update(loginCodes).set({ usedAt: new Date() }).where(eq(loginCodes.id, row!.id));

  let [user] = await db
    .select()
    .from(users)
    .where(id!.kind === "email" ? eq(users.email, id!.value) : eq(users.phone, id!.value));
  if (!user) {
    const name = String(formData.get("name") ?? "").trim().slice(0, 80) || id!.value;
    [user] = await db
      .insert(users)
      .values({ id: newId(), name, ...(id!.kind === "email" ? { email: id!.value } : { phone: id!.value }) })
      .returning();
  }
  await createSession(db, user!.id);
  await audit(db, user!.id, "auth.signed_in", "user", user!.id, { method: id!.kind });
  const viewer = await getViewer();
  redirect(next || (viewer ? homeFor(viewer) : "/"));
}

const DEMO_PERSONAS = new Set<string>([
  DEMO_IDS.specialist,
  DEMO_IDS.parent,
  DEMO_IDS.parent2,
  DEMO_IDS.director,
  DEMO_IDS.admin,
  DEMO_IDS.psychologist,
]);

export async function demoSignIn(formData: FormData): Promise<void> {
  if (!config.demoMode) redirect("/login");
  const userId = String(formData.get("persona") ?? "");
  if (!DEMO_PERSONAS.has(userId)) redirect("/login");
  const db = await getDb();
  await createSession(db, userId);
  await audit(db, userId, "auth.demo_signed_in", "user", userId);
  const viewer = await getViewer();
  redirect(viewer ? homeFor(viewer) : "/");
}

export async function signOut(): Promise<void> {
  await destroySession();
  redirect("/");
}

const LOCALES: Locale[] = ["ru", "kk", "en"];

export async function changeLocale(formData: FormData): Promise<void> {
  const locale = String(formData.get("locale")) as Locale;
  const back = safeNext(formData.get("back")) || "/";
  if (!LOCALES.includes(locale)) redirect(back);
  await setLocaleCookie(locale);
  const viewer = await getViewer();
  if (viewer) {
    const db = await getDb();
    await db.update(users).set({ locale }).where(eq(users.id, viewer.user.id));
  }
  redirect(back);
}

export async function saveSettings(formData: FormData): Promise<void> {
  const viewer = await getViewer();
  if (!viewer) redirect("/login");
  const locale = String(formData.get("locale")) as Locale;
  const identity = String(formData.get("identityLanguage"));
  const db = await getDb();
  await db
    .update(users)
    .set({
      ...(LOCALES.includes(locale) ? { locale } : {}),
      ...(identity === "identity_first" || identity === "person_first" ? { identityLanguage: identity } : {}),
    })
    .where(eq(users.id, viewer.user.id));
  if (LOCALES.includes(locale)) await setLocaleCookie(locale);
  redirect("/settings?saved=1");
}

