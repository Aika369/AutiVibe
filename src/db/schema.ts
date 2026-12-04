/**
 * AutiVibe data model.
 *
 * Design rules (see docs/DATA_MODEL.md and docs/COMPLIANCE.md):
 *  - Data minimisation: a child is stored by a display name chosen by the
 *    family (a first name or nickname), a birth YEAR, and a language. No
 *    national ID number, no full date of birth, no address, no diagnosis code.
 *  - This is an educational support record shared between a centre and a
 *    family. It is deliberately not a medical record.
 *  - Nothing reaches a specialist until a legal representative has granted
 *    the `service` consent. AI features need their own, separate consents.
 *  - Every access-relevant change is written to `audit_log`.
 */
import {
  boolean,
  index,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";

const ts = (name: string) => timestamp(name, { withTimezone: true, mode: "date" });
const createdAt = () => ts("created_at").notNull().defaultNow();

/* ───────────────────────────── People & organisations ─────────────────── */

export type Locale = "ru" | "kk" | "en";
export type PlatformRole = "user" | "platform_admin";

export const users = pgTable(
  "users",
  {
    id: text("id").primaryKey(),
    name: text("name").notNull(),
    email: text("email"),
    phone: text("phone"),
    locale: text("locale").$type<Locale>().notNull().default("ru"),
    /** How this person prefers autism to be referred to in the interface. */
    identityLanguage: text("identity_language")
      .$type<"identity_first" | "person_first">()
      .notNull()
      .default("person_first"),
    platformRole: text("platform_role").$type<PlatformRole>().notNull().default("user"),
    /** Show the daily word of support on the family page. */
    showDailyWord: boolean("show_daily_word").notNull().default(true),
    createdAt: createdAt(),
  },
  (t) => [uniqueIndex("users_email_uq").on(t.email), uniqueIndex("users_phone_uq").on(t.phone)],
);

export type OrgKind = "private_centre" | "foundation_centre" | "state_facility" | "ngo";
export type VerificationStatus = "pending" | "verified" | "rejected" | "expired";

export const organizations = pgTable("organizations", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  kind: text("kind").$type<OrgKind>().notNull(),
  city: text("city").notNull(),
  region: text("region"),
  description: text("description"),
  languages: jsonb("languages").$type<Locale[]>().notNull().default(["ru"]),
  /** Services offered, from a controlled vocabulary (see content/taxonomy). */
  services: jsonb("services").$type<string[]>().notNull().default([]),
  contact: text("contact"),
  /** Listed in the public directory only when verified AND opted in. */
  listedPublicly: boolean("listed_publicly").notNull().default(false),
  verificationStatus: text("verification_status")
    .$type<VerificationStatus>()
    .notNull()
    .default("pending"),
  /** What exactly was checked, in plain words. Shown publicly. */
  verificationScope: text("verification_scope"),
  verifiedAt: ts("verified_at"),
  verifiedBy: text("verified_by").references(() => users.id),
  reverifyDueAt: ts("reverify_due_at"),
  /** Seats contracted (children). Billing is per active child per month. */
  seatsContracted: integer("seats_contracted").notNull().default(0),
  isDemo: boolean("is_demo").notNull().default(false),
  createdAt: createdAt(),
});

export type OrgRole = "director" | "specialist";

export const memberships = pgTable(
  "memberships",
  {
    id: text("id").primaryKey(),
    orgId: text("org_id").notNull().references(() => organizations.id),
    userId: text("user_id").notNull().references(() => users.id),
    role: text("role").$type<OrgRole>().notNull(),
    createdAt: createdAt(),
  },
  (t) => [uniqueIndex("memberships_org_user_uq").on(t.orgId, t.userId)],
);

export type Profession =
  | "psychologist"
  | "defectologist"
  | "speech_therapist"
  | "aba_specialist"
  | "occupational_therapist"
  | "other";

/**
 * Professional credentials. Psychologists must be cross-checked against the
 * state register created by the Law on Psychological Activity (in force
 * 2 Sep 2026) before they can be shown in the directory or assigned a child.
 */
export const specialistProfiles = pgTable("specialist_profiles", {
  userId: text("user_id").primaryKey().references(() => users.id),
  profession: text("profession").$type<Profession>().notNull(),
  registerNumber: text("register_number"),
  verificationStatus: text("verification_status")
    .$type<VerificationStatus>()
    .notNull()
    .default("pending"),
  /** e.g. "State register of psychologists, entry checked 2026-11-10". */
  verificationEvidence: text("verification_evidence"),
  verifiedAt: ts("verified_at"),
  verifiedBy: text("verified_by").references(() => users.id),
  reverifyDueAt: ts("reverify_due_at"),
  bio: text("bio"),
  createdAt: createdAt(),
});

/* ───────────────────────────── Children & families ────────────────────── */

export type ChildStatus = "awaiting_consent" | "active" | "paused" | "closed";

export const children = pgTable(
  "children",
  {
    id: text("id").primaryKey(),
    orgId: text("org_id").notNull().references(() => organizations.id),
    /** A first name or nickname chosen by the family. Never a full legal name. */
    displayName: text("display_name").notNull(),
    birthYear: integer("birth_year").notNull(),
    homeLanguage: text("home_language").$type<Locale>().notNull().default("ru"),
    /** Free-text notes from the family on what the child enjoys / finds hard. */
    strengths: text("strengths"),
    status: text("status").$type<ChildStatus>().notNull().default("awaiting_consent"),
    createdBy: text("created_by").notNull().references(() => users.id),
    createdAt: createdAt(),
    activatedAt: ts("activated_at"),
  },
  (t) => [index("children_org_idx").on(t.orgId)],
);

export const childSpecialists = pgTable(
  "child_specialists",
  {
    childId: text("child_id").notNull().references(() => children.id),
    userId: text("user_id").notNull().references(() => users.id),
    isLead: boolean("is_lead").notNull().default(false),
    createdAt: createdAt(),
  },
  (t) => [uniqueIndex("child_specialists_uq").on(t.childId, t.userId)],
);

export const childCaregivers = pgTable(
  "child_caregivers",
  {
    childId: text("child_id").notNull().references(() => children.id),
    userId: text("user_id").notNull().references(() => users.id),
    relation: text("relation").notNull(),
    /** Only a legal representative may grant consent or invite caregivers. */
    isLegalRepresentative: boolean("is_legal_representative").notNull().default(false),
    createdAt: createdAt(),
  },
  (t) => [uniqueIndex("child_caregivers_uq").on(t.childId, t.userId)],
);

export type InvitationKind = "legal_representative" | "caregiver";

export const invitations = pgTable("invitations", {
  code: text("code").primaryKey(),
  childId: text("child_id").notNull().references(() => children.id),
  kind: text("kind").$type<InvitationKind>().notNull(),
  createdBy: text("created_by").notNull().references(() => users.id),
  expiresAt: ts("expires_at").notNull(),
  usedAt: ts("used_at"),
  usedBy: text("used_by").references(() => users.id),
  createdAt: createdAt(),
});

/**
 * Granular, unbundled consent. One row per purpose per grant; revocation
 * closes the row rather than deleting it, so the history is auditable.
 */
export type ConsentPurpose =
  | "service" // keep the shared support record with this centre (required)
  | "ai_assist" // let AI draft plans / summaries from this child's record
  | "ai_cross_border" // send de-identified text to an AI provider outside KZ
  | "research_contact"; // be contacted about ethics-approved studies

export const consents = pgTable(
  "consents",
  {
    id: text("id").primaryKey(),
    childId: text("child_id").notNull().references(() => children.id),
    purpose: text("purpose").$type<ConsentPurpose>().notNull(),
    grantedBy: text("granted_by").notNull().references(() => users.id),
    /** Version of the consent wording the person actually saw. */
    textVersion: text("text_version").notNull(),
    locale: text("locale").$type<Locale>().notNull(),
    grantedAt: ts("granted_at").notNull().defaultNow(),
    revokedAt: ts("revoked_at"),
    revokedBy: text("revoked_by").references(() => users.id),
  },
  (t) => [index("consents_child_idx").on(t.childId, t.purpose)],
);

/* ───────────────────────────── Goals, plans, practice ─────────────────── */

export type Domain =
  | "communication"
  | "joint_attention"
  | "play"
  | "daily_living"
  | "regulation"
  | "motor"
  | "learning";

export type PyramidLevelId = "reflexes" | "sensory" | "sensorimotor" | "perceptual_motor" | "cognition";

export type GoalStatus = "active" | "achieved" | "paused";

export const goals = pgTable(
  "goals",
  {
    id: text("id").primaryKey(),
    childId: text("child_id").notNull().references(() => children.id),
    createdBy: text("created_by").notNull().references(() => users.id),
    domain: text("domain").$type<Domain>().notNull(),
    /** Level of the Pyramid of Learning the specialist places this goal at (optional). */
    pyramidLevel: text("pyramid_level").$type<PyramidLevelId>(),
    title: text("title").notNull(),
    /** What "it is working" looks like, in the specialist's own words. */
    successLooksLike: text("success_looks_like"),
    status: text("status").$type<GoalStatus>().notNull().default("active"),
    createdAt: createdAt(),
  },
  (t) => [index("goals_child_idx").on(t.childId)],
);

/** A specialist's note after a session. Source material for a home plan. */
export const sessionNotes = pgTable(
  "session_notes",
  {
    id: text("id").primaryKey(),
    childId: text("child_id").notNull().references(() => children.id),
    authorId: text("author_id").notNull().references(() => users.id),
    body: text("body").notNull(),
    sessionDate: ts("session_date").notNull(),
    createdAt: createdAt(),
  },
  (t) => [index("session_notes_child_idx").on(t.childId)],
);

export type PlanStatus = "draft" | "sent" | "archived";
export type DraftOrigin = "specialist" | "ai_draft";

export const plans = pgTable(
  "plans",
  {
    id: text("id").primaryKey(),
    childId: text("child_id").notNull().references(() => children.id),
    sessionNoteId: text("session_note_id").references(() => sessionNotes.id),
    status: text("status").$type<PlanStatus>().notNull().default("draft"),
    /** Who produced the first draft. A human always approves before sending. */
    origin: text("origin").$type<DraftOrigin>().notNull().default("specialist"),
    aiRunId: text("ai_run_id"),
    /** A short message from the specialist shown at the top of the plan. */
    noteToFamily: text("note_to_family"),
    createdBy: text("created_by").notNull().references(() => users.id),
    approvedBy: text("approved_by").references(() => users.id),
    approvedAt: ts("approved_at"),
    createdAt: createdAt(),
  },
  (t) => [index("plans_child_idx").on(t.childId, t.status)],
);

export const planItems = pgTable(
  "plan_items",
  {
    id: text("id").primaryKey(),
    planId: text("plan_id").notNull().references(() => plans.id),
    goalId: text("goal_id").references(() => goals.id),
    /** Slug of an activity in the reviewed library (src/content/activities). */
    activitySlug: text("activity_slug").notNull(),
    /** The specialist's adaptation for this child, shown to the family. */
    adaptation: text("adaptation"),
    timesPerWeek: integer("times_per_week").notNull().default(3),
    position: integer("position").notNull().default(0),
  },
  (t) => [index("plan_items_plan_idx").on(t.planId)],
);

export type HowItWent = "went_well" | "mixed" | "hard";

export const activityLogs = pgTable(
  "activity_logs",
  {
    id: text("id").primaryKey(),
    planItemId: text("plan_item_id").notNull().references(() => planItems.id),
    childId: text("child_id").notNull().references(() => children.id),
    loggedBy: text("logged_by").notNull().references(() => users.id),
    howItWent: text("how_it_went").$type<HowItWent>().notNull(),
    note: text("note"),
    doneAt: ts("done_at").notNull().defaultNow(),
  },
  (t) => [index("activity_logs_child_idx").on(t.childId, t.doneAt)],
);

/** Asynchronous notes between family and specialist. Not a clinical advice line. */
export const messages = pgTable(
  "messages",
  {
    id: text("id").primaryKey(),
    childId: text("child_id").notNull().references(() => children.id),
    authorId: text("author_id").notNull().references(() => users.id),
    authorSide: text("author_side").$type<"family" | "specialist">().notNull(),
    body: text("body").notNull(),
    createdAt: createdAt(),
  },
  (t) => [index("messages_child_idx").on(t.childId, t.createdAt)],
);

/** Pre-session summary of home practice, drafted for the specialist. */
export const summaries = pgTable(
  "summaries",
  {
    id: text("id").primaryKey(),
    childId: text("child_id").notNull().references(() => children.id),
    periodStart: ts("period_start").notNull(),
    periodEnd: ts("period_end").notNull(),
    /** Counts computed in code, never by a language model. */
    facts: jsonb("facts").$type<Record<string, unknown>>().notNull(),
    narrative: text("narrative").notNull(),
    origin: text("origin").$type<"template" | "ai_draft">().notNull(),
    aiRunId: text("ai_run_id"),
    requestedBy: text("requested_by").notNull().references(() => users.id),
    createdAt: createdAt(),
  },
  (t) => [index("summaries_child_idx").on(t.childId, t.createdAt)],
);

/* ───────────────────────────── AI oversight & safety ──────────────────── */

export type AiFeature = "draft_plan" | "progress_summary" | "question_prep" | "navigator";
export type GuardrailAction = "allow" | "redirect" | "escalate" | "blocked_output";

/**
 * One row per AI invocation. Inputs are stored only after redaction.
 * Reviewed by the clinical lead (see /admin/ai and docs/AI_SAFETY.md).
 */
export const aiRuns = pgTable(
  "ai_runs",
  {
    id: text("id").primaryKey(),
    feature: text("feature").$type<AiFeature>().notNull(),
    actorId: text("actor_id").references(() => users.id),
    childId: text("child_id").references(() => children.id),
    provider: text("provider").notNull(),
    model: text("model"),
    residency: text("residency").$type<"kz" | "abroad" | "none">().notNull(),
    inputRedacted: text("input_redacted").notNull(),
    output: text("output"),
    guardrailAction: text("guardrail_action").$type<GuardrailAction>().notNull(),
    guardrailCategories: jsonb("guardrail_categories").$type<string[]>().notNull().default([]),
    /** For drafts: did the human accept as-is, edit, or discard? */
    humanDecision: text("human_decision").$type<"accepted" | "edited" | "discarded" | null>(),
    latencyMs: integer("latency_ms"),
    createdAt: createdAt(),
  },
  (t) => [index("ai_runs_created_idx").on(t.createdAt)],
);

export type IncidentKind =
  | "risk_of_harm"
  | "unproven_treatment"
  | "credential_complaint"
  | "data_incident"
  | "ai_output_blocked"
  | "other";
export type IncidentStatus = "open" | "triaged" | "resolved";

export const safetyIncidents = pgTable(
  "safety_incidents",
  {
    id: text("id").primaryKey(),
    kind: text("kind").$type<IncidentKind>().notNull(),
    source: text("source").notNull(),
    childId: text("child_id").references(() => children.id),
    reportedBy: text("reported_by").references(() => users.id),
    /** Redacted excerpt. Never the raw text. */
    summary: text("summary").notNull(),
    status: text("status").$type<IncidentStatus>().notNull().default("open"),
    triagedBy: text("triaged_by").references(() => users.id),
    triagedAt: ts("triaged_at"),
    resolution: text("resolution"),
    createdAt: createdAt(),
  },
  (t) => [index("incidents_status_idx").on(t.status, t.createdAt)],
);

export const auditLog = pgTable(
  "audit_log",
  {
    id: text("id").primaryKey(),
    actorId: text("actor_id").references(() => users.id),
    action: text("action").notNull(),
    entity: text("entity").notNull(),
    entityId: text("entity_id"),
    meta: jsonb("meta").$type<Record<string, unknown>>(),
    createdAt: createdAt(),
  },
  (t) => [index("audit_created_idx").on(t.createdAt)],
);

/* ───────────────────────────── Sign-in ────────────────────────────────── */

export const loginCodes = pgTable("login_codes", {
  id: text("id").primaryKey(),
  identifier: text("identifier").notNull(),
  codeHash: text("code_hash").notNull(),
  attempts: integer("attempts").notNull().default(0),
  expiresAt: ts("expires_at").notNull(),
  usedAt: ts("used_at"),
  createdAt: createdAt(),
});

export const sessions = pgTable("sessions", {
  tokenHash: text("token_hash").primaryKey(),
  userId: text("user_id").notNull().references(() => users.id),
  expiresAt: ts("expires_at").notNull(),
  createdAt: createdAt(),
});

/* ───────────────────────────── Community ──────────────────────────────── */
/*
 * Parents' community: groups by topic, child age and city; posts, questions
 * and stories; comments; private messages between parents.
 * Moderation rules live in src/lib/community.ts and docs/COMMUNITY.md.
 * Children are never the subject of a profile; posts are text only.
 */

export type MentorStatus = "none" | "pending" | "approved" | "declined";

export const communityProfiles = pgTable("community_profiles", {
  userId: text("user_id").primaryKey().references(() => users.id),
  /** Shown publicly. May be a pseudonym. */
  displayName: text("display_name").notNull(),
  city: text("city"),
  bio: text("bio"),
  acceptsMessages: boolean("accepts_messages").notNull().default(true),
  mentorStatus: text("mentor_status").$type<MentorStatus>().notNull().default("none"),
  mentorNote: text("mentor_note"),
  status: text("status").$type<"active" | "suspended">().notNull().default("active"),
  rulesAcceptedAt: ts("rules_accepted_at").notNull(),
  createdAt: createdAt(),
});

export type PostKind = "post" | "question" | "story";
export type ModerationStatus = "published" | "held" | "removed";

export const communityPosts = pgTable(
  "community_posts",
  {
    id: text("id").primaryKey(),
    groupSlug: text("group_slug").notNull(),
    authorId: text("author_id").notNull().references(() => users.id),
    kind: text("kind").$type<PostKind>().notNull().default("post"),
    /** Shown as "a parent"; moderators still see the author. */
    anonymous: boolean("anonymous").notNull().default(false),
    title: text("title").notNull(),
    body: text("body").notNull(),
    tags: jsonb("tags").$type<string[]>().notNull().default([]),
    status: text("status").$type<ModerationStatus>().notNull().default("published"),
    heldReason: text("held_reason"),
    createdAt: createdAt(),
    lastActivityAt: ts("last_activity_at").notNull().defaultNow(),
  },
  (t) => [index("posts_group_idx").on(t.groupSlug, t.lastActivityAt), index("posts_status_idx").on(t.status)],
);

export const communityComments = pgTable(
  "community_comments",
  {
    id: text("id").primaryKey(),
    postId: text("post_id").notNull().references(() => communityPosts.id),
    authorId: text("author_id").notNull().references(() => users.id),
    body: text("body").notNull(),
    status: text("status").$type<ModerationStatus>().notNull().default("published"),
    heldReason: text("held_reason"),
    createdAt: createdAt(),
  },
  (t) => [index("comments_post_idx").on(t.postId, t.createdAt)],
);

export const communityThanks = pgTable(
  "community_thanks",
  {
    targetType: text("target_type").$type<"post" | "comment">().notNull(),
    targetId: text("target_id").notNull(),
    userId: text("user_id").notNull().references(() => users.id),
    createdAt: createdAt(),
  },
  (t) => [uniqueIndex("thanks_uq").on(t.targetType, t.targetId, t.userId)],
);

export type ReportTarget = "post" | "comment" | "conversation" | "user";

export const communityReports = pgTable(
  "community_reports",
  {
    id: text("id").primaryKey(),
    targetType: text("target_type").$type<ReportTarget>().notNull(),
    targetId: text("target_id").notNull(),
    reporterId: text("reporter_id").notNull().references(() => users.id),
    reason: text("reason").notNull(),
    details: text("details"),
    status: text("status").$type<"open" | "resolved">().notNull().default("open"),
    resolution: text("resolution"),
    resolvedBy: text("resolved_by").references(() => users.id),
    createdAt: createdAt(),
  },
  (t) => [index("reports_status_idx").on(t.status, t.createdAt)],
);

export type ConversationStatus = "requested" | "accepted" | "declined" | "blocked";

/** A private conversation between two parents. Starts as a request the other person must accept. */
export const conversations = pgTable(
  "conversations",
  {
    id: text("id").primaryKey(),
    /** The two participants, stored in sorted order so a pair has one row. */
    userA: text("user_a").notNull().references(() => users.id),
    userB: text("user_b").notNull().references(() => users.id),
    requestedBy: text("requested_by").notNull().references(() => users.id),
    status: text("status").$type<ConversationStatus>().notNull().default("requested"),
    blockedBy: text("blocked_by").references(() => users.id),
    createdAt: createdAt(),
    lastMessageAt: ts("last_message_at").notNull().defaultNow(),
  },
  (t) => [uniqueIndex("conversations_pair_uq").on(t.userA, t.userB)],
);

export const directMessages = pgTable(
  "direct_messages",
  {
    id: text("id").primaryKey(),
    conversationId: text("conversation_id").notNull().references(() => conversations.id),
    senderId: text("sender_id").notNull().references(() => users.id),
    body: text("body").notNull(),
    createdAt: createdAt(),
    readAt: ts("read_at"),
  },
  (t) => [index("dm_conversation_idx").on(t.conversationId, t.createdAt)],
);

/* ───────────────────────────── Parent wellbeing ───────────────────────── */

/** Private to the parent. Not visible to specialists, the centre or other parents. */
export const wellbeingCheckins = pgTable(
  "wellbeing_checkins",
  {
    id: text("id").primaryKey(),
    userId: text("user_id").notNull().references(() => users.id),
    /** 1 = very hard … 5 = very good */
    score: integer("score").notNull(),
    note: text("note"),
    createdAt: createdAt(),
  },
  (t) => [index("wellbeing_user_idx").on(t.userId, t.createdAt)],
);
