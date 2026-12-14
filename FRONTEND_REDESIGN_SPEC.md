# Frontend UI/UX Redesign Specification — IU Academic Assistant

> **Target folder:** `projectsoftwareengineeringfrontend/` (single production frontend; `projectsoftwareengineeringfrontend2/` is deprecated/not used for this build).
> **Scope:** Rebuild the **UI/UX layer** cleanly while **preserving 100% of the existing backend integration** (`api/auth.py`, `api/chat.py`, `api/documents.py`, PostgreSQL conversation persistence, Redis/cookie sessions, CSRF, and RAG `requestId` retry flow).
> **Mandatory reading before writing code:** Read `projectsoftwareengineeringfrontend/CLAUDE.md`, `docs/07_api_and_wiring.md`, and `docs/08_project_changes_and_handover.md`.

---

## 0. Files You MUST Inspect Before Writing Any Code (Do Not Guess)

Before editing or deleting components, read these files to verify exact exports, types, routes, and backend schemas:
1. **Frontend rules & wiring:**
   - `projectsoftwareengineeringfrontend/CLAUDE.md`
   - `projectsoftwareengineeringfrontend/src/app/App.tsx`, `providers.tsx`, `router.tsx`
   - `projectsoftwareengineeringfrontend/src/services/httpClient.ts`, `auth.ts`, `chat.ts`
   - `projectsoftwareengineeringfrontend/src/types/auth.ts`, `chat.ts`
   - `projectsoftwareengineeringfrontend/src/hooks/useUIStore.ts`
   - `projectsoftwareengineeringfrontend/src/features/auth/*` (`authStore.ts`, `AuthBootstrap.tsx`, `RequireAuth.tsx`, `RequireRole.tsx`, `LoginPage.tsx`)
   - `projectsoftwareengineeringfrontend/src/features/chat/*` (`chatStore.ts`, `chatHistory.ts`, `useChat.ts`)
   - Existing tests in `src/**/__tests__/*`
2. **Backend contracts (read-only verification, do NOT modify backend):**
   - `api/chat_format.py` and `api/chat_schemas.py` — check how `content` vs `citations` is formatted for both live `POST /api/chat/messages` responses and persisted `GET /api/chat/conversations/:id/messages` rows.
   - `api/document_schemas.py` — check exact enum values for `CorpusRole`, `DocumentStatus`, `DocumentView`, `DocumentVersionView`, and validation constraints on `PatchDocument`.

---

## 1. Product Decisions & Scope Boundaries

1. **Primary Identity:** Designed primarily for **International University – VNU-HCM (HCMIU)**, while also supporting related regulations in the corpus (e.g., VNU-HCM, MOET, and other covered institutions returned by `GET /api/institutions`).
2. **Preserve Backend Integration (UI/UX-only rebuild):**
   - Keep `services/httpClient.ts`, `services/auth.ts`, `services/chat.ts`, `features/auth/` stores/guards, `chatStore.ts`, `chatHistory.ts`, and `useChat.ts` intact (only extend cleanly if needed, e.g., language state or `services/documents.ts`).
   - Do **not** restore `localStorage` chat persistence or mock auth/chat flows.
3. **Out of Scope / Explicitly Skipped:**
   - **No file upload** in chat or admin (neither student ad-hoc upload nor admin PDF ingestion). Do not render a fake drag-and-drop upload zone.
   - **No `AI mode | Search` pill switch** at the top of the prompt box.
   - **No live streaming (SSE)** assumptions—keep synchronous waiting + bounded queue/retry handling (`requestId`, `retryAt`).
4. **Admin Access:**
   - Document search & metadata management is **hidden from normal users (`role === 'user'`)** and exposed **only to `admin` users** via a dedicated button in the Header linking to `/admin`.
5. **Strict Architectural Rules (`CLAUDE.md`):**
   - React 18 + TypeScript + Vite + CSS Modules + CSS custom properties (`variables.css`) only. No Tailwind, no external UI component libraries, no `any` / `@ts-ignore`.
   - No emojis as UI icons—use crisp inline SVGs.
   - Cross-feature isolation: `features/X/` must never import directly from `features/Y/` (share primitives via `src/components/ui/` or `src/hooks/`).
   - Keep component files concise (~150 lines max; split subcomponents cleanly).

---

## 2. Visual Design System ("Fluid, Modern, Blue & White + Warm Orange CTA, Zero AI-Slop")

### Design Principles
- **No gradients anywhere:** Remove all `linear-gradient(...)`, radial glow backgrounds (`hero::before`), and colored glow shadows (`shadow-primary`) from the old CSS.
- **No AI-slop:** No decorative floating blobs, no sparkle emojis, no neon borders, no heavy glassmorphism. Use flat crisp surfaces, subtle `1px` borders, generous whitespace, and smooth `150–220ms` layout transitions.
- **Color Discipline (2 Colors + 1 Warm Primary CTA):**
  - **Light Mode (default):**
    - Page canvas: soft ice-white (`#F4F7FC`)
    - Card / prompt / chat panel surfaces: pure white (`#FFFFFF`)
    - Secondary surface (sidebar / muted pills): cool pale-blue (`#EBF1FA` / `#EEF4FD`)
    - Borders: cool light blue-gray (`#D6E2F5` default, `#B6CAEA` hover/control)
    - Primary text: deep navy-blue (`#0F2544`)
    - Secondary / muted text: slate-blue (`#475E7C` / `#647A96`)
    - Blue brand / links / active tabs / citation chips: Royal Blue (`#1D4ED8`, hover `#1E40AF`, soft tint `#EFF6FF`)
  - **Dark Mode (`[data-theme="dark"]`):**
    - Stays strictly in the **Navy-Blue & White** family (never muddy brown/charcoal):
    - Page canvas: deep midnight navy (`#0A1628`)
    - Card / panel surfaces: elevated navy (`#112240`)
    - Secondary surface (sidebar / muted pills): `#162B4D`
    - Borders: `#1E3A5F` (hover `#2C4F7C`)
    - Primary text: crisp white (`#FFFFFF`), body/secondary text: ice-blue (`#E2ECFA` / `#9FB5D1`)
    - Blue interactive accents / links / citation chips: sky-blue (`#60A5FA`, soft tint `rgba(59, 130, 246, 0.16)`)
  - **Primary CTA Accent (Warm Orange — both themes):**
    - Used **exclusively** for primary action buttons: Login submit, Send arrow button, `+ New Question`, and Admin Save/Update.
    - Default `#EA580C`, hover `#C2410C`, active `#9A3412`, text `#FFFFFF` (ensuring WCAG AA contrast in both light and dark modes).
  - **Restrained Status Semantics (only where needed for system states):**
    - Keep `covered` / success, `refused` / warning, and `error` / danger understated (clean thin border + subtle tint + readable navy/white text) so they never overpower the Blue & White palette.

---

## 3. Bilingual Switch (English / Vietnamese)

Add an **`EN | VI` toggle** in the Header (and accessible on Login) persisted in `useUIStore` (alongside `theme: 'light' | 'dark'`):
- Updates `<html lang="en" | "vi">` and date formatting (`en-US` vs `vi-VN`).
- Switches all UI labels, navigation, form validation/helper text, empty states, Quick Topic Templates, refusal reason explanations, and Admin labels via a lightweight TypeScript dictionary (`src/i18n/` or `src/utils/i18n.ts` — no heavy i18n library needed per `CLAUDE.md`).
- **Note on RAG output language:** The backend RAG pipeline answers in the language of the student's question. When the user clicks a **Quick Topic Template**, insert the question in the currently active UI language (`en` or `vi`).

---

## 4. Screen-by-Screen UI/UX Specification

### 4.1 Global Header (`src/components/Header.tsx`)
Fixed or sticky top bar (`56px–64px`, crisp white / midnight-navy surface, bottom `1px` border):
- **Left:** Sidebar toggle button (on Dashboard) + flat blue inline-SVG university cap/book mark + **"IU Academic Assistant"** / **"Trợ lý Học vụ IU"** + subtle `VNU-HCM` tag.
- **Right:**
  1. **Language Switch (`EN | VI`)** segmented pill.
  2. **Theme Switch (Light / Dark)** icon button.
  3. **Admin-Only Button (`user?.role === 'admin'`):** Outlined blue button (**"Manage Documents" / "Quản lý tài liệu"**) navigating to `/admin` (or back to `/` Workspace when on `/admin`). Never rendered for `role === 'user'`.
  4. **User Menu / Info:** Initials badge, user name/role, and Logout button (preserving existing logout error handling).

### 4.2 Login Page (`/login`)
- Clean two-column desktop layout (collapses cleanly to single card on mobile) in **Blue & White** with **Warm Orange** submit button:
  - **Left Column:** Focused **International University – VNU-HCM** introduction (explaining grounded Q&A over IU regulations, VNU-HCM policies, MOET circulars, and handbooks, plus the `@university.edu.vn` account policy).
  - **Right Column:** Pure white / midnight-navy auth card wrapping existing `AuthPanel` / `LoginForm` / `RegisterForm` / `EmailRequestForm` / `TokenActionForm` flows, with top-right `EN | VI` and Light/Dark toggles available even before signing in.
- Redirect authenticated users cleanly to `/` (preserve `RequireAuth` behavior and existing `features/auth/__tests__/*` semantics).

### 4.3 Main Dashboard (`/`) — Replacing Landing Page + Corner `ChatWidget`
Once logged in, `/` renders the full-height **IU Study Dashboard** (removing the separate marketing hero page and the `400×560px` bottom-right floating popup widget):

#### A. Collapsible Left Conversation Sidebar
- Smooth collapsible rail (`~260px` desktop; slide-over drawer on mobile `< 768px`).
- **Top:** Warm-orange **`+ New Chat / + Câu hỏi mới`** button.
- **List:** Server-backed conversations (`chatHistory.ts`), showing active highlight, relative date, hover/keyboard **Rename** (`ConversationRename`) and **Delete** buttons, plus **Refresh** and **Delete All** controls in the footer.

#### B. State 1 — Initial / Empty-Chat View (Centered Studocu-Style Prompt Card)
Shown when there is no active conversation or the active conversation has `messages.length === 0` (and not loading):
- Centered single elevated card (`max-width: 720px`, crisp white / midnight-navy surface, `1px` border, subtle shadow, generous padding):
  1. **Top Zone inside Card (IU Scope Header):**
     - Clear headline (*"Ask about IU – VNU-HCM academic rules & handbooks"*).
     - **Default Institution Badge + Optional School Selector:**
       - Displays an **`IU`** badge and defaults to **`Auto-detect (HCMIU & Regulations)`** (`institutionId = undefined`, allowing backend auto-detection across IU, VNU-HCM, and MOET documents).
       - Optional compact dropdown populated by `GET /api/institutions` letting the student explicitly scope to a specific covered institution (`covered: true`) or see uncovered schools (`covered: false`, clearly labeled as not yet indexed / disabled or warning before sending).
  2. **Dashed Horizontal Divider (`1px dashed var(--color-border)`):** Evoking the clean Studocu two-part prompt card without the drag-drop upload zone.
  3. **Bottom Zone inside Card (Input & Quick Topic Templates):**
     - Auto-expanding textarea (`maxLength={2000}`, Enter to send, `Shift+Enter` for newline, IME composition safe).
     - Bottom toolbar row inside the card:
       - **Left — Quick Topic Template Pills (3–4 compact blue-tinted pills):** Clicking a pill inserts a curated starter question into the textarea (in the active `EN` or `VI` language) so the user can review/edit before sending:
         - *Academic Warning / Cảnh báo học vụ*
         - *Credit Limits / Giới hạn tín chỉ*
         - *Scholarships & Tuition / Học bổng & Học phí*
         - *Course Retake & Graduation / Học lại & Tốt nghiệp*
       - **Right — Warm-Orange Circular Send Button (`→`)** (`disabled` while empty or sending).

#### C. State 2 — Expanded Two-Sided Chatbox (Triggered on Question Submit or Non-Empty Conversation)
As soon as the user submits a question (or selects a conversation that already has messages), the main stage smoothly expands into a **two-column split workspace** (`Document / Sources` on the **Left**, `AI Chatbox` on the **Right**):

1. **LEFT SIDE — Document / Sources Panel ("Which Document Is Using", ~40–45% width on desktop):**
   - **Sync behavior:** Automatically displays the sources for the **latest assistant message** in the conversation, OR updates immediately whenever the user clicks a citation chip (`[1]`, `[2]`) or selects an earlier assistant message ("Inspect sources" / click message).
   - **Panel Header:** Shows active message context (e.g., *"Sources Used (2)"* + `message.institution` badge showing which institution(s) were matched, e.g., `IU`, `VNU-HCM`, `MOET`, and `user` vs `detected`).
   - **Loading state (`isLoading === true`):** Shows clean skeleton cards + status copy (*"Searching HCMIU, VNU-HCM & regulation documents..."*).
   - **Answered with Citations (`citations && citations.length > 0`):** Renders numbered **Studocu-style Document Cards** matching `ChatCitation`:
     - Index badge (`[1]`, `[2]`) matching the clickable chips on the right.
     - Document **`title`** (fallback to `docId` if `title` is null) and **`docId`** pill.
     - Location metadata: **`section`** breadcrumb and **`page`** badge (only rendered when `page !== null`).
     - **Verbatim `quote` block:** Highlighted excerpt box with a vertical Royal Blue accent bar so the user sees the exact sentence grounding the answer.
     - **`sourceUrl` link:** Safe external link (`http`/`https` validated) labeled *"Open source document"*; if `sourceUrl` is null, still show the quote cleanly without a fake link.
     - Clicking a citation chip on the right smoothly scrolls to and highlights the matching card here.
   - **Refused (`status === 'refused'`) or 0 Citations:** Clean calm notice explaining that no indexed document safely supported an answer, plus human-readable `refusalReason` explanation (`institution_not_covered`, `low_retrieval_score`, `model_abstained`, `unverified_citation`, `invalid_model_output`).

2. **RIGHT SIDE — AI Chatbox Pane (~55–60% width on desktop):**
   - **Message Stream (scrollable, smart auto-scroll on new messages):**
     - **User Message:** Right-aligned Royal Blue bubble (or soft blue-tinted user card) + timestamp + failed indicator if `deliveryStatus === 'failed'`.
     - **Assistant Message (`status !== 'refused'`):** Clean white/midnight-navy card with left/top AI badge:
       - Displays clean answer text. *(Inspect `api/chat_format.py` and `services/chat.ts`: if `content` contains the backend's plain-text `\n\nNguồn / Sources:` footer while `citations` array is populated, strip/hide the redundant plain-text footer on display so sources appear cleanly in the Left Document Panel instead of duplicated twice; keep full `content` fallback when `citations` is empty).*
       - Displays compact clickable citation chips (`[1] title`, `[2] title`) + institution scope badge (`message.institution`).
       - Clicking any assistant message or its citation chips focuses that message's documents on the Left panel.
     - **Refused Assistant Message (`status === 'refused'`):** Distinct restrained notice card (amber/blue border, clear icon, explanation mapped from `refusalReason`, and `message.content`) so refusals never look like regular answers or crashes.
     - **CPU / Queue Waiting State (`isLoading`):** Clean step indicator reflecting real CPU/queue behavior (*"Searching regulations and verifying citations (may take ~10–30s)..."*).
     - **Error & Retry Banner:** Preserves existing `error`, `deliveryStatus !== 'completed'`, `retryAt` countdown timer, and warm-orange **Retry** button (`requestId` preserved).
   - **Docked Bottom Composer:** Compact version of the unified prompt card (textarea + compact `Auto-detect (HCMIU & Regulations)` / school dropdown + compact Quick Topic toggle/pills + warm-orange Send button).

3. **Mobile & Tablet Responsiveness (`< 960px`):**
   - On narrow screens where side-by-side columns would cramp text, show a clean segmented switcher right above the expanded workspace: **`Documents (N) | AI Chat`** (plus tapping any citation `[1]` automatically switches to the `Documents` tab focused on that source).

---

### 4.4 Admin Document Management Page (`/admin`) — Wired to `api/documents.py`

Replace the `"Chờ Backend"` placeholder in `src/pages/AdminPage.tsx` (protected by `<RequireAuth>` + `<RequireRole role="admin">`).

#### Required New Frontend Layer
1. `src/types/documents.ts` — Mirror exact schemas from `api/document_schemas.py` & `api/documents.py`:
   - `DocumentView` (`id`, `docId`, `title`, `publisher`, `institutionId`, `docType`, `lang`, `corpusRole`, `docStatus`, `sourceUrl`, `publicationDate`, `effectiveDate`, `versionGroup`, `notes`, `createdAt`, `updatedAt`)
   - `DocumentVersionView` (`id`, `documentId`, `version`, `origin`, `processingStatus`, `fileFormat`, `sha256Raw`, `sha256Text`, `nPages`, `createdAt`)
   - `PatchDocumentPayload` — strictly limited to `PATCH_FIELDS` in `api/documents.py`: `title`, `publisher`, `institutionId`, `docType`, `sourceUrl`, `publicationDate`, `effectiveDate`, `docStatus`, `notes`.
2. `src/services/documents.ts` — Using `httpClient` (inspect `httpClient.ts` to support reading the `X-Total-Count` response header cleanly):
   - `listDocuments(params)` -> `GET /api/admin/documents` (`limit`, `offset`, `q`, `institutionId`, `corpusRole`, `docStatus`, `docType`) returning `{ items: DocumentView[], total: number }`
   - `getDocument(documentId)` -> `GET /api/admin/documents/{documentId}`
   - `patchDocument(documentId, body)` -> `PATCH /api/admin/documents/{documentId}`
   - `listDocumentVersions(documentId, params)` -> `GET /api/admin/documents/{documentId}/versions` returning `{ items: DocumentVersionView[], total: number }`

#### Admin UI Layout (Same Blue & White + Warm Orange Design)
- **Top Filter & Search Bar:** Search input (`q` across title, `docId`, publisher), filter selects (`institutionId`, `corpusRole`, `docStatus`, `docType`), and pagination controls using `X-Total-Count`.
- **Two-Panel Admin Workspace:**
  - **Left/Main Table (cards on mobile):** Document list showing `title`, `docId`, `institutionId`, `corpusRole` (`indexed` / `holdout` / `excluded`), `docStatus` (`current` / `superseded` / `unknown`), `lang`, and `updatedAt`.
  - **Right Detail & Edit Drawer/Panel (when a document is selected):**
    - Read-only system fields (`id`, `docId`, `lang`, `corpusRole`, `versionGroup`, `createdAt`, `updatedAt`) clearly displayed.
    - Editable metadata form strictly for the 9 fields accepted by `PATCH /api/admin/documents/{id}` (`title`, `publisher`, `institutionId`, `docType`, `sourceUrl`, `publicationDate`, `effectiveDate`, `docStatus`, `notes`) with a warm-orange **Save Changes** button.
    - **Versions History Tab/Section:** Fetches `GET /api/admin/documents/{id}/versions` and lists version label, processing status, format, page count, hashes, and timestamps.
    - Clear inline note that B1 updates metadata/status/audit records only (live PDF upload/re-indexing is outside current backend scope).

---

## 5. Recommended Implementation Sequence

1. **Phase 1 — Audit & Foundation:**
   - Read all files listed in §0 (`chat_format.py`, `document_schemas.py`, `services/*`, `features/auth/*`, `features/chat/*`).
   - Create `src/utils/i18n.ts` (`en` / `vi` dictionary + Quick Topic Templates) and extend `useUIStore.ts` with `language: 'en' | 'vi'` and `sidebarOpen: boolean`.
   - Rewrite `src/styles/variables.css` and `src/styles/globals.css` with the Blue & White light mode, Midnight-Navy dark mode, and Warm Orange primary button tokens (zero gradients/glows).
2. **Phase 2 — Header & Login Redesign:**
   - Rebuild `src/components/Header.tsx` (HCMIU identity, `EN | VI` toggle, Light/Dark toggle, Admin-only `/admin` button, user profile/logout).
   - Redesign `/login` (`LoginPage.tsx` & `features/auth/` presentation) keeping all existing Zod validation, `@university.edu.vn` flows, and auth tests working.
3. **Phase 3 — Dashboard Shell, Studocu Prompt Card & Expanded 2-Sided Chat:**
   - Build the Dashboard layout (`pages/HomePage.tsx` / `features/home/` or `features/dashboard/` + `features/chat/`): collapsible history sidebar, centered Studocu prompt card with `Auto-detect (HCMIU & Regulations)` badge + `GET /api/institutions` picker + Quick Topic pills + warm-orange Send button.
   - Implement the expanded 2-sided workspace (**Document/Sources Panel on Left** + **AI Chatbox on Right**), clickable `[1]`/`[2]` citation linking, `status === 'refused'` notice cards, loading/retry states, and mobile tab switch.
   - Remove the old bottom-right corner `ChatWidget` popup usage from `HomePage` / `AdminPage` once the new Dashboard replaces it.
4. **Phase 4 — Admin Document Search & Metadata Page (`/admin`):**
   - Add `src/types/documents.ts` and `src/services/documents.ts` matching `api/documents.py` + `api/document_schemas.py`.
   - Build the searchable/filterable Admin Document console + metadata edit form + versions panel inside `src/pages/AdminPage.tsx` (splitting feature components cleanly under `src/features/admin/` per `CLAUDE.md`).
5. **Phase 5 — Verification & Cleanup:**
   - Update and expand Vitest unit/component tests:
     - `Header`: `admin` button hidden for `user`, visible for `admin`; `EN | VI` and Dark/Light toggles.
     - `Chat`: empty-state prompt card -> expands to 2-sided view on submit; citation click focuses matching source card on Left; `refused` status renders refusal card; `institutionId` passes through `sendMessage` (`undefined` in Auto-detect mode); `retry` preserves `requestId`.
     - `Admin`: list filtering, `X-Total-Count` pagination, `PATCH` sends only changed/allowed fields, versions list renders.
   - Run and verify all checks pass with zero errors:
     - `npm run lint`
     - `npm run typecheck`
     - `npm run test`
     - `npm run build`
   - Do a manual live check against FastAPI + PostgreSQL + Ollama in both **EN/VI** and **Light/Dark** modes on desktop and mobile widths.