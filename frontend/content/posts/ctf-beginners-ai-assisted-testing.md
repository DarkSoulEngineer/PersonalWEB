---
title: CTFs for beginners, and how to use AI without fooling yourself
description: How capture-the-flag competitions work, how to start and improve, and where AI assistants help or mislead in CTFs and authorized penetration tests.
author: Milchiș Cătălin-Marian
date: 2026-12-24
category: Web / API
tags: Beginner, CTF, AI, Pentesting
cover: /images/articles/defcon-ctf-team.webp
coverAlt: A team of players at laptops on red-covered tables during the capture-the-flag contest at DEF CON 17
coverPosition: 50% 45%
coverCredit: Nate Grigg
coverSource: https://www.flickr.com/photos/49998984@N00/3792232737
coverLicense: CC BY 2.0
coverLicenseUrl: https://creativecommons.org/licenses/by/2.0/
---
A capture-the-flag competition, or CTF, is a security contest where every solved problem yields a secret string called a flag. Submit the flag, get the points.

CTFs are one of the most efficient ways to practise offensive security legally. The targets are built to be attacked, the scope is written down, and the feedback is immediate. This article covers how they work, how to get started, and how to use AI assistants without letting them think for you.

## The three formats

CTFtime, the main calendar and ranking site for CTFs, describes three common formats:

| Format | How it works |
| :--- | :--- |
| Jeopardy | A board of independent challenges grouped by category. Harder challenges are worth more points. |
| Attack-defence | Every team runs the same vulnerable services. You patch your own and exploit everyone else's. |
| Mixed | Combinations of the two, such as a wargame with timed task-based rounds. |

Most beginner events are Jeopardy. A flag usually has a fixed format announced by the organisers, such as `flag{...}`, so you know when you have found it.

## The categories

Jeopardy boards are usually split into categories like these:

- **Web**: injection, broken access control, authentication flaws, server-side request forgery.
- **Crypto**: weak or misused cryptography, from classical ciphers to bad RSA parameters.
- **Reverse engineering (rev)**: work out what a compiled program checks and produce the input it accepts.
- **Pwn**: exploit memory corruption in a binary to take control of it.
- **Forensics**: recover data from disk images, memory dumps or packet captures.
- **OSINT and steganography**: find information in public sources, or data hidden inside files.

Newer events also include AI challenges. CTFESCU 2025, the fourth edition of CTF Eminescu, which I took part in, covered cryptography, web exploitation, reverse engineering, OSINT, steganography and artificial intelligence.

## How to start

1. **Pick one category.** Web is a good first choice if you already know HTTP, rev if you like reading code. Spreading across everything in the first month produces very little.
2. **Learn on a training platform before the clock starts.** PortSwigger's [Web Security Academy](https://portswigger.net/web-security) is free and has labs for each vulnerability class. For rev, see my [Ghidra crackme article](/posts/reverse-engineering-ghidra-first-crackme).
3. **Enter a live event.** The [CTFtime](https://ctftime.org/) calendar lists upcoming competitions with their format and weight. Beginner-friendly and student events are the best first targets.
4. **Read the rules first.** Each event defines what is in scope and what is forbidden. Attacking the scoreboard or other teams' infrastructure in a Jeopardy event is out of scope everywhere.
5. **Read write-ups afterwards.** For every challenge you did not solve, find a write-up and work through it yourself. This is where most of the learning happens.

Keep notes during the event: commands you ran, what each one showed, and dead ends. Notes keep you from repeating work at 3 a.m., and they become the draft of your own write-up.

## Where AI assistants help

Language models are now part of many players' toolkits. Used well, they remove friction from tasks you already understand:

- Explaining an unfamiliar function, file format or protocol field.
- Turning a decompiled function into readable pseudocode with suggested variable names.
- Writing the boilerplate of a solve script: socket handling, parsing, brute-force loops.
- Recognising an encoding or a known constant, such as a hash function's initial values.
- Summarising long tool output so you can decide what to look at first.

Research backs up both the strength and the limit. The PentestGPT study evaluated LLMs on real penetration testing targets and found them good at sub-tasks such as using tools, interpreting output and proposing next steps, while struggling to keep an integrated understanding of the overall scenario. That matches what you see in practice: the model is a capable assistant for one step and an unreliable planner for the whole chain.

## Where they mislead

- **Confident wrong answers.** A model can invent a function that does not exist, a CVE that does not apply, or a flag that looks right. Nothing it says counts until you have run it and seen the result.
- **Lost context.** Long challenges outgrow what the model keeps track of. It will propose steps you already ruled out.
- **Skipped understanding.** If the assistant solves a challenge and you cannot explain why the solution works, you have the points but not the skill. In a job interview, or a real engagement, only the skill counts.

A useful habit: ask for an explanation of the mechanism first, attempt the step yourself, and use the model to check your reasoning rather than to replace it.

## AI in authorized penetration tests

A CTF gives you a target and a rulebook. A real engagement gives you a scope document, a client, and their data. The AI rules change accordingly.

**Confidentiality.** Client data, credentials and findings usually fall under contractual confidentiality. Do not paste them into a third-party AI service unless the engagement terms and your employer's policy allow it.

**Scope stays human.** An AI tool does not know your rules of engagement. You remain responsible for every request sent to a target, including the ones a tool suggested.

**Agents with real access.** Some tools let a model run commands or send requests on its own. OWASP calls the risk *excessive agency*: damaging actions taken in response to unexpected, ambiguous or manipulated model output. Its mitigations translate directly to testing tools: give the agent only the functions it needs, the minimum permissions, and require human approval for high-impact actions.

**The target can talk back.** When an agent reads a web page, an API response or a file from the system under test, that content goes into the model. OWASP's *indirect prompt injection* describes exactly this: external content that alters the model's behaviour. A hostile target can carry instructions aimed at your tooling, so treat everything the agent reads from it as untrusted input.

## When the AI is the target

AI challenges in CTFs are often about breaking an LLM application: extracting a hidden system prompt, bypassing a filter, or making a tool-using assistant perform an action it should refuse. The [OWASP Top 10 for LLM Applications](https://genai.owasp.org/llm-top-10/) is the best map of this area. Its entries on prompt injection and excessive agency describe the same mechanisms as the section above, seen from the attacker's side.

## Sources

1. [CTFtime: What is Capture The Flag?](https://ctftime.org/ctf-wtf/), for the Jeopardy, attack-defence and mixed formats.
2. [CTFESCU](https://ctfescu.unitbv.ro/), CTF Eminescu, Transilvania University of Brașov.
3. [PortSwigger Web Security Academy](https://portswigger.net/web-security), free web security labs.
4. [PentestGPT: An LLM-empowered Automatic Penetration Testing Tool](https://arxiv.org/abs/2308.06782), Deng et al., for the evaluation of LLMs on penetration testing tasks.
5. [OWASP LLM01:2025 Prompt Injection](https://genai.owasp.org/llmrisk/llm01-prompt-injection/), for direct and indirect prompt injection.
6. [OWASP LLM06:2025 Excessive Agency](https://genai.owasp.org/llmrisk/llm062025-excessive-agency/), for agent permissions and human approval.
