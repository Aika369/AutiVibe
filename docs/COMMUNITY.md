# Community, gentle gamification, wellbeing and the pyramid

Added from the first AutiVibe business plan (community forum, peer mentors, specialist answers, parent support) and the "Pyramid of learning" (Williams & Shellenberger, 2020 version as described by M. V. Solovyova). The principle: **a calm, moderated space for parents — not a feed that competes for attention.**

## Community (`/community`)

| Piece | How it works | Code |
|---|---|---|
| Joining | A parent picks a display name (first name + initial by default), city and accepts the rules. Professionals join under their real name and profession. | `src/actions/community.ts` `joinCommunity` |
| Groups | 21 groups: 11 topics (first steps, ask a specialist, PMPK and rights, communication, movement, sleep and food, school, dads, grandparents, growing up, parent wellbeing), 5 age bands, 5 cities. | `src/content/community-groups.ts` |
| Posts | Three kinds: post, question, story. A post can be anonymous to other parents (moderators still see the author). Hashtags become filters. | `createPost` |
| Specialist answers | Answers by a **verified** specialist are marked with their name and profession. Specialists get a "waiting for a specialist" view of unanswered questions. Their answers are general information, not a consultation about a child. | `listPosts({ unansweredBySpecialist })` |
| Peer mentors | A parent who is further along can apply; the platform team approves. Mentors get a quiet "parent mentor" label — no ranking. | `applyAsMentor`, `decideMentor` |
| Stories | "Our story" posts are always held for a moderator before publishing. | `screenCommunityText(text, { isStory: true })` |
| Thanks | One "thank you" per person per post or comment. Counts are shown on the post, never on a person. | `toggleThanks` |
| Private messages | Between **parents only** (never parent ↔ professional, which belongs in the child's care team messages). A conversation starts as a request; the requester can send at most 2 messages until it is accepted. Either side can decline, block or report. | `startConversation`, `sendDirectMessage`, `respondConversation` |

### Automatic screening (before anything is public)

Every post, comment and message runs through `screenCommunityText` (`src/lib/community.ts`):

- **Contacts are masked** — phone numbers, e-mail addresses, links and messenger handles become `[•••]` in public text, so nobody can sell services or be contacted off-platform without consent.
- **Held for a moderator** when the text mentions: risk of harm (also shows the crisis panel and opens a safety incident), unproven treatments (chelation, MMS, stem cells, micropolarisation, homeopathy, Tomatis, hyperbaric oxygen …), "cure" claims, or medicine doses. Stories are always held.
- **Daily limits**: 10 posts and 60 comments per person.

### Moderation (`/admin/community`)

Moderators see held posts, reports and mentor applications. They can publish or hide, dismiss a report, remove content, suspend or restore an author, and approve or decline mentors. Every decision is written to the audit log.

**Private messages are private.** A moderator can see a message only when a participant reports that conversation, and then only the reported conversation.

### What the community deliberately does not have

No public follower counts, likes on people, leaderboards, infinite feed ranking, ads, sponsored posts or selling. No private messages from professionals. No child photos (the data-minimisation rule applies here too).

## Gentle gamification (family only)

- **"Our steps" milestones** (`src/lib/badges.ts`): first try, first week, whole plan tried, 10 / 25 / 50 tries, the whole family took part, wrote a note, moved together, four weeks in a row.
  - Computed from the family's own logs every time — never stored, so **never lost**, never reset, never compared with other families, never shown to the specialist or the centre.
  - "Hard" and "mixed" tries count exactly like "went well" ones: trying is the achievement.
- **Child sticker chart** (`/family/[childId]/stickers`): one sticker per try this week, to show the child.
- A small celebration appears the moment a new milestone is reached.

## Parent wellbeing (`/wellbeing`)

A 5-point check-in with an optional note. **Visible only to the parent** — not to the specialist or the centre.

- If the note suggests someone may be at risk → crisis panel with Kazakh helplines, and a safety incident with a short **redacted** excerpt so a person from the support team can reach out. This is the only case anyone else sees anything.
- Score ≤ 2 → gentle suggestions (rest, the parent wellbeing group, a mentor, talking to someone).
- **Daily word of support** on the family page (21 messages in RU/KK/EN, one per day, Almaty time). A parent can hide it in Settings.

## The pyramid (`/guide/pyramid`)

Levels from the base: central nervous system → primitive reflex maturity → sensory systems → sensorimotor → perceptual-motor → daily skills, behaviour and learning (`src/content/pyramid.ts`).

- Every activity in the library has a level (`Activity.level`), and goals can have a level. Specialists see activities grouped by level; families see where this week's activities sit.
- 10 new movement and sensory activities (`src/content/activities-movement.ts`), all *draft* until reviewed by an occupational therapist / adapted PE specialist.
- **No home activities for the reflex level** — that is assessed in person by a specialist only (enforced by a test).
- The page says plainly that the pyramid is an explanatory model, not a test or a proven method, and that a child does not need to "complete" lower levels before learning to communicate or read.
- Wording is our own; the model is credited to Williams & Shellenberger and the 2020 description by M. V. Solovyova (autism-frc.ru, autfitness.ru).

## Demo data

`src/db/seed-community.ts` adds fictional parents Динара, Айгуль (approved mentor), Ерлан, Асель (pending mentor), posts in several groups, specialist answers by Мадина, a held post, a report, a private conversation with Сауле and a pending message request. Sign in as **Сауле** (parent), **Мадина** (specialist) or **Дана** (moderation) to see each side.
