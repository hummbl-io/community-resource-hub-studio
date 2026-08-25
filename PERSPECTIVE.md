# Perspective: HUMMBL × ARCHI Opportunity Space

**Author:** Devin (first impressions, post-exploration)
**Date:** 2026-08-21
**Version:** 0.1.0
**Status:** Perspective with Base120 alignment — not a plan, not a recommendation, not a decision
**Grounding:** Internal artifact audit + external landscape research + Base120 mental model selection (MCP-verified)
**Predecessor:** MEETING-MAP.md (240-candidate map, 2026-08-06 intake)

---

## What this document is

This is not a strategy. It is not a proposal. It is what I actually think after reading everything we have built, everything we have planned, and the external landscape ARCHI operates in — now sharpened by eight Base120 mental models selected via the HUMMBL MCP server and applied to the situation.

It is written to be wrong in useful ways — to surface the assumptions that need pressure-testing before any next conversation with Aviva. If you read this and disagree, that is the point. The disagreement is where the real strategy starts.

---

## Base120 grounding

Eight models were selected and MCP-verified for this perspective. They are not decorative — each one changed how a section below is framed. The full alignment report is in §9. The models, in order of first application:

| Code | Name | Transformation | Where it lands |
|------|------|----------------|----------------|
| P15 | Assumption Surfacing | Perspective | §1, §6 |
| P2 | Stakeholder Mapping | Perspective | §2, §7 |
| DE7 | Pareto Decomposition (80/20) | Decomposition | §3 |
| IN1 | Subtractive Thinking | Inversion | §3, §8 |
| CO17 | Orchestration vs Choreography | Composition | §4 |
| SY1 | Leverage Points | Systems | §4, §7 |
| SY20 | Systems-of-Systems Coordination | Systems | §4 |
| RE8 | Bootstrapping | Recursion | §5 |

**Transformation pattern:** P (Perspective) and SY (Systems) dominate, with DE (Decomposition) and IN (Inversion) supporting. CO (Composition) appears once as the architectural discriminator. RE (Recursion) appears once as the sequencing logic. This pattern is itself diagnostic: the work needed reframing and systems-level thinking more than it needed building or iteration. This is a re-orientation, not an implementation plan.

---

## 1. The friction map is the thesis. The 240-candidate map buried it.

**Models: P15 (Assumption Surfacing)**

The strongest artifact in the entire studio is the Burden Friction Map. It is the one thing that does what HUMMBL is actually good at — it names a structural problem with precision, grounds every claim in a source, and frames itself honestly ("what this is / is not"). It says: five partners, five platforms, no shared network. A referral from Grady to a Piedmont-affiliated CBO becomes a phone call or a fax. This is not a software problem any single partner can solve. It is a network problem.

That diagnosis is describing a governed coordination problem across organizational boundaries where no single party has authority. That is what HUMMBL's architecture is — a coordination bus, audit trails, delegation tokens, provenance, consent modeling, governance. The friction map is the problem statement for HUMMBL's existence. It just hasn't been connected to that fact yet.

The 240-candidate map took that thesis and dissolved it into volume. 240 tools, 14 prototyped, 7 live on public APIs. Most are dashboards, maps, explorers, directories — useful, competent, and exercisable by any vendor with a React stack and a Census API key. They do not exercise what makes HUMMBL different. They are competence demonstrations, not strategic positioning.

**P15 applied:** The map is not wrong on its facts; it is wrong on its framing. The hidden assumption stack was:

- *ARCHI is a buyer choosing from a product catalog* (it is a convener)
- *Breadth demonstrates capability* (breadth without a thesis demonstrates competence, not positioning)
- *Aviva's role is procurement* (her role is grant design and research)
- *The "pick one" conversation flow would resolve the breadth* (the picking never happened; the breadth became the artifact)

Surfacing these converts the map from a failed product menu into a research artifact — the draft of a paper on governed coordination for SDOH. The map's failure is also an asset, once the assumptions are named.

---

## 2. ARCHI is not a customer. Treating it as one distorts everything.

**Models: P2 (Stakeholder Mapping)**

ARCHI is a backbone organization for a collective-impact initiative. It was convened in 2012 by GHPC, the Atlanta Regional Commission, and United Way. It has a 28-year goal. It is housed at the Georgia Health Policy Center at Georgia State's Andrew Young School of Policy Studies. It is not a company with a software budget. It is a convener with grant authority, research authority, and coordination authority.

The GREENFIELD_INTAKE_ONLY flag on the meeting map is honest about this. But the 240-candidate map was generated as if ARCHI were a buyer choosing from a product catalog. That framing produces the wrong artifacts. A buyer picks a tool. A convener convenes grants, co-authors research, and coordinates partners. The artifacts you build for a convener are different from the artifacts you build for a buyer.

Aviva Berman is Director of Strategic Initiatives at ARCHI. She is a health systems strategist on the Invert the Burden initiative, specifically the Community Resource Hub and partner network. She has grant implementation and evaluation experience at city and state levels. She is not a procurement authority. She is a **grant design and research authority.** The path to anything real goes through her grant-writing capacity and her research convening capacity — not through her choosing tool #169 from a menu.

Jeff Smythe is the executive director. Dr. Karen Minyard is on GHPC leadership. Aviva reports into this structure. The intake was with Aviva, which is right — she is the strategy contact. But the authority structure matters for what kind of relationship is possible.

**P2 applied:** ARCHI is not one stakeholder — it is a coalition of stakeholders with different authorities, different platforms, and different incentives. The stakeholder map that should exist (and does not yet) has at minimum:

| Actor | Authority type | Pain ownership |
|-------|---------------|----------------|
| Aviva Berman (ARCHI) | Grant design, research convening | Owns the coordination problem |
| Jeff Smythe (ARCHI) | Executive, partnership | Owns the coalition mandate |
| Dr. Karen Minyard (GHPC) | Research, institutional | Owns the academic affiliation |
| Grady | Health system, platform owner | Experiences fragmentation as friction |
| Piedmont | Health system, platform owner | Experiences fragmentation as friction |
| Emory | Health system, platform owner | Experiences fragmentation as friction |
| Mercy Care | Health system, platform owner | Experiences fragmentation as friction |
| Techbridge | Technology nonprofit | Built the housing portal — partner, competitor, or precedent? |
| Georgia state (GTA) | Procurement, AI governance | Owns the regulatory requirement |

The critical unknown is pain ownership: do the five partner health systems experience the platform fragmentation as a problem they would pay to solve, or as "ARCHI's problem" that they tolerate because ARCHI coordinates for free? This determines whether Path D (platform company) is real.

---

## 3. There is a structural intersection, and it is small.

**Models: DE7 (Pareto Decomposition), IN1 (Subtractive Thinking)**

Of 240 candidates, I count 7 that sit at the actual intersection of HUMMBL's differentiated capability and ARCHI's structural problem:

| # | Candidate | What it actually is |
|---|---|---|
| 4 | Invert the Burden Friction Map | The diagnostic. Built. The thesis. |
| 30 | Closed-Loop Referral Tracker | The coordination mechanism — HUMMBL's bus is this |
| 53 | Voice-to-Decision Traceability Ledger | Governance and provenance — HUMMBL's audit trail |
| 193 | ARCHI Data Asset Inventory | Data governance — what exists, who owns it, who can access |
| 196 | Consent and Permission Modeler | The trust layer — HUMMBL's delegation and consent machinery |
| 200 | Interoperability Standards Crosswalk | The bridge to FHIR SDOH, 360X, USCDI |
| 228 | ARCHI AI Governance Sandbox | HUMMBL's actual identity — governed agent behavior |

The other 233 are tools ARCHI could use but that any vendor could build. They are not a moat. They are not a wedge. They are competence. Competence is necessary but it is not a strategy.

The 7 are a strategy. They describe a governed coordination layer for cross-organizational SDOH referrals — the thing that makes the closed loop measurable, auditable, and trustworthy across five platforms that do not share a network. That is a thing HUMMBL can do that Unite Us, findhelp, and Epic cannot do alone, because none of them is the neutral governance layer between the others.

This is the part I am most confident in and most willing to be wrong about. The intersection is real. Whether ARCHI experiences it as a problem they would pay to solve, or as "ARCHI's problem" that the partners tolerate, is the open question.

**DE7 applied:** This is a textbook 80/20 — 3% of the candidates (7 of 240) carry the strategic weight; 97% are competence demonstrations. The 233 are not waste — they prove the integration layer works and the design system is coherent. But they are not the thesis. The 7 describe a governed coordination layer. That is the 80/20.

**IN1 applied:** The studio gets stronger if 233 of 240 are explicitly reclassified as "competence demonstrations, not strategy" and the 7 are elevated to "the actual opportunity." The friction map becomes more powerful when it is not surrounded by 13 dashboards that dilute its diagnostic force. Subtract to clarify. This is a presentation and rhetorical change, not a code change — but it changes what the studio says. The next instrument built should be one of the 7, not candidate #241. If a new candidate is proposed, it must justify why it is not dashboard #14.

---

## 4. The external landscape makes this more real than I expected.

**Models: CO17 (Orchestration vs Choreography), SY1 (Leverage Points), SY20 (Systems-of-Systems Coordination)**

Three things exist right now that I did not know about before this exploration:

**1. ARCHI has active federal grant funding.** HHS Office of Minority Health award CPIMP241396 — "Inverting the Burden of Navigating Health and Social Services with Community Resource Hubs: A Metro-Wide Patient-Centered Social Needs Referral Network." This is a demonstration award. It is the actual funding vehicle for the work Aviva does. It is not software procurement money — it is pilot/demonstration money that could include a technology partner. This changes the path-to-revenue question entirely.

**2. Georgia has active AI governance requirements.** SB 444 (signed 2026) regulates AI in health insurance utilization review. GTA's SS-25-001 (effective July 2025) requires human-in-the-loop review, audit logs, and PII/PHI protections for all state executive-branch AI use. CIO Shawnzia Thomas's framing is "AI governance is security." HUMMBL satisfies these by architecture, not by policy documentation. This is a procurement-relevant differentiator if the path goes through the state.

**3. The SDOH interoperability standards are being actively built but adoption is fragmented.** HL7 FHIR SDOH Clinical Care v3.0.0-ballot (January 2026), the Gravity Project, 360X closed-loop referral spec, USCDI v4. The standards exist. The gap is not the standards — it is the governance and coordination to implement them across organizational boundaries. The EHRA's own 2024 report says the non-technical barriers are the real problem: flexible standards, financial incentives, and tailored local approaches. That is HUMMBL's lane — the governance and coordination layer, not the protocol layer.

The combination of these three is what makes this more than a research interest. There is grant money. There is regulatory pressure. There is a standards gap that is governance-shaped. The intersection is not theoretical.

**CO17 applied:** This is the architectural question the friction map is implicitly asking. ARCHI's current model is orchestration — ARCHI as the central convener coordinating partners. The friction map's diagnosis ("five platforms, no shared network") implies the real need is choreography — distributed peer-to-peer coordination where no single party is the hub. HUMMBL's coordination bus is choreography infrastructure (append-only, multi-party, no central authority). Unite Us, findhelp, and Epic are each orchestration platforms (centralized within their network). The gap is not another orchestrator — it is a choreography layer between the orchestrators. This is the structural reason HUMMBL is positioned for this and the platform vendors are not. The pitch (whenever it happens) is choreography, not orchestration: HUMMBL does not replace Unite Us — it governs the handoff between Unite Us and findhelp. That is a different category of product and a different buyer conversation.

**SY1 applied:** The leverage point is not "build more tools" — it is "make the handoff between existing platforms governed and visible." The friction map already identified this (the handoff is where the referral breaks). The 240-candidate map did not act on it because it was generating breadth, not targeting leverage. The next conversation with Aviva should test whether she experiences the handoff as the leverage point. If she does, the 7-candidate intersection is the right frame. If she experiences leverage elsewhere (e.g., CHW workload, screening rates), the intersection frame needs adjustment.

**SY20 applied:** ARCHI's problem is literally systems-of-systems — five independent health systems, each with its own platform, each with emergent behavior, none sharing a network. This is not "build a system." It is "coordinate between existing systems." The EHRA's 2024 report confirms: the non-technical barriers (governance, financial incentives, local approaches) are the real problem, not the standards. HUMMBL is a governance layer for systems-of-systems. The mapping is explicit:

| HUMMBL component | Systems-of-systems function |
|-----------------|---------------------------|
| Coordination bus | Inter-system message passing |
| Audit trail | Inter-system provenance |
| Delegation tokens | Inter-system authority |
| Consent modeler | Inter-system trust |

This mapping is the technical core of any grant proposal or research paper.

---

## 5. The paths are not what the meeting map assumed.

**Models: RE8 (Bootstrapping)**

The meeting map assumed one path: show Aviva 240 candidates, she picks one, we build it. That is the buyer-vendor path. ARCHI is not a buyer. The actual opportunity space has at least four paths, and they are not mutually exclusive:

**Path A — Research affiliation.** HUMMBL as a research partner with GHPC and Georgia State faculty. Co-authoring on governed coordination for SDOH referral networks. This is Path B from your own research roadmap — "approach Georgia Tech, Emory, or Georgia State faculty with published papers." Aviva is at Georgia State. You are preparing for law school at Georgia State. The institutional affiliation is already there. The friction map and the 240-candidate analysis are the draft of the first paper. This costs nothing, builds credibility, and creates the relationship that makes the other paths possible. This is the lowest-friction path and probably the first one.

**Path B — Grant-funded pilot.** HUMMBL as the technology and governance partner on a grant that ARCHI convenes. The HHS OMH demonstration award is the model. The next grant cycle could include a governed coordination layer for cross-platform SDOH referrals. Aviva writes grants. She has grant implementation experience. This is her actual authority. The pitch is not "buy our tool" — it is "we are the governed coordination infrastructure that makes the closed-loop referral measurable and auditable across your five platforms, and we can be a line item in your next grant."

**Path C — State-level governance infrastructure.** HUMMBL as the governed-AI layer for Georgia's SDOH referral network, procured through GTA. The state has the AI governance requirements. The state has the SDOH mandate. The state has the budget. This is the enterprise path. It requires clearing state procurement barriers. Your April intel note flags this as a beachhead that "doesn't require clearing federal procurement barriers." This is a 12-24 month cycle and probably the highest ceiling.

**Path D — Platform company wedge.** HUMMBL as the coordination and governance layer that sits between the existing platforms — not replacing Unite Us, findhelp, or Epic, but governing the handoffs between them. The friction map is the market thesis. This is the path that could become a company. It requires a productization decision that has not been made, and a buyer (the health systems, a payer, or the state). This is indefinite on timeline.

The meeting map's "pick one candidate" framing collapses all four paths into a single product decision. They are not the same decision. The next conversation with Aviva should be about which path she has appetite and authority for — not which of 240 tools she wants.

**RE8 applied:** The four paths are not independent — they bootstrap each other. Research affiliation builds credibility. Credibility enables grant partnership. Grant partnership produces a pilot. A pilot produces evidence. Evidence enables state procurement. State procurement enables platform company. Each path uses the prior path's output as its input. Path A (research affiliation) is the bootstrap entry point — lowest friction, uses existing assets (the friction map is a draft paper), creates the relationship. The other paths are not alternatives to Path A; they are downstream of it. Trying to enter at Path C (state procurement) without Path A and B is possible but higher friction and lower credibility. Sequence the paths as a bootstrap chain, not a menu. The next step is the lowest-friction one that produces an asset the next step can use: friction map → paper → research affiliation → grant partnership → pilot. Each step is small; each step makes the next possible.

---

## 6. What I think we got right

The friction map. The field-report aesthetic. The provenance discipline. The "what this is / is not" framing. The decision to ground every number in a source. The honesty of the GREENFIELD_INTAKE_ONLY flag. The architecture doc's design principle that "the wicked problem is permanent" and the instruments do not solve it but make it legible, measurable, and coordinable. That is the right posture for a convener relationship.

The studio as a monorepo with a shared design system, integration library, and domain data model is good engineering. The 20 integration modules across 15 domains are real infrastructure. The 7 live-wired instruments prove the integration layer works.

The intake was with the right person. Aviva is the strategy contact, not a procurement contact. Meeting at her home, morning, prepared by Reuben personally — this is a relationship-first intake, which is correct for a convener.

---

## 7. What I think we got wrong

**P15 (Assumption Surfacing) applied:** The 240-candidate map. Not because 240 is too many — because 240 was generated without a theory of what HUMMBL is, what ARCHI can procure, and where the intersection is. The map is breadth without a thesis. It produced 13 supporting instruments that are mostly dashboards, which is the thing any vendor can build, instead of the 7 instruments that exercise HUMMBL's actual differentiated capability. The map's own conversation flow says "pick one" — but the picking was deferred and the breadth became the artifact. The assumptions that produced this are now surfaced in §1.

**P2 (Stakeholder Mapping) applied:** The framing of ARCHI as a buyer. The entire map is structured as if ARCHI is choosing a product from a catalog. ARCHI is a convener. The artifacts you bring to a convener are research, grant proposals, and coordination infrastructure — not a product menu. The stakeholder map in §2 shows why: ARCHI is a coalition, not a buyer, and the authority types across the coalition are grant, research, and convening — not procurement.

The absence of a path analysis. The map has lanes (immediate gift, public demo, institutional, long-term platform) but no paths (research, grant, state procurement, platform company). Lanes are about what to build. Paths are about how the relationship becomes real. The map has lanes but no paths. RE8 (§5) shows the paths are a bootstrap chain, not a menu — which makes the absence of path analysis even more consequential: without the chain, the lanes had no sequence.

---

## 8. What I do not know yet

These are the questions I would want to answer before any next conversation with Aviva. They are not research questions for me to answer alone — several require your judgment and your knowledge of Reuben's actual position and intentions.

1. **Aviva's grant-writing authority.** Can she add a technology partner to an existing grant, or does that require a new grant cycle? What is the HHS OMH award CPIMP241396's timeline and scope for modifications? Is there a next grant cycle being designed now? *(Blocks Path B)*

2. **The five partner health systems' actual pain.** Do Grady, Piedmont, Emory, and Mercy Care experience the platform fragmentation as a problem they would pay to solve? Or do they experience it as "ARCHI's problem" that they tolerate because ARCHI coordinates for free? *(Blocks Path D; P2 pain-ownership column)*

3. **Georgia State faculty alignment.** Is there a GHPC or AYSPS faculty member who would co-author on governed coordination for SDOH? Who at Georgia State works on AI governance, health informatics, or collective-impact evaluation? *(Blocks Path A; RE8 bootstrap entry point)*

4. **The Techbridge relationship.** Techbridge built the housing portal. Are they a partner, a competitor, or a precedent? Could HUMMBL be the governance layer on top of a Techbridge-built coordination platform? Or does Techbridge already aspire to be the platform? *(Affects CO17 framing — is there already a choreographer?)*

5. **Reuben's Georgia State enrollment status.** The research roadmap mentions "preparing for law school, Georgia State University." Is there an active student affiliation that creates a research affiliation pathway? Is law school the intended vehicle, or is that separate from the ARCHI opportunity? *(Affects Path A feasibility)*

6. **Whether the 7-candidate intersection is a product or a research program.** The 7 candidates describe a governed coordination layer. Is that a thing HUMMBL sells, a thing HUMMBL open-sources, a thing HUMMBL publishes papers about, or a thing HUMMBL builds as a pilot and hands to ARCHI? This is a productization decision, not a research question. *(Blocks all paths; determines what the 7 actually are)*

---

## 9. Base120 alignment report

```
Base120 Alignment | HUMMBL × ARCHI opportunity-space reframing
═══════════════════════════════════════════════════════════════

Problem: We built 240 candidate tools for a health collaborative (ARCHI),
but most are dashboards any vendor could build. The real opportunity is a
small structural intersection between HUMMBL's governed-coordination
capability and ARCHI's cross-organizational referral fragmentation problem.
We framed a convener as a buyer and generated breadth without a thesis.

Models Applied:

  1. P15: Assumption Surfacing (Priority 2)
     Why: The 240-candidate map was built on unexamined assumptions —
     that ARCHI is a buyer, that breadth demonstrates capability, that
     Aviva's role is procurement. The perspective's core move is making
     these beliefs explicit so they can be tested.
     Reveals: The map is not wrong on its facts; it is wrong on its
     framing. The hidden assumption "ARCHI picks a tool from a catalog"
     generated 233 artifacts that don't exercise HUMMBL's differentiation.
     Surfacing it converts the map from a product menu into a research
     artifact — the draft of a paper on governed coordination for SDOH.
     Action: Document the assumption stack explicitly (buyer vs convener,
     breadth vs thesis, tool vs infrastructure) and mark which assumptions
     the next Aviva conversation is designed to test.

  2. P2: Stakeholder Mapping (Priority 1)
     Why: The perspective identified Aviva as the strategy contact but
     flagged that Jeff Smythe is executive director, Dr. Karen Minyard
     is GHPC leadership, and the five partner health systems (Grady,
     Piedmont, Emory, Mercy Care, ARCHI Housing) each have their own
     platforms and pain. The authority structure was under-mapped.
     Reveals: ARCHI is not one stakeholder — it is a coalition of
     stakeholders with different authorities, different platforms, and
     different incentives. Aviva has grant-design authority, not
     procurement authority. The partner health systems may or may not
     experience the fragmentation as their problem. Techbridge is an
     unexamined stakeholder (built the housing portal — partner,
     competitor, or precedent?).
     Action: Build a stakeholder map with authority type (procurement,
     grant, research, convening) and pain ownership (does this party
     experience the fragmentation as their problem?) for each actor
     before the next conversation.

  3. DE7: Pareto Decomposition / 80/20 (Priority 2)
     Why: 240 candidates were generated; 7 sit at the structural
     intersection. This is a textbook 80/20 — 3% of the candidates
     carry the strategic weight, 97% are competence demonstrations.
     Reveals: The 233 are not waste — they prove the integration layer
     works and the design system is coherent. But they are not the
     thesis. The 7 (friction map, closed-loop tracker, traceability
     ledger, data asset inventory, consent modeler, standards crosswalk,
     AI governance sandbox) describe a governed coordination layer.
     That is the 80/20.
     Action: Stop generating breadth. The next instrument built should
     be one of the 7, not candidate #241. If a new candidate is
     proposed, it must justify why it is not dashboard #14.

  4. IN1: Subtractive Thinking (Priority 1)
     Why: The instinct is to add — more candidates, more instruments,
     more lanes. The perspective's finding is that the thesis was
     buried by volume. The improvement is removal, not addition.
     Reveals: The studio gets stronger if 233 of 240 are explicitly
     reclassified as "competence demonstrations, not strategy" and the
     7 are elevated to "the actual opportunity." The friction map
     becomes more powerful when it is not surrounded by 13 dashboards
     that dilute its diagnostic force. Subtract to clarify.
     Action: Visually and rhetorically separate the 7 from the 233 in
     the studio. The 233 become a competence appendix. The 7 become
     the thesis. This is a presentation change, not a code change —
     but it changes what the studio says.

  5. CO17: Orchestration vs Choreography (Priority 2)
     Why: This is the architectural question the friction map is
     implicitly asking. ARCHI's current model is orchestration —
     ARCHI as the central convener coordinating partners. The
     friction map's diagnosis ("five platforms, no shared network")
     implies the real need is choreography — distributed peer-to-peer
     coordination where no single party is the hub.
     Reveals: HUMMBL's coordination bus is choreography infrastructure
     (append-only, multi-party, no central authority). Unite Us,
     findhelp, and Epic are each orchestration platforms (centralized
     within their network). The gap is not another orchestrator — it
     is a choreography layer between the orchestrators. This is the
     structural reason HUMMBL is positioned for this and the platform
     vendors are not.
     Action: Frame the pitch (whenever it happens) as choreography,
     not orchestration. HUMMBL does not replace Unite Us — it governs
     the handoff between Unite Us and findhelp. That is a different
     category of product and a different buyer conversation.

  6. SY1: Leverage Points (Priority 1)
     Why: The perspective identifies the structural intersection as
     the leverage point — a small intervention (governed coordination
     layer) that produces disproportionate effect (makes the closed
     loop measurable and auditable across five platforms).
     Reveals: The leverage point is not "build more tools" — it is
     "make the handoff between existing platforms governed and
     visible." The friction map already identified this (the handoff
     is where the referral breaks). The 240-candidate map did not
     act on it because it was generating breadth, not targeting
     leverage.
     Action: The next conversation with Aviva should test whether she
     experiences the handoff as the leverage point. If she does, the
     7-candidate intersection is the right frame. If she experiences
     leverage elsewhere (e.g., CHW workload, screening rates), the
     intersection frame needs adjustment.

  7. SY20: Systems-of-Systems Coordination (Priority 2)
     Why: ARCHI's problem is literally systems-of-systems — five
     independent health systems, each with its own platform, each
     with emergent behavior, none sharing a network. This is not
     "build a system." It is "coordinate between existing systems."
     Reveals: The EHRA's 2024 report says the non-technical barriers
     (governance, financial incentives, local approaches) are the
     real problem, not the standards. HUMMBL is a governance layer
     for systems-of-systems. The standards (FHIR SDOH, 360X, USCDI)
     are necessary but not sufficient — they define the protocol,
     not the coordination. This is the gap HUMMBL fills.
     Action: Map HUMMBL's architecture explicitly to the
     systems-of-systems coordination problem. The coordination bus
     = inter-system message passing. The audit trail = inter-system
     provenance. The delegation tokens = inter-system authority.
     The consent modeler = inter-system trust. This mapping is the
     technical core of any grant proposal or research paper.

  8. RE8: Bootstrapping (Priority 2)
     Why: The four paths (research, grant, state, platform) are not
     independent — they bootstrap each other. Research affiliation
     builds credibility. Credibility enables grant partnership. Grant
     partnership produces a pilot. A pilot produces evidence. Evidence
     enables state procurement. State procurement enables platform
     company. Each path uses the prior path's output as its input.
     Reveals: Path A (research affiliation) is the bootstrap entry
     point — lowest friction, uses existing assets (the friction map
     is a draft paper), creates the relationship. The other paths are
     not alternatives to Path A; they are downstream of it. Trying to
     enter at Path C (state procurement) without Path A and B is
     possible but higher friction and lower credibility.
     Action: Sequence the paths as a bootstrap chain, not a menu.
     The next step is the lowest-friction one that produces an asset
     the next step can use. The friction map → paper → research
     affiliation → grant partnership → pilot is the bootstrap
     sequence. Each step is small; each step makes the next possible.

Transformation Pattern:
  P (Perspective) and SY (Systems) dominate, with DE (Decomposition)
  and IN (Inversion) supporting. CO (Composition) appears once
  (CO17) as the architectural discriminator. RE (Recursion) appears
  once (RE8) as the sequencing logic.

  This pattern is itself diagnostic: the work needed reframing (P)
  and systems-level thinking (SY) more than it needed building (CO)
  or iteration (RE). The perspective is a re-orientation, not an
  implementation plan. That matches the user's instruction — "map
  the opportunity space," not "build the next thing."

Primary Recommendation:
  Apply IN1 (Subtractive Thinking) first — reclassify the 233
  dashboards as competence demonstrations and elevate the 7
  intersection candidates as the thesis. This is a presentation
  and rhetorical change, not a code change, and it makes the
  studio say what it actually means. Then apply RE8 (Bootstrapping)
  — sequence the four paths as a chain starting with research
  affiliation, which uses the friction map (already built) as the
  draft of the first paper. The next conversation with Aviva tests
  P15's surfaced assumptions (is she a convener or a buyer?) and
  SY1's leverage point (does she experience the handoff as the
  leverage point?). Do not build candidate #241.
```

**Model definitions verified against HUMMBL Base120 MCP server (hummbl-base120).** All eight definitions pulled via `base120_get` on 2026-08-21. No approximations.

---

## 10. The one-sentence version

The friction map correctly diagnoses a governed coordination problem that HUMMBL's architecture is designed to solve, but the 240-candidate map buried that thesis under breadth, framed ARCHI as a buyer when it is a convener, and produced 13 dashboards instead of the 7 instruments at the actual structural intersection — and the next conversation with Aviva should be about which path (research, grant, state, platform) she has appetite and authority for, not which of 240 tools she wants.

---

## 11. What this document is not

- It is not a decision to build anything.
- It is not a decision to stop building anything.
- It is not a pitch to Aviva.
- It is not a critique of the work that was done — the work was done in good faith under a framing that I now think was wrong, and the framing was probably influenced by prompting that pushed toward building.
- It is not a claim that the 7-candidate intersection is correct. It is a claim that it is the most defensible hypothesis and the one most worth pressure-testing.
- It is not a strategy. It is a perspective. The strategy comes after you tell me where I am wrong.

---

## Changelog

- **v0.1.0** (2026-08-21): Integrated Base120 mental model alignment (8 models, MCP-verified). Added §0 Base120 grounding, model anchors per section, stakeholder map table (P2), systems-of-systems mapping table (SY20), bootstrap chain analysis (RE8), and full alignment report (§9). Restructured impressions into numbered sections. No content removed from v0.0.1 — sharpened and structurally anchored.
- **v0.0.1** (2026-08-21): Initial perspective, five impressions, pre-Base120.
