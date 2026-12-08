# Anticipated Panel Questions
### An Extensible SOAR SDK with SDN Enforcement for Automated Response to Ransomware Alerts

30 questions a thesis defense panel is likely to ask, grouped by theme, each paired with a strong
answer grounded strictly in what the thesis documents — including the places where the thesis is
honest about a limitation rather than a clean result. Numbers match the deck and the thesis exactly.

---

## Fundamentals

**1. What does "SOAR" mean, and what does this SDK let someone do that existing tools couldn't?**
SOAR stands for Security Orchestration, Automation, and Response — platforms that tie an
organization's disconnected security tools together and automate parts of the detect-respond
workflow so a human analyst isn't the bottleneck for every alert. This thesis's specific
contribution is an SDK: a fixed contract (`PluggableModule`, `CoreSystemApi`, `Event<T>`) that lets
a developer wrap any existing tool as a "module" speaking one common event language, without
modifying a shared orchestration core each time a new tool is added. Previously, teams wrote
one-off integration code per tool pair, or were locked into a vendor's supported tool list.

**2. What does "SDN enforcement" concretely do to a network when the system acts?**
The SDN Response Module makes a REST call to OpenDaylight (the SDN controller), which pushes an
OpenFlow rule to the physical switch the compromised machine is connected to. That rule tells the
switch to drop all packets to or from that host's exact IP — a `/32`-scoped rule, never a whole
subnet. The practical effect: that machine can no longer send or receive any network traffic, with
no one touching the device or its cabling.

**3. What is a "pluggable module" in plain terms — what does a developer actually write?**
A small, independent program connecting one specific security tool to the framework. At minimum it
implements three SDK methods: `initialize()` (start up, connect), `shutdown()` (clean up), and
logic that either publishes events (if it's reporting a detection) or subscribes to commands (if
it's waiting to be told to act). That's the entire surface area a developer has to learn —
tool-specific logic is written once, and the framework handles delivering messages to and from
everyone else.

**4. What's the actual difference between "the SDK" and "the platform" in this thesis?**
The SDK is the reusable library — the three core interfaces plus shared data models — usable by any
developer, for any tool, in any deployment. The platform is this thesis's own reference
implementation that *uses* that SDK: a real Core System, Workflow Engine, and specific modules
(Suricata, OpenDaylight, etc.), built as the case study proving the SDK works. Someone else could
take just the SDK and build an entirely different platform with it.

**5. When you say a host is "isolated," what physically happens to it?**
Nothing physical — no cable pulled, no power cut. The change is entirely at the switch: a flow
rule is installed that silently drops every packet to or from that host's IP. The machine stays
powered on and running; it simply can't send or receive network traffic, which stops ransomware
from reaching new targets, phoning home, or exfiltrating data, while leaving the machine intact for
forensic investigation afterward.

---

## Architecture & Design Rationale

**6. Why RabbitMQ/AMQP instead of Kafka, a REST callback, or a shared database?**
The thesis needed guaranteed delivery (message persistence, delivery acknowledgements) and
content-based routing without producers knowing who consumes their events — AMQP's topic-exchange
model gives both natively. A shared database would require polling, adding latency and coupling
every module to a shared schema; Kafka is built for high-throughput log replay at a scale this
single-organization platform doesn't need, and adds operational complexity (partitioning, consumer
groups) the actual requirement — reliable pub/sub between a handful of modules — doesn't call for.

**7. Why a fully decoupled, message-driven architecture at all, given the latency cost it adds?**
It's a traded cost, not a hidden one. Tightly-coupled systems in the literature (Akbanov et al.,
Cabaj & Mazurczyk) hard-code detection logic inside the SDN controller process, which is why
they're fast — there's no bus to cross. But that coupling is also why none of them can add a second
detection tool without modifying and redeploying the controller. This thesis's entire extensibility
claim — adding Maltrail with zero changes to the Workflow Engine, Module Registry, or SDN response
components — is only possible because of the decoupling.

**8. Why SDN enforcement specifically, rather than a host-based response (EDR kill-process,
firewall rule, agent-pushed quarantine)?**
Host-based response requires an agent already running and uncompromised on the target machine —
exactly the assumption ransomware is designed to violate first. SDN enforcement acts at the network
layer, outside the blast radius of the compromised host: even if the endpoint's own defenses are
disabled, a flow rule installed at the switch still cuts its connectivity. The trade-off, openly
acknowledged: SDN enforcement can't stop local file encryption already in progress — it stops
propagation and C2, not the first file written.

**9. At root, what problem is this thesis actually solving — ransomware detection, or an
integration/extensibility problem wearing ransomware as a case study?**
It's fundamentally an integration problem. The literature review's own synthesis names the
architectural gap directly: prior SDN-ransomware systems are monolithic and tightly coupled, so
augmenting the detection mechanism requires direct modification of the controller's logic.
Ransomware is the case study used to demonstrate the SDK under a realistic, high-stakes workload —
which is why the extensibility test (adding Maltrail) and the usability evaluation sit alongside the
ransomware detection results as equally load-bearing evidence, not an afterthought.

**10. Is there a deeper, more transferable research contribution here beyond the ransomware case
study itself?**
Arguably the most transferable part is proof that a message-driven, SDK-defined module contract can
host heterogeneous detection tools (a NIDS, a fictional SDK-conformant tool, Suricata, Maltrail)
under one orchestration core without touching that core. That's a reusable architectural pattern for
security automation generally — the ransomware case study is the vehicle the thesis chose to
demonstrate and measure it concretely, not the limit of where the pattern applies.

---

## SDN / Ransomware Detection Results

**11. Your ~2-second response time is thousands of times slower than the millisecond-class systems
in your own literature review. Why should anyone use this over theirs?**
Because those systems buy that speed by hard-coding detection logic inside the SDN controller
itself — adding a second detection tool means rewriting the controller. This thesis trades that
speed for extensibility, demonstrated live by adding Maltrail with zero changes to any core
component. In absolute terms, ~2 seconds is still roughly 15x inside the 30-second containment
window the literature (Maimó et al.) treats as operationally effective, and the SDK's own measured
contribution to that figure is tens of milliseconds, not the full two seconds.

**12. How much of that ~2 seconds is actually your system, versus external tooling being slow?**
Per the response chains in Tables 6-2/6-4/6-6, in 25 of 30 trials the gap from "system receives
alert" to "OpenDaylight rule installed" was 0.33 seconds or less — an interval that already includes
OpenDaylight's own enforcement latency. The per-stage breakdown (Tables 6-7/6-8) shows the SDK's own
pipeline cost is tens to low-hundreds of milliseconds. Most of the headline 2-second figure sits
between Suricata writing its log line and the forwarder picking it up — outside the SDK's own code
entirely, and attributed as such rather than claimed as credit.

**13. One BadRabbit trial (Test 9) took 40.1 seconds — roughly 30x every other trial. What caused
it?**
This is answered honestly rather than explained away: the thesis has no attributed cause for Test 9
and says so directly, naming broker backlog, a slow REST round-trip, or VM-specific state as
candidates worth investigating, none confirmed. It is explicitly not the same trial as either
SVCCTL/DCERPC detection miss discussed elsewhere — Test 9's detection timing was normal; the delay
appeared somewhere in the response chain afterward. It's presented as a disclosed, open limitation,
not a buried one.

**14. You tested exactly three ransomware families, all from 2017. Does this generalize to modern
ransomware-as-a-service variants with active evasion techniques?**
No, and that's a stated scope limitation, not an oversight. The families were chosen to vary one
variable at a time while holding "2017, self-propagating, SMB-based" constant — testing against
modern RaaS variants with different evasion techniques is named directly as future work, not
something this thesis demonstrates or claims.

**15. Why these three families specifically — WannaCry, NotPetya, BadRabbit — and not a broader or
more recent set?**
They form a deliberately controlled triad, not a convenience sample. WannaCry establishes the
baseline: EternalBlue exploitation, pure worm propagation. NotPetya adds a second propagation vector
(Mimikatz credential theft plus PsExec/WMIC) on top of the same exploit, testing a more complex
attack chain. BadRabbit swaps EternalBlue for EternalRomance entirely, testing generalization to a
different exploit within the same lateral-movement family — one variable changed at a time.

---

## Cognitive Dimensions Usability Evaluation (Change 1)

**16. With only two evaluators, how can the usability findings mean anything at all?**
The thesis doesn't claim statistical generalizability from n=2 — it says the results "indicate
rather than establish" the SDK's usability. What n=2 does provide is a transparent,
individually-read account backed by concrete, timestamped evidence (the testers' in-the-moment
friction notes) rather than a vague impression, which is a methodological improvement over the
prior researcher self-assessment even at small scale. A larger, multi-evaluator replication is named
directly as required future work.

**17. Why did you pick two testers who are both cybersecurity engineers instead of general software
developers?**
Because that's the actual population a shipped SDK would recruit module authors from — the modules
this SDK supports (NIDS integrations, SDN response actions, threat-intel connectors) are
domain-specific security tooling, not general-purpose software. Testing with generalist developers
unfamiliar with the security domain would have introduced a different, less representative bias —
mistaking unfamiliarity with the *domain* for friction in the *SDK* itself. The two testers also
have deliberately contrasting experience levels — one with more general programming experience but
only intermediate self-rated Java/API familiarity, the other with less overall experience but
advanced self-ratings across the board — which gives two different kinds of "new to this SDK"
rather than one narrow profile.

**18. Why Clarke's Cognitive Dimensions specifically, rather than a general usability instrument
like the System Usability Scale (SUS)?**
Because the object being evaluated is an API surface developers write code against, not an
end-user interface. SUS and similar instruments were built to measure GUI interaction quality and
have no vocabulary for what actually makes an SDK hard to use — Premature Commitment (forced early,
irreversible decisions) or API Viscosity (whether a small change ripples outward) aren't concepts a
general usability scale captures. Clarke's framework, adapted from Green & Petre's Cognitive
Dimensions of Notations, was also previously applied to evaluating Microsoft's own APIs — a direct
precedent for exactly this kind of artifact.

**19. Why hands-on coding tasks instead of just having developers read the API docs and rate it
from impression?**
Because reading documentation and forming an opinion measures *perceived* usability, not *actual*
usability, and the two frequently diverge. Several of Clarke's dimensions — Progressive Evaluation,
Penetrability — can only be observed by watching someone actually try to use the thing and hit real
friction. The "while you work" journaling notes taken during the coding exercise are what produced
concrete, attributable findings (like "had to guess a default severity value"); a rating collected
without first doing the exercise would have had nothing concrete to anchor it to.

**20. Walk through exactly how a tester went from nothing to a submitted rating. What were the
concrete steps?**
Six steps, in order: (1) complete a Privacy Notice and Informed Consent Form; (2) read the
orientation materials — the SDK overview and the twelve Cognitive Dimension definitions; (3)
implement all 6 TODOs in the standalone module skeleton (Pattern A); (4) inspect the embedded
registration code, then implement all 4 TODOs in the embedded module skeleton (Pattern B); (5) run
the compile command until it returned `BUILD SUCCESS`; (6) complete the 36-item Likert
questionnaire, 3 overall ratings, and 6 open-ended questions. Only after step 5 passed did step 6
begin.

---

## Per-Stage Latency — Tables 6-7 / 6-8 (Change 2)

**21. Why these particular five stages — why not break the pipeline down further, or coarser?**
The five stages map onto five real, separately-instrumented methods that are the orchestration
layer's actual processing boundaries: consume/deserialize, load the matched workflow, match the
policy, build and dispatch the command, and route the command through the registry — each a
distinct responsibility (ingest, load policy, match policy, build command, deliver command).
Breaking it down further would measure implementation detail rather than architectural stages;
grouping it coarser is exactly the "one generalized number" the August 6 feedback explicitly
rejected.

**22. The routing stage has a mean of 10.9 ms but a max of 99 ms — nearly 10x the mean. Doesn't
that variability undermine the "near-instant" containment claims?**
The median for that stage is 0 ms — most routing operations finish in under a millisecond — and the
mean is pulled upward by a minority of slower dispatches. This is presented as the pipeline's real
variability, not hidden behind a single generalized number, which is the entire point of the
per-stage rework. The 99 ms worst case is still negligible against a 30-second operational
threshold, but it's flagged honestly as the stage carrying the most variability and the most
promising target for future optimization, rather than smoothed over.

**23. Concretely, how did you instrument five separate pipeline stages to get these numbers?**
Integrated telemetry instrumentation records a timestamp at each of the five boundaries — event
consumption/deserialization, workflow loading, policy matching, command dispatch, and registry
routing/dispatch — for every alert processed. A fixed batch of five simulated alerts was sent
through the pipeline repeatedly, across 10 runs, and the resulting per-stage durations (recorded in
whole milliseconds) were pooled into Table 6-7, with the complete end-to-end traces forming Table
6-8.

**24. How do you know a mitigation command actually isolated the correct host, and not some other
one?**
Every mitigation command carries a `mitigation_id` that is threaded through the command-routing
listener, the module host, and the OpenDaylight client; the resulting flow rule is installed under
a flow ID scoped to that same `mitigation_id`. Combined with the alert's separately-carried
`trace_id`, every installed flow rule across all 30 ransomware trials was manually traced back to
its triggering alert and confirmed to target the correct host, with zero instances of misrouted or
over-broad enforcement.

**25. What concretely stopped an isolation action from accidentally taking down an entire subnet?**
The flow-rule construction restricts every isolation rule to a `/32`-scoped IP match (plus, where
applicable, a specific MAC match) rather than any subnet or wildcard match — structurally, a
successful isolation can only ever affect the single intended host. This was confirmed against the
controller's active flow table after each trial, not just assumed from reading the code.

---

## Related Work, Significance & Future Work

**26. Your extensibility claim rests on you adding Maltrail yourselves. Doesn't that just prove you
can use your own API, not that it's extensible for an outside developer?**
That's a fair distinction, and the thesis doesn't conflate the two. The Maltrail/Suricata/Fail2ban/
Sysmon integrations prove an architectural property — the event model accommodates different alert
formats without touching core components. Whether an *unfamiliar* developer can do this unassisted
is a separate question, which is exactly what the independent Cognitive Dimensions evaluation with
two outside testers was built to answer instead. Both pieces of evidence exist because neither alone
would be sufficient.

**27. The hardcoded module-registration problem was left "deferred" rather than fixed. Isn't that
just not finishing the thesis?**
It's a scoping decision made for a specific, stated reason: that code path feeds directly into live
SDN flow-rule installation, and the development environment had no live network controller available
for safe regression testing of a routing change. Shipping an unverified change there risks breaking
the one mechanism that actually isolates a compromised host — a worse outcome than disclosing the
limitation. It's named explicitly as future work, not silently dropped.

**28. The thesis mentions the OASIS CACAO standard. Is this SDK meant to actually interoperate with
CACAO playbooks, or is that just a design inspiration?**
Currently just a design-philosophy alignment, not implemented interoperability, and the thesis is
explicit about that distinction. The SDK's YAML workflow layer externalizes policy from the runtime
the same way CACAO externalizes playbooks from vendor-specific tooling, which positions the
architecture in the same direction the industry standard is heading. Actual CACAO schema
compatibility would be a meaningful next step if this moved toward real-world adoption.

**29. Could this extensibility model work for threat domains beyond ransomware — insider threats,
DDoS, privilege escalation?**
Future work names exactly this: insider threats, distributed denial-of-service, privilege
escalation, and advanced persistent threats are called out directly as expansion targets. Nothing
in the Core System — the Workflow Engine, Communication Fabric, or Module Registry — is
ransomware-specific by design. Ransomware was chosen as the case study because it has urgency and a
measurable containment window, not because the architecture is limited to it.

**30. What would concretely have to change to run this outside a lab, in production?**
Two things, both named directly as future work rather than presented as solved: the current
deployment uses a single RabbitMQ node and a single OpenDaylight controller instance with no
clustering, which is adequate for a research prototype but not production high availability — a
three-node RabbitMQ cluster with mirrored queues and OpenDaylight controller clustering would be
needed. Separately, the hardcoded embedded-module registration list would need to become dynamic
runtime discovery before onboarding new modules in production without redeploying the core.
