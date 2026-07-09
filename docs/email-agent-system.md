# The Agentic Email System — Architecture

---

## 1. TL;DR

Suppliers reply to our RFQ emails in a **shared Outlook mailbox**. The email agent
watches that mailbox and, for every inbound reply, automatically:

1. **Matches** the reply to the exact `RfqSupplier` (one supplier on one RFQ) it answers.
2. **Extracts** the quote numbers (price, lead time, terms…) into structured rows, plus any gaps and questions.
3. **Drafts** a suggested reply (asking for missing fields / answering questions) and saves it as a review-only `DRAFT`.
4. **Surfaces** everything in the staff **Inbox** UI with a derived status chip (`Needs reply`, `To review`, `Draft ready`, …).

Nothing is ever auto-sent. A human operator reviews, edits, and sends. The AI's job
is to triage and pre-fill, not to act.

The agent runs as a **separate worker process** from the main API.

---



## 2. Domain vocabulary

You cannot read this system without these terms:


| Term                        | Meaning                                                                                                                                                                           |
| --------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **RFQ**                     | Request For Quotation. We ask suppliers to price a set of line items. Has an `rfqNumber` like `RFQ-ALBAHJA-26-06-00001`.                                                          |
| **RfqSupplier**             | The **join** of one supplier on one RFQ. This is the atom the matcher links an email to. Carries `emailConversationId`, `ticketRef`, `selectionStatus`, the extracted quote, etc. |
| **RfqSupplierItem**         | One supplier's quoted numbers for one RFQ line (unit price, tax, lead time, payment terms). The extractor writes these.                                                           |
| **InboundEmail**            | A supplier email we pulled from Outlook. The central record everything hangs off.                                                                                                 |
| **OutboundEmail**           | A reply we drafted or sent. `status` = `DRAFT / SENT / FAILED / DISCARDED`.                                                                                                       |
| **EmailAgentLog**           | Append-only audit trail of every agent action (matched, extracted, drafted, sent).                                                                                                |
| **Handler / contactPerson** | The internal buyer who owns the RFQ; used to sign drafts.                                                                                                                         |


---



## 3. Deployment topology (read this first — it trips everyone up)

There are **two Nest processes** built from the same codebase:

```mermaid
flowchart LR
    subgraph API["API process — src/main.ts"]
        AppModule -->|HTTP :3001| Inbox["InboxModule\n(read/write, reply, discard)"]
    end
    subgraph WORKER["Worker process — src/main.worker.ts"]
        EAM["EmailAgentModule\n(watcher, consumer, matcher,\nextractor, drafter)"]
    end
    DB[("PostgreSQL")]
    SQS[["AWS SQS"]]
    Outlook{{"Outlook / Graph"}}

    API --- DB
    WORKER --- DB
    WORKER --- SQS
    WORKER --- Outlook
    API --- Outlook
```



- **API** — `src/main.ts` → `AppModule`. Serves the REST API (the Inbox UI talks to this).
- **Worker** — `src/main.worker.ts` → `NestFactory.createApplicationContext(EmailAgentModule)`. No HTTP server; it runs the cron watcher and the SQS consumer.

> ⚠️ **The #1 gotcha:** `AppModule` does **not** import `EmailAgentModule`. The agent
> services (Matcher, Extractor, Drafter…) only exist in the worker's DI container.
> If you write a script or a test that bootstraps `AppModule` and asks for
> `MatcherService`, Nest throws `UnknownElementException`. Bootstrap
> `EmailAgentModule` instead. Conversely, the Inbox HTTP endpoints live only in the
> API process.

Both processes share the DB and the Outlook mailbox, which is how work handed off by
the worker becomes visible in the API's Inbox.

---



## 4. End-to-end pipeline

```mermaid
flowchart TD
    A["Outlook shared mailbox\n(supplier replies)"]
    W["EmailWatcherService\n@Cron every 1 min"]
    DB1[("InboundEmail\nstatus=QUEUED")]
    S3[["S3\nattachments"]]
    Q[["SQS inbound queue"]]
    C["InboundEmailConsumer\nN workers, long-poll"]
    M["MatcherService\n(agent + fallback)"]
    E["ExtractorService\n(structured call)"]
    D["DrafterService\n(agent, pure AI)"]
    CS["ConversationStatusService\n(recompute tags)"]
    DB2[("InboundEmail PROCESSED\nRfqSupplierItem\nOutboundEmail DRAFT\nEmailAgentLog")]
    UI["Inbox UI\n(derived status chips)"]

    A -->|fetch since watermark| W
    W -->|store attachments| S3
    W -->|create| DB1
    W -->|enqueue {inboundEmailId}| Q
    Q --> C
    C --> M
    M -->|matched + intent QUOTE| E
    M -->|matched + gaps/question| D
    E --> D
    C -->|single DB transaction| DB2
    C --> CS
    CS --> DB2
    DB2 --> UI
```





### Sequence of one email

```mermaid
sequenceDiagram
    participant OL as Outlook
    participant WT as Watcher (cron)
    participant SQS
    participant CN as Consumer
    participant MT as Matcher
    participant EX as Extractor
    participant DR as Drafter
    participant DB as Postgres

    WT->>OL: fetchInboxMessagesSince(watermark)
    OL-->>WT: new messages
    WT->>DB: create InboundEmail (QUEUED), store attachments→S3
    WT->>SQS: enqueue { inboundEmailId }
    SQS-->>CN: receive message
    CN->>DB: mark PROCESSING (skip if already PROCESSED)
    CN->>MT: match(email)
    MT-->>CN: { rfqSupplierId?, method, confidence, intent, actionTag }
    alt matched AND intent = QUOTE
        CN->>EX: extract(email, rfqSupplierId)
        EX-->>CN: { lines, missingFields, openQuestions }
    end
    alt draftEnabled AND matched AND (gaps OR openQuestions OR intent=QUESTION)
        CN->>DR: build({ email, rfqSupplierId, extraction })
        DR-->>CN: { category, paragraphs, reasoning } | null
    end
    CN->>DB: TRANSACTION: update InboundEmail(PROCESSED),<br/>persist quote + draft + logs, recompute tags
    CN->>SQS: delete message (only after commit)
```



---



## 5. Stage-by-stage



### 5.1 Watcher — `email-watcher.service.ts`

- Runs on `@Cron(config.emailAgent.pollCron)` (default `*/1 * * * *`, every minute).
No-ops unless `EMAIL_AGENT_ENABLED=true` and `SQS_INBOUND_QUEUE_URL` is set.
- **Re-entrancy guard** (`isRunning`) so a slow tick never overlaps itself.
- **Watermark**: `getSince()` = `max(InboundEmail.receivedAt) − 60s` overlap (belt-and-suspenders against boundary misses), or `now − lookbackMinutes` on a cold start.
- For each message: skips our own mailbox and empty senders; **dedupes on the unique** `outlookMessageId`; downloads attachments to **S3** under `inbound-email-attachments/…`; creates the `InboundEmail` (`status=QUEUED`, body converted to plain text); **enqueues** `{ inboundEmailId }` **to SQS**.

The watcher does **no** matching/AI — it only ingests and hands off. This keeps
ingestion cheap and lets the heavy work scale independently on the consumer.

### 5.2 SQS consumer — `inbound-email.consumer.ts`

The orchestrator. On boot it starts `config.emailAgent.concurrency` poll loops
(default 5), each long-polling SQS (20s wait, 1 message at a time).

`handleMessage` per email:

1. Parse `{ inboundEmailId }`; load the `InboundEmail`.
2. **Idempotency guard**: if already `PROCESSED`, delete the SQS message and return.
3. Mark `PROCESSING`.
4. `matcher.match(email)` → match result + intent.
5. **Extractor gate**: run only if `matchedId && intent === QUOTE`. (QUOTE covers "quote + question" emails because the matcher prefers QUOTE whenever any quote detail is present. We deliberately do **not** run the extractor on every question — it's cost we don't want in production.)
6. **Drafter gate**: run if `draftEnabled && matchedId && (missingFields>0 || openQuestions>0 || intent===QUESTION)`.
7. **Single** `$transaction`: update the `InboundEmail` (match metadata, `intent`, `actionTag`, `PROCESSED`), bump `RfqSupplier.lastInboundAt`, write the match log, `extractor.persist`, `drafter.persist`, then `conversationStatus.onInboundProcessed`.
8. **Delete the SQS message** — only after the commit.

**Failure model (important):**

- The matcher and drafter agents run **outside** the transaction (they're slow + call external services); only the DB writes are transactional.
- On any error the SQS message is **not deleted**, so SQS redelivers it after the visibility timeout → at-least-once retry. The `PROCESSED` check makes reprocessing safe/idempotent for the happy path.
- `errorMessage` is stored on the `InboundEmail` for debugging.
- **Known limitation:** there is **no DB reconciliation sweeper** and `OutboundEmail` has **no idempotency unique constraint**. If a message is retried after a *partial* external effect, dedupe relies on the `PROCESSED` flag being set in the committed transaction. See §9.



### 5.3 Matcher — `matcher.service.ts` + `matcher.tools.ts`

**The most sophisticated stage.** It's an **agent-over-tools** (LLM decides which
lookups to run) with a **deterministic cascade as fallback** when the LLM is
unconfigured or fails/returns nothing.

Both paths follow the same priority and stop at the first hit:

```mermaid
flowchart TD
    T{"THREAD?\nconversationId → RfqSupplier"}
    K{"TICKET?\nRFQ number / ticketRef in subject/body"}
    S{"SENDER?\nfrom-address → known supplier"}
    MATCH["MATCHED\n(rfqSupplierId, method, confidence)"]
    TRIAGE["UNMATCHED → human triage\n(Uncategorized)"]

    T -->|hit| MATCH
    T -->|miss| K
    K -->|hit| MATCH
    K -->|miss| S
    S -->|exactly one open| MATCH
    S -->|ambiguous / none| TRIAGE
```



- **THREAD** — the supplier replied inside the Outlook conversation we started. Strongest, essentially unspoofable signal (deterministic confidence `0.98`).
- **TICKET** — an RFQ number (`RFQ-…`) or ticket ref appears in the text; verified against the DB, then pinned to the right open supplier (`0.95`, or `0.8` when the sender is unrecognized but only one supplier is open).
- **SENDER** — the from-address resolves to a known supplier with exactly one open RFQ (`0.75`).

**Anti-spoof rules (baked into the prompt and the tools):**

- Free/public email domains (`gmail.com`, `outlook.com`, …) get **no** benefit of the doubt — `find_supplier_by_email` returns nothing for them.
- A **domain-only** match is a *suggestion to verify*, never a basis to match on its own.
- **Sender conflict** blocks: if THREAD/TICKET points at supplier A but the sender is a *different* known supplier B, it refuses and routes to triage.
- If anything is ambiguous, it submits `rfqSupplierId=null` → the email lands in **Uncategorized** for a human.

**Intent classification** (independent of whether it linked): priority
`QUOTE > DECLINE > QUESTION > OTHER`. QUOTE wins whenever *any* quote detail is present
(even a partial quote that also asks a question) — this is what drives the extractor gate.

The result also carries an `actionTag` (`deriveActionTag`) that seeds the inbox
status: matched+QUOTE→`TO_REVIEW`, matched+QUESTION→`TO_RESPOND`, decline/other→`INFORMATIONAL`, unmatched→`TO_RESPOND`.

Matcher tools: `find_rfq_supplier_by_thread`, `find_rfq_by_number`,
`find_supplier_by_email`, `list_open_suppliers_for_rfq`,
`list_open_rfq_suppliers_for_supplier`, `get_rfq_details`,
`list_linked_emails_for_rfq_supplier`, `get_thread_history`, and the terminal
`submit_match`.

### 5.4 Extractor — `extractor.service.ts`

Unlike the matcher/drafter, this is a **single structured LLM call**
(`generateStructured` against `QuoteExtractionSchema`), not an agent — the task is
well-bounded: "given these exact RFQ lines, pull the numbers."

- Loads the RFQ's line items (each with a real `rfqLineId`) so the model can only map to lines we asked about — it must never invent an id.
- Loads attachments from S3 and runs them through `AttachmentParserService`: spreadsheets/PDF text is inlined; PDFs/images can also be passed to the model as **file parts** (max 5 files, 20 MB each). The quote is often in an attachment, not the body.
- Extracts per-line numbers + a quote-wide header (currency, validity, discount, payment terms) + `openQuestions`. Low-confidence or unmapped lines are dropped; `missingFields` is computed from what's absent.
- `persist` **is quote-guarded** (`hasQuote = lines.length > 0`): it only flips `RfqSupplier → QUOTE_DRAFTED` and sets `reviewStatus=PENDING` when there are actually quoted lines. A quote-less email just records its `openQuestions` — it doesn't fake a quote state.



### 5.5 Drafter — `drafter.service.ts` + `drafter.tools.ts`

Also an **agent-over-tools**, mirroring the matcher. Produces a suggested reply and
stores it as `OutboundEmail{status:DRAFT}` + a `REPLY_DRAFTED` log. **Never sends.**

- **Pure AI, no template fallback**: if the LLM is unconfigured or the agent errors, it returns `null` and simply produces no draft (a deliberate product decision — we'd rather have no draft than a canned one).
- Tools: `get_rfq_context` (turn missing-field `rfqLineId`s into product names, get the supplier contact to greet and the handler to sign off), `get_thread_history` (don't re-ask what's already answered), `get_prior_outbound` (don't repeat a clarification we already sent), and terminal `submit_draft`.
- **Hard guardrail in the prompt**: only state facts supported by the tools/thread; **never invent** prices, dates, or commitments. For anything it can't answer, it inserts a bracketed placeholder like `[please confirm the lead time we can commit to]` rather than guessing.
- Picks a `category`: `CLARIFICATION` (mainly asking for missing fields) or `QUESTION_ANSWER` (mainly answering the supplier). Output is validated (non-empty paragraphs, valid category) before persisting; paragraphs are converted to HTML so they seed the Tiptap editor directly.



### 5.6 Conversation status — `conversation-status.service.ts`

After each processed inbound (and after every manual reply), this recomputes the
`actionTag` for **all** emails on that `RfqSupplier`, so the inbox reflects the whole
thread's state, not just the latest message.

- Sets `replyState = NEEDS_REPLY` when the email asked something (intent QUESTION or has `openQuestions`).
- **Supersedes** older still-`PENDING` quote emails when a newer one arrives (an updated quote resolves the previous one).
- `computeTag()` is the state machine that turns `reviewStatus` + `replyState` + supersession + "has a later inbound" + "we've since replied" into one of `TO_REVIEW / TO_RESPOND / AWAITING_SUPPLIER / REVIEWED / RESOLVED / INFORMATIONAL`. **Terminal tags** (`IGNORED / REVIEWED / RESOLVED`) are never auto-overwritten.



### 5.7 Reply analyzer — `reply-analyzer.service.ts`

Runs when an operator **manually sends a reply** (not on forwards). A structured LLM
call decides, strictly from our reply text, which of the supplier's pending questions
we actually answered → flips those emails to `replyState=ANSWERED` (and clears the
answered questions). If the LLM is off/fails, it falls back to marking the replied-to
email answered. This is what moves a thread from `Needs reply` to `Waiting on supplier`.

---



## 6. Data model & state machines

Key columns the pipeline reads/writes:

- **InboundEmail**: `processingStatus` (`QUEUED→PROCESSING→PROCESSED`), `matchedRfqSupplierId`, `matchMethod`, `matchConfidence`, `intent`, `actionTag`, `reviewStatus`, `replyState`, `supersededById`, `openQuestions`, `missingFields`, `lineEvidence`, `aiReasoning`.
- **RfqSupplier**: `emailConversationId`, `ticketRef`, `selectionStatus`, `quoteSource`, `lastInboundAt`, `emailMessageId`.
- **OutboundEmail**: `status`, `category`, `bodyText` (HTML), `aiReasoning`, `inboundEmailId`, `rfqSupplierId`.

Enums that act as state machines:

```mermaid
stateDiagram-v2
    [*] --> QUEUED
    QUEUED --> PROCESSING
    PROCESSING --> PROCESSED
    PROCESSING --> PROCESSING: error → SQS redelivers
```



- **EmailIntent**: `QUOTE | QUESTION | DECLINE | OTHER`
- **EmailMatchMethod**: `THREAD | TICKET | SENDER`
- **EmailActionTag**: `TO_RESPOND | TO_REVIEW | INFORMATIONAL | AWAITING_SUPPLIER | REVIEWED | RESOLVED | IGNORED`
- **ReplyState**: `NONE | NEEDS_REPLY | ANSWERED`
- **QuoteReviewStatus**: `PENDING | CONFIRMED | DISCARDED`
- **OutboundEmailStatus**: `DRAFT | SENT | FAILED | DISCARDED`
- **OutboundEmailCategory**: `CLARIFICATION | QUESTION_ANSWER | ACK | REMINDER | FORWARD`
- **EmailAgentAction** (audit log): `EMAIL_MATCHED | EMAIL_UNMATCHED | QUOTE_EXTRACTED | REPLY_DRAFTED | REPLY_SENT`

---



## 7. How it surfaces in the Inbox — `inbox-tags.ts`

The UI never stores a "status" column; each email's chip is **derived** at read time
by `deriveTag`, using this strict priority (first match wins):

```
IGNORED > UNCATEGORIZED > RESOLVED > REVIEWED > DRAFT_READY
        > WAITING_ON_SUPPLIER > TO_REVIEW > FYI > NEEDS_REPLY
```

- **UNCATEGORIZED** = `matchedRfqSupplierId is null` (the matcher couldn't link it safely). This is the human triage queue.
- **DRAFT_READY** is special: it's keyed off the existence of an `OutboundEmail{status:DRAFT}` row (`draftReadyIds`), **not** an `actionTag`. This is how the Drafter's output lights up the "Draft ready" chip.
- The rest map from `actionTag`.

`exclusiveTagWhere` builds the SQL so each chip's **count** is mutually exclusive
(an email shows under exactly one chip — its highest-priority tag).

### Reply / draft lifecycle in the UI

- Opening a matched email with a pending draft **auto-opens the compose editor** pre-filled with the draft, an "agent drafted this" banner, and an **Approve & send** button. Nothing auto-sends.
- **Sending a reply** (`inbox-write.service.reply`) sends via Outlook, writes a `SENT` `OutboundEmail`, and in the same transaction flips any open `DRAFT` for that email to `DISCARDED` (so it leaves the "Draft ready" chip), then runs the reply-analyzer and recomputes tags.
- **Discarding a draft** (`POST /inbox/:id/draft/discard`, `INBOX_MANAGE`) flips the `DRAFT` → `DISCARDED`.

---



## 8. The LLM layer — `llm/llm.service.ts`

One shared service abstracts the provider (Vercel AI SDK).

- Provider from env, default **Anthropic** `claude-haiku-4-5`. `isConfigured` is true only when a model **and** its API key are present — every AI stage checks this and degrades gracefully when it's false.
- `runToolAgent({ system, prompt, tools, stopToolName, maxSteps })` — the agent loop used by the **matcher** and **drafter**. The model calls tools until it calls the terminal `stopToolName` tool (or hits `maxSteps`, default 8). Returns that terminal tool's arguments.
- `generateStructured({ system, prompt, schema, files })` — one-shot structured output used by the **extractor** and **reply-analyzer**.

**Design rule of thumb:** open-ended "figure out which lookups to run" work → agent
(`runToolAgent`); bounded "fill this schema from this text" work → `generateStructured`.

---



## 9. Failure modes, idempotency & known limitations

Be honest about these when extending the system:

- **LLM non-determinism.** The matcher is an agent; the same email can occasionally get a different decision on re-run (we've observed a THREAD match being missed once, then matched perfectly on reprocess). This is the main residual risk. **Mitigation worth doing:** a deterministic THREAD pre-check in code before the agent runs — if `conversationId` resolves to an `RfqSupplier`, take it and skip the agent. Cheaper and removes the "missed thread match" class entirely.
- **At-least-once delivery.** SQS may redeliver. The `PROCESSED` guard dedupes the happy path, but there is **no unique constraint on** `OutboundEmail` and **no reconciliation sweeper**. A crash between an external side-effect and the commit can leave inconsistent state that nothing auto-heals today.
- **External calls outside the transaction.** Matcher/drafter agents and Outlook/S3 calls happen before/around the DB transaction, so they are not rolled back if the commit fails.
- **Cost.** Every matched QUOTE runs matcher + extractor + drafter agents. The extractor gate (QUOTE-only) and the `draftEnabled` switch exist to bound this.

---



## 10. Configuration (env vars)

From `common/env-config.ts` (`config.emailAgent`, `config.sqs`, `config.llm`, `config.outlook`):


| Var                                                     | Default                        | Purpose                                                            |
| ------------------------------------------------------- | ------------------------------ | ------------------------------------------------------------------ |
| `EMAIL_AGENT_ENABLED`                                   | `false`                        | Master on/off for the watcher + consumer.                          |
| `EMAIL_AGENT_DRAFT_ENABLED`                             | on (`!== 'false'`)             | Kill-switch for the Drafter stage only.                            |
| `EMAIL_POLL_CRON`                                       | `*/1 * * * *`                  | Watcher cadence.                                                   |
| `EMAIL_POLL_LOOKBACK_MIN`                               | `10`                           | Cold-start lookback window.                                        |
| `EMAIL_AGENT_CONCURRENCY`                               | `5`                            | Consumer poll loops.                                               |
| `SQS_INBOUND_QUEUE_URL`                                 | —                              | Required; disables the agent if unset.                             |
| `AWS_REGION` / `S3_*`                                   | —                              | SQS + attachment storage.                                          |
| `LLM_PROVIDER` / `LLM_MODEL_ID` / `ANTHROPIC_API_KEY`   | anthropic / `claude-haiku-4-5` | The model. Missing key ⇒ `isConfigured=false` ⇒ AI stages degrade. |
| `OUTLOOK_MAILBOX` / `AZURE_*` / `OUTLOOK_REFRESH_TOKEN` | —                              | The shared mailbox + Graph auth.                                   |


---



## 11. Running & testing locally

- **Start the worker** (separate from the API): it's a distinct entrypoint — `src/main.worker.ts`. Set `EMAIL_AGENT_ENABLED=true`, a real `SQS_INBOUND_QUEUE_URL`, and Outlook creds. Use your **own** mailbox for live tests, not a shared/prod one.
- **One-off scripts** (reprocess an email, dry-run a stage): run with
`node_modules/.bin/ts-node --transpile-only -r tsconfig-paths/register scripts/<x>.ts`
from `apps/server`, and **bootstrap** `EmailAgentModule`, not `AppModule` (see §3).
- **Do not run migrations with** `prisma migrate dev` against the shared RDS — create migration SQL manually. Do not point scripts at the shared prod DB.

---



## 12. Where to extend next

Natural follow-ups, with the seam to build on:

- **Deterministic THREAD pre-check** in the matcher (biggest reliability win — see §9).
- **"Regenerate with AI"** on any email → re-invoke `DrafterService.build` from an endpoint and replace the `DRAFT`.
- **Compose-from-scratch with AI** (Gmail-style) in the editor.
- **Idempotency**: a unique constraint / natural key on `OutboundEmail` (e.g. one `DRAFT` per `inboundEmailId`) and a reconciliation sweeper for stuck `PROCESSING` rows.

---



## 13. File map — quick reference


| File                                               | Responsibility                                                       |
| -------------------------------------------------- | -------------------------------------------------------------------- |
| `src/main.worker.ts`                               | Worker entrypoint (`EmailAgentModule`, no HTTP).                     |
| `email-agent/email-agent.module.ts`                | Wires all agent services + deps.                                     |
| `services/email-watcher.service.ts`                | Cron poll Outlook → S3 + `InboundEmail` + SQS.                       |
| `services/sqs.service.ts`                          | SQS client + `enqueueInbound`.                                       |
| `services/inbound-email.consumer.ts`               | The orchestrator (poll → match → extract → draft → persist).         |
| `services/matcher.service.ts` + `matcher.tools.ts` | Link email → `RfqSupplier` (agent + deterministic cascade) + intent. |
| `services/extractor.service.ts`                    | Quote extraction (structured call) + attachments.                    |
| `services/attachment-parser.service.ts`            | Parse PDF/xlsx attachments to text/file parts.                       |
| `services/drafter.service.ts` + `drafter.tools.ts` | Draft suggested replies (agent, pure AI).                            |
| `services/conversation-status.service.ts`          | Recompute `actionTag` across a thread.                               |
| `services/reply-analyzer.service.ts`               | After a manual reply, resolve answered questions.                    |
| `services/email-status.module.ts`                  | Shares status services with the API side.                            |
| `inbox/services/inbox-read.service.ts`             | Inbox list/detail; loads the pending draft.                          |
| `inbox/services/inbox-write.service.ts`            | Reply/forward (+ discard draft), discard endpoint.                   |
| `inbox/services/inbox-tags.ts`                     | Derive the status chip per email (priority order).                   |
| `llm/llm.service.ts`                               | Provider-agnostic `runToolAgent` / `generateStructured`.             |
| `common/env-config.ts`                             | All the env knobs above.                                             |


---

