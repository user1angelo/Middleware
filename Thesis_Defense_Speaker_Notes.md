# Speaker Notes
### An Extensible SOAR SDK with SDN Enforcement for Automated Response to Ransomware Alerts

Companion notes for `Thesis_Defense_Deck.html` (32 slides). Each section below mirrors one slide: a
one-line recap of what's on screen, then a closer-to-verbatim script of what to actually say. Numbers
quoted here match the deck and the thesis exactly — don't round differently live.

---

## 1. Title

**On screen:** Thesis title, one-line abstract, researchers/adviser/institution.

**Say:** "Before I even get to the title, I want to start with the problem: modern SOCs are running
dozens of disconnected detection tools, and ransomware doesn't wait politely for an analyst to work
through an alert queue." Let that land for a second, then introduce the thesis as two things at
once: "This is an SDK — a kit that lets any security tool plug into one common orchestration layer
without ever touching that layer's core — and it's a reference SDN platform built on top of that SDK,
which we're using here as a ransomware-containment case study." Name the four researchers and the
adviser briefly and move on — the footer's already doing the crediting work visually, so don't linger.

---

## 2. Research Objectives

**On screen:** General objective paragraph + 6 numbered specific objectives.

**Say:** "Our general objective is really a contract between two deliverables — an SDK a developer
can build against, and a platform that actually uses what that SDK produces." Walk the six specific
objectives briskly, and narrate the chapter map as you go so the panel can follow where everything
lives: "Objectives one and two are our literature review and the SDK itself, in Chapters 2 and 3.
Three and four are the platform's design and implementation in Chapters 4 and 5 — four specifically
is the fail-safe behavior requirement, both at the software and the network level. Five is the YAML
policy library, Chapter 4.4.1. And six is Chapter 6 — the results this deck spends almost all of its
time on." If the panel's clearly in a hurry: "This slide's scaffolding, not a finding — happy to move
faster here if you'd like."

---

## 3. Scope of the Thesis

**On screen:** Four scope rows — Attack Methods, The SDK, Testing Env., Verification.

**Say:** "I want to state four boundaries out loud, so nobody has to ask later why we didn't test
something that was never in scope to begin with." Take them one at a time: "Detection and mitigation
happen inside the SDN platform only — we're not making any claim about protecting assets outside that
network. We reviewed at least three ransomware families for infection technique, propagation, and
privilege escalation — and I'll just say it now, it was exactly three: WannaCry, NotPetya, and
BadRabbit. Our testbed is a virtual star topology, chosen specifically because it made lateral
movement easy to watch and easy to contain if anything ever escaped. And this last row is the one
that matters most for what's coming later in this talk — verification was always meant to include a
third party, not just us grading our own work. That's the exact commitment Change 1 makes good on."

---

## 4. System Overview

**On screen:** Problem framing paragraph + Core System architecture diagram (5 nodes around a
central Communication Fabric).

**Say:** "Here's the one design decision everything else in this thesis follows from: the Core
System orchestrates, and it does not detect or enforce anything itself. Everything it knows how to
do, it learned from a YAML file at runtime." Point at the diagram: "That's why RabbitMQ sits at the
center of this picture instead of any particular security tool — the Communication Fabric is
deliberately the most important box here, not the least important one." Walk the four satellites in
one breath: "Workflow Engine reads policy and emits commands, Threat Context Store persists history
for correlation, Module Lifecycle Manager discovers and loads modules at runtime, and Pluggable
Modules are where the actual tool-specific logic lives — NIDS parsing, SDN enforcement, whatever the
module does." If someone asks why we didn't just hard-code the ransomware logic directly: "That's the
exact mistake this architecture is built to avoid — every prior SDN-ransomware paper we reviewed did
exactly that, hard-coded the detection logic into the controller, which is also why none of them could
add a second detection tool without touching controller code."

---

## 5. System Architecture

**On screen:** Application / Control / Data plane diagram + a components table (Suricata,
OpenDaylight, RabbitMQ, YAML, Java SDK).

**Say:** "This is the standard SDN three-plane model, and our framework lives entirely in the
Application Plane — we never touch Control Plane or Data Plane internals ourselves." Trace the flow
out loud: "The Application Plane issues an abstract command, something like 'isolate this host.' The
Control Plane — OpenDaylight — translates that into OpenFlow. The Data Plane, the actual SDN-enabled
switch, is what drops the packets." Then say why that separation matters: "The framework never needs
to know how to program a switch, which also means swapping OpenDaylight for a different controller
would only touch one module, not the whole system." Point at the table briefly: "These five rows are
the concrete technologies behind that abstract diagram, and every one of them is independently
replaceable — that replaceability is really the whole thesis, in miniature."

---

## 6. The SDK & Its Integration Patterns

**On screen:** Three core contracts (PluggableModule, CoreSystemApi, Event&lt;T&gt;) + a 3-pattern
table (A/B/C).

**Say:** "Three Java interfaces are the entire surface area a third-party developer has to learn to
write a module for this system." Name them plainly: "`PluggableModule` is the lifecycle — start and
stop. `CoreSystemApi` is the only way to talk to the message bus — publish and subscribe. `Event<T>`
is the one envelope shape every message uses, no matter which tool produced it." Then separate
contracts from patterns: "The three integration patterns describe how a module actually *runs*, not
which contract it implements. Pattern A is a fully independent process — that's Suricata, that's
Maltrail. Pattern B lives inside the Module Registry process and reacts to events in memory — that's
OpenDaylight's response module. Pattern C is B plus an embedded HTTP listener." Point at the last
column specifically, because it's doing real work: "Pattern A needs zero changes to shared code to
add. B and C currently need the module's class added to a registration list — and I want to flag that
now, because that asymmetry comes back twice later in this talk: once when a tester reads exactly
what that registration list costs them, on slide 18, and again in our Finding-to-Fix table on slide
22. It's the single biggest usability finding the third-party testers gave us."

---

## 7. Implementation & Test Environment

**On screen:** 5-VM table + a 5-box pipeline diagram (Suricata → ingest module → RabbitMQ →
Workflow Engine → OpenDaylight).

**Say:** "Five VMs, split cleanly by role." Walk the table: "VM1 runs the controller and all core
services. VM2 is both the Open vSwitch bridge and the Suricata sensor — it mirrors its own traffic to
itself. VM3 and 4 are the Windows 7 victim machines. VM5 is PostgreSQL, our Threat Context Store."
Then point at the pipeline diagram: "Suricata's EVE JSON alerts are picked up by the embedded ingest
module and published onto RabbitMQ — that handoff is a deliberate decoupling, not an oversight, so
Suricata's own upgrade path never has to know our framework exists at all." If asked what happens when
something goes wrong: "That's exactly what the footnote on this slide is for — isolation can only ever
hit one host, by construction, a /32-scoped drop flow, never a subnet."

---

## 8. Results Snapshot

**On screen:** TP/latency table for WannaCry/NotPetya/BadRabbit + three readouts (~2s, 5m50s,
18m25s) + a transition line into Changes.

**Say:** "Ten trials per family, thirty trials total, one hundred percent true-positive rate across
every single one." Be upfront about the asterisk: "Zero false positives, zero false negatives in the
strict sense — though a few detections, flagged in the table's Note column, came from secondary
rather than primary Suricata signatures, and I want to say that plainly rather than let the hundred
percent number stand alone." Then give the headline number scale: "Two seconds, end to end, alert to
isolation. The fastest published ransomware encryption time is five minutes fifty seconds. Manual SOC
mean-time-to-acknowledge is eighteen minutes twenty-five seconds. So two seconds sits comfortably
inside the window where automated containment is actually useful — not just fast for its own sake."
Land the transition deliberately, slow down here: "That two-second figure is exactly what the August
6 feedback targeted — on two fronts at once. It was one bundled number that couldn't say which stage
cost the time, and the usability evidence behind the SDK itself came only from us, the people who
built it. Both of those get fixed starting on the next slide."

---

## 9. Changes. (section divider)

**On screen:** Both August 6 feedback items, quoted verbatim, side by side.

**Say:** "I want to read you these exactly as our adviser wrote them, because paraphrasing feedback
like this always loses something." Then read both quotes straight, no summarizing. "Everything from
this slide through slide 31 is a direct, traceable answer to these two paragraphs — nothing in this
section is work we did 'while we were at it.'"

---

## 10. Change 1 — Every Clause, Answered

**On screen:** Six-row requirement → resolution table.

**Say:** "Before I walk through how we actually did this, I want to show you we're answering every
clause of the feedback, not just the convenient parts." Walk the six rows top to bottom, fast — each
one is a one-line receipt. Then slow down on two of them specifically: "Rows four and five are the
hard part of this feedback — not just PASS or FAIL, and explain the fixes for FAIL results. Those
are the two I'm going to spend the next dozen slides making good on, in detail, because 'we fixed it'
isn't a satisfying answer on its own — you need to see exactly which finding, from exactly which
tester, led to exactly which fix."

---

## 11. New Methodology — Setup

**On screen:** Eligibility / Consent / Evaluation Kit / Contents, four spec rows.

**Say:** "Four things had to be true before either tester touched a line of code." Walk them as
decisions, not just facts: "First, eligibility — anyone on the research team was automatically
excluded. That's not a formality; the whole point of the August 6 feedback was that we can't grade
our own homework anymore. Second, consent — a real Privacy Notice and Informed Consent form, and in
the thesis itself the testers are never named, only Tester 1 and Tester 2. Third, the kit itself is
isolated on purpose — it's a separate Maven module the live Module Registry never loads, so whatever
a tester gets wrong while learning the API, it can't touch the actual running framework. And fourth —
this one's easy to gloss over, so I won't — the tool they're integrating, FooGuard, is fictional. If
we'd used a real tool like Zeek or Suricata, a tester's prior familiarity with *that* tool could have
made our SDK look easier or harder than it actually is. FooGuard exists so the only thing being
measured is the SDK, not the tester's history with some other product."

---

## 12. New Methodology — Procedure

**On screen:** Six-step procedure list + tester profile table (Tester 1: 6–10y, Intermediate;
Tester 2: 1–2y, Advanced).

**Say:** "Six steps, always in this order, and step five — compile — happens *before* step six, the
actual rating. That ordering is deliberate: neither tester rated anything they hadn't gotten working
first." Then introduce the two people directly: "Both are practicing cybersecurity engineers — not
CS students, not friends of the research team — because they're the real population that would
actually adopt an SDK like this to write a security module. And I picked these two on purpose for
their *contrast*, not in spite of it: Tester 1 has six to ten years of general programming experience
but rates themselves only intermediate on Java and API integration specifically. Tester 2 has one to
two years of overall experience but rates themselves advanced across the board. That gives us two
different kinds of 'new to this SDK' in the same n=2 — not a weakness, a deliberately useful spread."

---

## 13. The Testing Guide

**On screen:** The guide's own four-part structure (Before You Start / Parts 1–4).

**Say:** "At some point someone on this panel is going to wonder what these two people actually *did*
for ninety minutes, so let me show you the literal document we handed them." Hold up the structure:
"Before You Start sets the bar — Java 17, Maven, nothing else running, budgeted 60 to 90 minutes. And
there's a line in the guide I want to read you directly, because it reframes the entire exercise:
'the friction you notice while working is the actual data this exercise produces.' That's not
filler — it means we told the testers, explicitly, going slower and getting stuck is not a failure on
your part, it's the thing we're trying to measure. Then four parts: read first, fill in the blanks
second, compile third, rate fourth. I'm going to spend the next several slides inside parts one and
two specifically, because that's where the real findings come from."

---

## 14. Required Reading, In Order

**On screen:** Four required-reading items in sequence.

**Say:** "The guide is explicit that you are not allowed to skip straight to the code — and that's
not arbitrary, it's the whole point of the comparison. We're testing whether a fresh developer can
learn this SDK from real, shipped modules, not whether they can write Java from a blank page." Walk
the four items as a sequence, not a list: "First, the usability-dimension definitions themselves, so
they have the vocabulary before they need it. Second, two complete Pattern A modules — Suricata and
Maltrail — as the model for their own standalone module. Third, one complete Pattern B module —
OpenDaylight — as the model for their embedded module. Fourth, one already-finished payload class, so
they see one small design decision — how to name a field — worked out before they have to make that
same decision themselves. Every one of these four files already existed in the repo before this
evaluation; nothing was written specifically to make the exercise easier."

---

## 15. Filling In the Blanks

**On screen:** Two TODO tables (Pattern A ×6, Pattern B ×4) side by side + five "while you work"
journaling prompts.

**Say:** "Ten TODOs total — six in the standalone module, four in the embedded one — and every single
one of them points at the exact method in a real module to use as a model. Not 'go figure it out':
a specific citation, every time." Point at the two amber rows specifically: "These two are the ones
that matter most. `buildFooGuardAlertJson` is the core exercise of the whole standalone task — it's
where severity, category, and threat score all come together into one published event. And
`onMitigationCommand` *is* the embedded module, essentially — it's the one method that actually reacts
to a command." Then slow down for the real point of this slide: "The five bullets at the bottom are
what this slide is actually here for. Every concrete quote you're about to hear — 'had to guess,' 'you
have to be careful when changing it' — came from notes like these, written in the moment, while the
friction was still happening. Not recalled an hour later in a form. The next three slides go inside
exactly what each of these ten TODOs asked for, and why."

---

## 16. Translating a Foreign Vocabulary (Pattern A, TODOs 1–3)

**On screen:** Three TODOs (loadConfig, mapSeverity, categorize), each paired with what it touches
in the real SDK and, where one exists, the tester finding it produced — plus Tester 2's actual
`mapSeverity()` implementation, their real submitted code, shown directly beneath TODO-2.

**Say:** "I want to go one level deeper than the overview table, because this is where the panel's
questions are going to live, and I'd rather walk you there myself first." Take the three in order:
"TODO-1 is small — read a config key the same way three other keys just above it are already read.
That's testing something specific: can a developer extend a pattern by imitation, with zero
documentation written for that one key? TODO-2 is where it gets real. FooGuard reports its own
priority as P1 through P4; our system expects lowercase strings — critical, high, medium, low. Making
that translation sounds trivial, but it hides a genuine design decision: what do you do with a value
that's missing or doesn't match anything you expect? Two other real modules in this codebase each
made a *different* default choice here, for different reasons. And this is exactly the TODO where
Tester 2 told us, in their own words, they 'had to guess' a default severity value. That one sentence
is the direct source of the first row in our Finding-to-Fix table later." Point at the code block:
"This isn't a paraphrase — that's the literal method Tester 2 submitted. Notice there's no comment,
no explanation for why 'medium' is the fallback both on a missing value and on an unrecognized one —
that bare default, with nothing justifying it, is exactly what 'had to guess' looks like in actual
code." Then TODO-3: "It's the same shape of problem — turning a raw rule name into a category string
that our workflow engine actually matches on. Get it wrong here and a policy doesn't throw an error,
it just silently never fires. Same undefined-semantics problem as TODO-2, same finding." Land the
point: "So this isn't three unrelated fill-in-the-blank exercises. It's one coherent probe into
whether our API makes the 'right' default obvious — and the honest answer, from a real developer's
own code, was no, not yet."

---

## 17. From a Raw Line to a Published Alert (Pattern A, TODOs 4–6)

**On screen:** Three TODOs (calculateThreatScore, buildFooGuardAlertJson, parseFooGuardLine), each
paired with the SDK surface it exercises and the tester finding it produced — plus an excerpt of
Tester 2's actual `buildFooGuardAlertJson()` submission beneath TODO-5.

**Say:** "These last three TODOs are where everything from the last slide actually becomes a message
on the bus." TODO-4 first: "Derive a 0-to-100 threat score from the severity and category you just
normalized, by reusing a pattern that already exists in two other modules. This tests whether an
undocumented numeric convention can be correctly picked up from precedent alone." Then the one to
really slow down on: "TODO-5 is the core exercise of the entire standalone task. You take everything
you've built and wrap it using `AlertEnvelopeBuilder` — and I want to be specific about what that
class is for: its entire job, its only job, is assembling the envelope every message on our bus
needs — message type, event ID, timestamp, event type, source module, payload — so a developer never
has to hand-build that structure themselves. This is the single clearest test in the whole evaluation
of whether our core abstraction actually saves real work, or just renames the same manual assembly.
And here's what we found: Tester 2 rated all three Progressive Evaluation statements neutral on this
exact TODO — because the builder accepted invalid values silently. No validation, no error raised."
Point at the excerpt on screen: "This is the actual code — notice the gap yourselves: severity and
category go straight into the threat score and straight into the payload, no check in between. That
one finding is what directly drove our recommended fix: validate inside the builder itself and fail
fast, instead of accepting garbage quietly." TODO-6 closes the loop: "Validate the raw line, call
TODO-5, publish the result — the one TODO that chains every earlier decision into something that
actually runs." One more thing worth saying out loud here: "This isn't a TODO, so it's not graded, but
it's worth mentioning — the registration method every module uses, which testers had to read before
writing their own code, builds its own JSON object entirely by hand instead of using a builder.
Tester 2 noticed this too, and told us they ended up writing about twenty-five lines by hand to match
it. That's a fifth, separate finding, and it's in our fix table for the same reason — consistency
matters, and right now one part of our own codebase doesn't follow the abstraction we're asking
developers to use everywhere else."

---

## 18. Wiring In, and Knowing Where Not To (Pattern B, all 4 TODOs + the reading task)

**On screen:** Four TODOs plus one deliberately unassigned reading task, each paired with the SDK
surface it exercises and, for the reading task, the single most consequential tester finding in the
whole evaluation — plus an excerpt of Tester 2's actual `onMitigationCommand()` submission at the
bottom of the slide.

**Say:** "Pattern B is a different shape of task entirely — instead of running its own process, this
module lives *inside* the Module Registry and reacts to events. Four TODOs implement it." Move
through the first three quickly: "`getName` and `shutdown` are the bookends — trivial, modeled
directly on two lines from a real module. `initialize` is where it gets interesting: you store the
API reference, build a helper, and subscribe to an event type called `INITIATE_MITIGATION` — and I
want to flag something here on purpose — that event-type string isn't documented anywhere. The only
way to find it is to go read the real OpenDaylight module side by side, which is exactly the
required-reading habit we built into Part 1. `onMitigationCommand` is the reactive handler itself:
you have to check `instanceof` before you cast, because the event system's internal subscriber map is
untyped — that check isn't optional boilerplate, it's the actual safety boundary in this API — and
then decide for yourself what to do with any action your module doesn't handle." Point at the code
excerpt on screen: "That's not a paraphrase of the pattern — that's the exact `instanceof` check
Tester 2 wrote, verified against their real submission. It's a small piece of code, but it's the one
line that proves the type-safety boundary was actually understood and applied, not just described
back to us in a survey answer." Now slow all the way down for the real payload of this slide: "The
fifth item on screen isn't a TODO at all — it's a reading task, and it's the single most important
thing on this slide. We deliberately did *not* ask testers to edit `SdkModuleHost.java`. Instead, we
asked them to open it, read its two hardcoded chokepoints — a fixed list of module classes in one
method, and an if/else chain that decides how to route each command type in another — and just
estimate, without touching either one, how much work and risk a real addition would take. Why
withhold that edit? Because that exact file is what our own live SDN enforcement depends on today,
and our own internal audit already flags it as high-risk and deliberately deferred. And here's the
payoff: Tester 2's own words, reading that file, were 'you have to be careful when changing it.' That
single sentence — not a code change, a reading exercise — is the direct source of our 'module
registration hard-coded in two places' finding, and it's the reason we named that fix as future work
in Chapter 7 instead of attempting it mid-evaluation."

---

## 19. The Bar for "Done"

**On screen:** Terminal-styled `mvn -pl sdk-usability-evaluation compile` output ending in
`BUILD SUCCESS`.

**Say:** "I want this slide to be the least interpretive one in the whole deck, on purpose." There's
no ambiguity here: "Not 'I think I got it,' not a self-assessed checkbox — one specific Maven command,
run from the repo root, that either prints BUILD SUCCESS or it doesn't." If someone asks what happens
on failure: "The guide includes a short table of the half-dozen compiler errors a tester was most
likely to hit — a missed `instanceof` check, an unreported checked exception — and what each one
actually means in *this* codebase specifically, so nobody was stuck Googling a generic Java error on
their own." Close the loop back to the last three slides: "Only after clearing this bar did either
tester move on to the questionnaire — which is next."

---

## 20. Turning It Into a Measurable Survey

**On screen:** Profile/Dimensions/Overall/Qualitative four-part questionnaire breakdown + the
5-point response scale key table.

**Say:** "This slide is the direct answer to 'translate it into something measurable such as a
survey' from the original feedback." Count it out: "Thirty-six Likert items — twelve Cognitive
Dimensions, three statements each — plus three overall ratings, plus six open-ended questions." Then
point at the scale table specifically: "Look at the right-hand column. A rating of 3 isn't neutral and
forgotten — it's flagged, and it requires a written explanation before we accept it. That's a
deliberate design choice in the survey itself." And say the n=2 consequence out loud, because it's
honest and it heads off the obvious objection before anyone raises it: "With only two testers, nothing
gets averaged away. Every single rating is read on its own. A 3 from one tester is never diluted by a
5 from the other into a comfortable-looking mean."

---

## 21. Results, Not a Verdict

**On screen:** Full 12-dimension response table (Tester 1 vs Tester 2, pattern column) + three
readouts (36/36, 32/36, 0 at Disagree-or-lower).

**Say:** "Let me give you the headline numbers first. Tester 1 rated all thirty-six items Strongly
Agree. Tester 2 rated thirty-two of thirty-six Agree or higher, with four neutral, and zero — from
either tester — at Disagree or below." Then say directly why that's not being framed as a clean win:
"Four items weren't a 4 or a 5, and I'm not going to wave those away — they're exactly what the next
slide exists for." Point at the Pattern column: "Ten of twelve dimensions were convergent — both
testers landed in the same place. Two were divergent — Working Framework and Progressive Evaluation.
That divergence is informative, not noise — it usually means the two testers' exercises happened to
touch genuinely different parts of the SDK's surface, which is exactly what we'd expect from two
people with different experience profiles doing different tasks."

---

## 22. From Finding to Fix

**On screen:** Five-row finding → evidence → action table + a Chapter 3 update footnote.

**Say:** "This is the slide that answers 'explain what changes were made to address FAIL results'
most directly, and I want to walk every row, because each one traces a specific low rating back to an
exact tester's own words, and forward to a specific, assignable fix." Walk the five: "Alert values and
score semantics undefined — that's Tester 2's 'had to guess' quote from TODO-2, fixed by a reference
table of valid values. Invalid values accepted silently — that's the Progressive Evaluation neutral
on TODO-5's builder, fixed by validating inside `AlertEnvelopeBuilder` and failing fast. Guide files
too long — Tester 1 relied on code comments instead of the guide, fixed by shortening the guides and
adding a quick-start summary. Registration message bypasses the SDK builder — Tester 2's twenty-five
hand-written lines, fixed by extending the builder to cover registration messages too." Then slow
down for the amber row, because this is the one a sharp panelist will push on: "Module registration
hard-coded in two places is marked *deferred*, not fixed, and I want to be upfront about why. It's
Tester 2's 'you have to be careful when changing it' — the reading-task finding from two slides ago —
and it sits directly on our live SDN enforcement path. We didn't have a live network controller
available in our dev environment to safely regression-test a change there. Shipping an unverified fix
to the exact mechanism that isolates a compromised host felt like a worse outcome than disclosing the
limitation honestly and naming it as future work — which is what we did." Close on the footnote:
"Chapter 3 itself was updated with two new sections, formally defining all twelve Cognitive Dimensions
before Chapter 6 ever uses them — which satisfies the feedback's explicit instruction to update
Chapter 3."

---

## 23. Change 2 — Per-Stage Latency, Not One Number (overview)

**On screen:** Before/After framing row + a 5-node mini pipeline diagram (Deserialize → Load
Workflow → Match Policy → Dispatch Cmd → Route + Send).

**Say:** "This is the pivot into the second piece of feedback." State the problem plainly: "One
generalized pipeline number couldn't say which stage actually cost the time. So it's now five
independently measured stages, a full end-to-end trace table, and a dedicated analysis slide right
after it." Point at the diagram: "This exact pipeline is going to reappear on each of the next five
slides, with one box lit up amber at a time — think of it as a you-are-here marker, so you never lose
track of which stage we're inside."

---

## 24. Stage 1 — Consume & Deserialize

**On screen:** Mini pipeline (Deserialize highlighted) + 6-row metrics spec-list (n=38, mean
0.2ms...) + analysis text.

**What it does:** This is where an alert first enters the orchestration layer. The
`WorkflowQueueListener` consumes the raw message off `workflow_queue` (RabbitMQ) and deserializes
its JSON body into the platform's canonical event structure — the same `message_type` /
`event_id` / `timestamp` / `event_type` / `source_module` / `payload` envelope every module on the
bus agrees to use, regardless of which tool originally produced the alert. This is also where the
originating alert's identifier gets preserved as a `trace_id` carried through every later message in
the chain, which is what makes the whole pipeline auditable end-to-end rather than just stage by
stage.

**Say:** "The first stage we measured is also the cheapest. Parsing an incoming message into a typed
event object averages 0.2 milliseconds, and every single recorded instance finished inside one
millisecond." Say why that's reassuring rather than trivial: "There's nothing surprising here, and
that's actually the point — it's pure in-memory deserialization, no disk, no network call, so the
number is exactly what you'd expect it to be. That's a small piece of evidence, on its own, that the
measurement methodology behind all five of these stages is trustworthy."

---

## 25. Stage 2 — Load the Workflow

**On screen:** Mini pipeline (Load Workflow highlighted) + metrics (n=35, mean 7.5ms, per-run range
3.3–16.7ms) + analysis text.

**What it does:** The `WorkflowLoader` reads the available workflow definitions from disk — the
`.yml` policy files under `workflows/ransomware` — and parses them into the structures the engine
can evaluate against. This is the step that makes "Policy as Code" real: response logic isn't
compiled into the SDK, it lives in these external files, so changing what the system does about a
given alert means editing a YAML file, not recompiling and redeploying the framework. It's also the
one stage of the five that touches the filesystem rather than staying purely in memory, which is
exactly why it's the heaviest stage on average.

**Say:** "This is the heaviest stage on average, and the only one of the five with a visible learning
curve across the ten runs — per-run means fell from 16.7 milliseconds on the first run down to 3.3 on
the tenth." Name what that actually is, plainly: "That's a warm-up effect in the Java runtime — JIT
compilation, filesystem caching on the first read of the YAML file — not a performance problem that
gets worse with use. It gets better." Add the caveat yourself before anyone has to ask for it: "One
honesty note on the p95 and max columns here — this stage is recorded once per alert, not once per
command, so a typical run only gave us three to five data points. The mean and median are solid; the
percentiles are indicative rather than statistically stable, and we say so directly in the thesis
instead of presenting them with false precision."

---

## 26. Stage 3 — Match the Policy

**On screen:** Mini pipeline (Match Policy highlighted) + metrics (n=35, mean 0.1ms) + analysis
text.

**What it does:** The `WorkflowMatcher` takes the event deserialized in Stage 1 and the workflow
definitions loaded in Stage 2, and decides whether this specific alert actually triggers this
specific policy — comparing the event's `event_type` and payload attributes (e.g. does
`alert_type` contain `"ransomware"`, does `severity` meet the threshold) against each workflow's
configured trigger condition. If nothing matches, the event is simply not acted on by this
workflow and the evaluation ends here — which is the deliberate "no-match, no-action" behavior the
thesis describes for events with no authored policy yet. If something does match, that workflow is
handed to Stage 4 for execution.

**Say:** "This is the fastest stage in the entire pipeline — comparing an event against a YAML
trigger condition is a simple in-memory comparison, and it's effectively instantaneous." If you need
to summarize the first three stages in one sentence: "Pair this one with Stage 1 mentally — together,
deserialization and policy matching are proof that the SDK's own logic contributes essentially
nothing to the pipeline's latency budget. Whatever cost exists, it lives somewhere else."

---

## 27. Stage 4 — Dispatch the Command

**On screen:** Mini pipeline (Dispatch Cmd highlighted) + metrics (n=144, mean 1.4ms, per-run range
1.2–2.1ms) + analysis text.

**What it does:** Once Stage 3 confirms a match, the `WorkflowExecutor` interprets that workflow's
`steps` list and, for each `action` step, builds the corresponding response message — substituting
template variables (like `{{ trigger.payload.source_ip }}`) with real values from the triggering
alert — and publishes the result to `workflow_response_queue`. A single workflow can define several
action steps (log the event, request isolation, alert the SOC), which is exactly why this stage's
sample size (144) is so much larger than the single-per-alert stages before it: one alert in, up to
several commands out.

**Say:** "Notice the sample size jump here — 144, far more than any stage before it. That's because
one alert can trigger several mitigation commands, so this stage runs multiple times per alert
instead of once." Then make the real point: "Despite running the most often, it's also the most
consistent stage in the entire pipeline — a per-run range of just 1.2 to 2.1 milliseconds, the
tightest spread of any of the five." If pressed on why that consistency matters: "Command
construction and dispatch sits squarely inside our own code path with no external dependency, so
tight consistency here is exactly what you'd want from code the thesis is directly responsible for."

---

## 28. Stage 5 — Route Through the Registry

**On screen:** Mini pipeline (Route + Send highlighted) + metrics (n=247, mean 10.9ms, median 0ms,
p95 74.0ms, max 99ms) + analysis text.

**What it does:** The last stage is where the abstract command from Stage 4 becomes a concrete
delivery. The Module Registry's `CommandRoutingListener` consumes the command from
`workflow_response_queue` and resolves which registered module should receive it — by explicit
`target_module`, or by treating the command name as a capability key. Delivery then forks on how
that module runs: an **embedded** module (Pattern B/C — e.g. the OpenDaylight response module) gets
the command dispatched in-memory, inside the same process, via `SdkModuleHost`; a **standalone**
module (Pattern A) gets it published onto that module's own dedicated RabbitMQ command queue. That
fork — in-memory versus another broker hop — is the architectural reason this stage has by far the
largest sample size (247, since it's where every single generated command from Stage 4 ultimately
lands) and the widest spread: in-memory dispatch is close to free, a broker round-trip is not.

**Say:** "If the panel only remembers one of these five stages, make it this one." Give the numbers,
then immediately reframe them: "Highest sample size, 247. Highest mean, 10.9 milliseconds. But look
at the median — 0 milliseconds. Most routing operations finish in under a millisecond; a minority of
slower dispatches, up to 99 at the extreme, are what pull the mean upward." Say directly why this
matters: "That gap between median and mean is the pipeline's real variability, and it's concentrated
entirely in this one stage. This is the clearest possible illustration of why Change 2 was necessary
in the first place — a single generalized number would have hidden this story completely." Close with
the honesty note: "A value of 0 here means below the timer's resolution, not that literally no work
happened — we recorded everything in whole milliseconds, so that distinction matters if anyone asks
about the median directly."

---

## 29. End-to-End, Per Run

**On screen:** 12-row table — ten individual runs plus Pooled and Across-run summary rows (pooled
mean 90.1 ms, median 39 ms, p95 285.0 ms, max 329 ms).

**Say:** "This is Table 6-8, the complement to the five per-stage tables you just saw. Instead of one
stage at a time, it stitches all five back together per alert — 35 complete traces across ten runs."
Disclose the exclusion up front, don't wait to be asked: "Thirteen traces were excluded here for
missing at least one of the five stages — that's a real exclusion criterion, not us quietly dropping
inconvenient data." Point at the one number that matters most: "The mean of the ten per-run means,
87.4 milliseconds, sits almost exactly on top of the pooled mean, 90.1. That tells us the result
didn't drift across the testing session — it was consistent, run to run." If asked why the mean is so
much higher than the median: "Same answer as Stage 5 — a handful of alerts trigger more mitigation
commands than others, as many as twelve in one case against a typical three or four, and every
additional command adds its own dispatch time to that trace."

---

## 30. What This Confirms (analysis)

**On screen:** Two quote-blocks — "Where the ~2s Actually Goes" and "Why a Table, Not a Graph."

**Say:** "This slide ties everything we just walked through back to the number you saw at the start
of this talk." Give the key fact plainly: "In 25 of the 30 ransomware trials, the gap between the
system receiving the alert and OpenDaylight's rule actually being installed was 0.33 seconds or
less — and that interval already includes OpenDaylight's own enforcement latency." Draw the
conclusion out loud rather than leaving it implicit: "In other words, our own pipeline — the five
stages I just walked you through — accounts for well under half a second in the overwhelming majority
of trials. Most of that two-second headline figure sits before our SDK ever sees the alert, between
Suricata writing its log line and our forwarder picking it up." Be crisp about this if challenged:
"That's an honest attribution, not an excuse — we're not claiming credit for latency that belongs to
Suricata, and we're not hiding from it either." Then answer the other half of the original feedback
directly: "Why a table and not a graph? Five stages, six statistics, ten runs — that's three hundred
individual figures that all need to stay independently auditable. A bar chart collapses each stage to
one bar, and it would have made the workflow_load warm-up effect — 16.7 milliseconds down to 3.3 —
completely invisible. The simpler per-trial charts earlier in this deck still use line charts, because
one value per trial really is all a graph needs to carry."

---

## 31. What Changed, Net (impact summary)

**On screen:** Evaluation / Latency before-after spec rows + a "Net Result" quote block.

**Say:** "This is the compact, closing version of everything we've just walked through." Two rows,
said as two clean before/after pairs: "Researcher self-assessment became an independent, 36-item
survey with source-traced findings and a Chapter 3 update. One generalized pipeline number became
five independently measured stages, a full end-to-end trace table, and an explicit attribution of
where that headline figure actually comes from." Land the final line slowly — it's the thesis
statement for this entire section: "Both items from the August 6 feedback are closed with evidence,
not assertion."

---

## 32. Questions. (close)

**On screen:** Title restated + author/adviser credit line.

**Say:** "Thank you — I'm happy to take any questions." Then stop talking. If the room stays quiet
for a moment, it's fine to offer: "If it's useful, I can jump back to any specific table or slide
through the overview — just press Escape — rather than flipping through one at a time to find it."

---

# FAQ — Anticipated Panel Questions

Grounded directly in what the thesis itself documents, including its own stated limitations. Where
the honest answer is "we don't fully know," say that — the thesis already does, and walking it back
live would be a credibility problem, not a save.

---

**Q: Two testers is a very small sample. How can you draw any real conclusion from n=2?**

The thesis doesn't claim statistical generalizability from n=2, and says so explicitly — the
findings "indicate rather than establish" the SDK's usability. What n=2 *does* support is exactly
what's presented: a transparent, individually-read account of two real developers' experiences, each
backed by concrete, timestamped evidence (the Part 2 journaling notes) rather than a vague
impression. The explicit recommendation in Chapter 7 is to repeat this with more evaluators and add
an unguided task where testers choose their own integration pattern — both are named as future work,
not retrofitted excuses.

---

**Q: The testing guide mentions a PASS/MIXED/FAIL scale, but the deck shows a 1–5 Likert scale.
Which one was actually used?**

The 1–5 Likert scale, administered through the Google Forms questionnaire — that's what Chapter 6
reports and what this deck presents throughout. The guide's PASS/MIXED/FAIL option is offered as an
*alternative* scale for comparing a fresh rating against the existing `SDK_USABILITY_AUDIT.md`
document inside the kit; the guide itself says a 1–5 Likert "works too, and gives you more
statistical granularity" — which is the option that was actually used for the thesis's formal
evaluation.

---

**Q: Both testers are cybersecurity engineers rather than software engineers. Doesn't that bias
the evaluation toward a more security-literate audience than a typical SDK adopter?**

That's the correct population to test, not a bias — the thesis frames it explicitly this way.
Cybersecurity engineers are "the actual population a shipped SDK would recruit modules from," since
the modules this SDK exists to support (NIDS integrations, SDN response actions, threat-intel
connectors) are domain-specific security tooling, not general-purpose software. Testing with
generalist software engineers unfamiliar with the security domain would have introduced a different,
less representative bias — confusing unfamiliarity with the *domain* for friction in the *SDK*
itself.

---

**Q: registry_route_dispatch has a mean of 10.9 ms but a median of 0 ms, and a max of 99 ms. Isn't
that a red flag?**

It's the most informative number in the per-stage breakdown, not a red flag — it's precisely the
kind of detail a single generalized figure would have hidden, which is the whole justification for
Change 2. Most routing operations genuinely finish in under a millisecond; a minority of slower
dispatches pull the mean upward. The 99 ms maximum is still three orders of magnitude below the
30-second containment threshold the literature (Maimó et al.) treats as operationally effective
against self-propagating ransomware, so it doesn't threaten the system's real-world usefulness — but
it is flagged honestly as the stage carrying the pipeline's real variability, and as the most
promising target for future optimization work.

---

**Q: Why wasn't the hardcoded module-registration issue just fixed, instead of marked deferred?**

Because it sits directly on the live SDN enforcement path — the same code that installs
network-isolation flow rules — and the development environment didn't have a live network
controller available for safe, comprehensive regression testing of a change there. Shipping an
unverified change to that specific path risked introducing a defect in the one piece of the system
responsible for actually isolating a compromised host, which is a worse outcome than disclosing the
limitation and proposing the fix (declarative, single-point module registration) as explicit future
work in Chapter 7.

---

**Q: Your ~2-second response time is much slower than the millisecond-level responses reported by
Akbanov et al. and Cabaj & Mazurczyk. Isn't that a weakness?**

It's a deliberate architectural trade-off, not an oversight, and the thesis names it directly in
Chapter 6.2.2: those prior systems achieve millisecond response by hard-coding detection logic
directly inside the SDN controller process — which also means adding a second detection tool or
changing a response policy requires modifying and redeploying the controller itself. This thesis
accepts the latency cost of message-bus decoupling in exchange for the ability to add a new
detection tool (demonstrated live with Maltrail) without touching the orchestration core at all.
Both approaches are legitimate; they optimize for different things. And in absolute terms, ~2
seconds is still roughly 15x inside Maimó et al.'s 30-second operational threshold, and the SDK's
own measured contribution to that figure is only tens to low-hundreds of milliseconds — most of the
headline number is attributable to external tooling (Suricata log-write-to-ingestion), not to the
message-bus architecture itself.

---

**Q: One BadRabbit trial took 40.1 seconds — thirty times longer than any other trial. What caused
that?**

This is answered honestly rather than explained away: the thesis flags this specific trial (Test 9)
as a genuine, currently unattributed anomaly, and says so in those terms. It is explicitly *not* the
same trial as either SVCCTL/DCERPC detection miss discussed elsewhere (those trials had normal
response-chain latency once Suricata did alert) — Test 9's own detection timing was normal; the
41-second gap appeared *after* alerting, somewhere in the response chain. Candidate causes named as
worth investigating include message-broker backlog, a slow REST round-trip to the controller, or
VM state specific to that run — but the thesis does not claim to know which, and presents it as an
open limitation rather than retrofitting a confident explanation.

---

**Q: Why Clarke's Cognitive Dimensions specifically, rather than a more common usability
instrument like the System Usability Scale (SUS)?**

Because the SDK's users are developers writing integration code against an API, not end-users
operating a GUI, which is exactly the population Clarke's framework (an adaptation of Green &
Petre's original Cognitive Dimensions of Notations) was built to evaluate. SUS and similar
instruments are tuned for general interactive-system usability and don't have vocabulary for
API-specific concerns this thesis actually needed to measure — things like Premature Commitment
(being forced into early, hard-to-reverse design decisions) or API Viscosity (whether a small change
ripples outward disproportionately). Clarke's own prior work also reports its application to
evaluating Microsoft's own APIs, which is a closer precedent than any GUI-usability instrument.

---

**Q: Could the Maltrail integration — used to demonstrate extensibility — have been easier than a
real third-party integration, since the researchers built it themselves?**

That's a fair boundary to draw, and the thesis draws it itself rather than overclaiming: the
Maltrail (and Suricata, Fail2ban, Sysmon) integrations demonstrate that the framework's *event
model* can accommodate different alert formats and detection mechanisms without touching the
Workflow Engine, Module Registry, Threat Context Store, or SDN response components — that's a real,
verifiable architectural property. What those integrations do *not* demonstrate is how easily an
unfamiliar third-party developer can perform that same integration unassisted — that question is
specifically what the Cognitive Dimensions evaluation with the two independent testers was designed
to answer instead, and is why both pieces of evidence sit side by side in the thesis rather than
either one standing in for the other.

---

**Q: What's the single most important piece of future work?**

Two, named directly in Chapter 7: dynamic runtime module discovery and registration (removing the
hardcoded registration list that Change 1's evaluation flagged as the SDK's biggest friction point),
and re-running the Cognitive Dimensions evaluation with more evaluators and an unguided
integration-pattern-selection task, to see whether the current findings hold at larger scale and
under less-scaffolded conditions.

---

**Q: Did you ever test whether the evaluators' completed code actually works once wired into the
live system — does it really publish alerts, really get routed, really trigger a mitigation?**

That's deliberately not what this evaluation measures, and the kit is built to make that boundary
explicit: `sdk-usability-evaluation` is a standalone Maven module the live Module Registry never
loads, specifically so nothing a tester does during the exercise can touch the running system. We
measured whether an unfamiliar developer can correctly implement our actual SDK contracts — verified
by a real compiler, not self-report — not whether that specific module, once built, meshes into this
specific reference platform's live deployment. Those are different claims, and the thesis already
keeps them separate elsewhere: integration is answered by Maltrail, Suricata, and Fail2ban — three
real, live-wired modules proving the event model meshes with the running system — while this
evaluation answers a different question, Objective 2, can a developer create their own module easily
and efficiently. Conflating the two would have tested the wrong thing with the wrong instrument.
`BUILD SUCCESS` is the functional-correctness bar that actually applies here: it means the code
correctly implements `PluggableModule`/`CoreSystemApi`/`Event<T>` against the real, compiled SDK
classes a live module would use, not a self-reported impression. And the one place where sandboxed
usability and live-system integration actually touch is already on the record: the hardcoded
module-registration friction in Table 6-18 came directly out of this evaluation's reading task — it's
exactly the kind of integration-side issue a sandboxed usability test can surface, disclosed as
future work, not something the isolation boundary let us miss. Full runtime wiring (a real module
added to the live Module Registry, a real mitigation command round-tripped end to end) is named
future work for the same reason — it tests something genuinely different and deserves its own
evaluation design, not a late addition to this one.

---

**Q: Why doesn't the thesis paper itself include the testers' actual completed code or raw journal
notes — only the Likert ratings, quotes, and the Finding-to-Fix table?**

That's a fair gap in the written document, and it's worth being direct about rather than talked
around: the paper reports the distilled evidence because that's what Chapter 6 is structured to
argue from, but every rating and every quote traces back to a real, specific artifact, not an
assertion sitting on nothing. For example, the "had to guess a default severity value" quote
corresponds to one exact method — Tester 2's actual submitted `mapSeverity()`, independently
verified to compile — and it can be pulled up and read line by line on request, live, not just
described. The gap is in the written record's completeness, not in the evaluation's rigor: nothing
in Chapter 6 depends on taking the ratings on faith, and including the source excerpts as an
appendix is a reasonable improvement for any future revision of the document.

---

**Q: Tables 6-7 and 6-8 don't look that different from what you had before — is this actually a
different analysis, or just the same latency number broken into smaller pieces?**

It's a structurally different dataset and a different analysis, not a relabeling of the same number.
Before: one generalized end-to-end figure for the whole pipeline, with no way to say which part of
it cost the time — a single bar, nothing underneath it. After: five independently instrumented
stages, each separately measured across 10 runs with its own N, mean, median, p95, and max (Table
6-7); a full end-to-end trace table stitching 35 complete traces back together, cross-checked
against the per-stage figures (Table 6-8); and a dedicated analysis slide that does two things the
original single number structurally could not — it identifies *registry_route_dispatch* specifically
as the stage carrying the pipeline's real variability (a median of 0 ms pulled up to a 10.9 ms mean
by a minority of slower dispatches), and it explicitly attributes where the ~2-second headline figure
actually sits: mostly between Suricata's log write and the system receiving the alert, outside the
SDK's own five stages entirely. Neither of those two findings — the located variability, or the
external attribution — existed anywhere in the original generalized figure, because a single bundled
number has no internal structure to analyze. That's precisely what "independently analyze the
different stages of your pipeline instead of generalizing everything" asked for.
