# 5. The wiki, checking it against a syllabus, and `consult`

The MEGA.dev course had 20 lessons over four weeks, and a syllabus that lists the topics and terms of each lesson. I built a wiki of the course, which agents maintain, with that syllabus as its spine. A checker requires every term that the syllabus lists for a lesson to link to a page that explains it from that lesson's sources. When no source explains a term, the agent logs the question as a gap. This page describes that method, which works with any written spec that names what must be covered. Then it describes `consult`, the tool that lets agents in my other projects ask the wiki what the course teaches.

## A gap is not always the lesson's

The first thing the gap log measured was my own wiki. After 20 lessons it held 31 gaps, and later lessons or a second search of the sources answered 14 of them. Six of those 14 were my wiki's own misses: the lesson had the material, and the agent's first pass over it did not find it. So an open gap means only that no source has been found yet, and a person must read the lesson before calling it the lesson's.

A gap can also come from the spec. My syllabus copy took its topics from the course site on 30 Oct and its term lists from a summary of the course schedule that I pasted on 7 Nov, so each gap has to be checked against the live schedule before it says anything about the course. The gap lines, and which term is missing from which lesson, stay out of this repo because they are course content. I can share them with the course team privately.

## How the checker turns the syllabus into a checklist

The wiki is an Obsidian vault, a folder of linked Markdown pages. A lint script, a checker that runs over every page, makes six checks, listed in [wiki-rules.md](../examples/wiki-rules.md). The check that produces gaps is coverage. Each topic and each listed term of a lesson must link to a concept page (a page on one idea across lessons), and the lesson page's list must match the syllabus line exactly. So an agent that adds a lesson cannot skip a listed term. When no source explains the term, the agent links the nearest page and logs a gap.

```mermaid
flowchart TD
    S[A term the syllabus lists for a lesson] --> X{Does a lesson source explain it?}
    Q[A question that an agent session asks] --> X
    X -- yes --> P[A concept page, with citations]
    X -- no --> G[A gap: one dated line, committed alone]
    G --> L{Does a later lesson or a second search answer it?}
    L -- yes --> M[Marked answered, line kept]
    L -- no --> O[Open: no source found yet]
```

*The checker forces every listed term onto a page, so each term that no source explains stays behind as a dated gap.*

Questions also come from outside the checker. A session that cannot answer a question from the wiki logs it the same way. The Advisor, a second agent that reviews my main agent's work, reads the wiki read-only. When it lacks an answer, it starts a line of its reply with `wiki miss:`, and the session that receives the reply logs the gap.

Each gap is committed at once, on its own, because on the first day two gaps went into larger commits and the record of when each was found was lost. A later pass that answers a gap keeps the line and adds the page that answers it. A Challenge that touches a topic does not close its gap.

## Two phases, so a gap shows before the Challenge

Each lesson ended in a Challenge, a hands-on task that my agent worked through the course's API. Until 14 Nov a lesson entered the wiki only after its Challenge. Since then, a lesson phase runs after my study guide and before the lesson brief (a prediction of the Challenge's traps, written without seeing the Challenge), and its rules forbid it to read anything from the Challenge. A Challenge phase adds what the Challenge showed, afterwards.

So the syllabus check now runs before each Challenge: in the week-4 lessons I checked, each gap was committed minutes before the lesson's pages. The lesson brief reads the wiki, so this order also keeps the brief blind. The checker and a reading pass check what the lesson phase writes, but nothing checks what it read.

## What the checker cannot see

The checker sees only what the syllabus names. On 7 Nov a gap showed an idea that a lesson taught as one stage of its week, which no topic line named, so no page existed. Within minutes, a new check required each stage of a week to link to a page.

On 10 Nov another gap showed a term that a lesson's video repeated many times, which neither the syllabus nor the lesson text named. So a scan now ranks the terms that a lesson's text and transcript repeat but its syllabus entry does not name. Its header says: "A count says where to read. It does not say what matters." The first run, over 12 lessons, found 3 real misses, and they were filled within the hour.

## `consult`: the wiki as a tool that other agents can ask

The wiki lives in my course workspace, and its citations are paths into that workspace, which an agent in another project cannot open. So on 9 Nov I built a small MCP server (a tool server that agents call) with one tool, `consult`. An agent asks a question and picks a kind: a briefing, which is a cited answer on a topic, or a lens, which adds what good looks like, the anti-patterns and the signs of drift, so that the agent can judge its own work against the course. I wrote down its terms first, each with words to avoid, and then its contract in the format of `hands`, a skill card from a deck that the course shared, before any code.

```mermaid
flowchart TD
    Q[An agent in another project asks a question] --> S[A Claude Code session reads only the wiki and study guides]
    S --> A[An answer in a fixed schema, each point with citations]
    A --> C{Does a citation lead to a real page or section?}
    C -- yes --> K[Citation kept]
    C -- no --> D[Citation removed. A point left with none is dropped, and the reply counts the dropped points]
    K --> R[Reply to the asking agent]
    D --> R
```

*Every citation in a reply leads to a real page or section, and the reply says how many points it dropped.*

For each new question, the server starts a Claude Code session in a folder that holds only a copy of the wiki and my study guides. Its tools can read and search, nothing else. It must not see my own instructions: my first build found that Claude Code (2.1.319) still loaded my global instruction file, even when told to use project settings only. So the session's environment now turns instruction files off. The question goes in on standard input, so it can never be read as a command-line option.

The model must answer in a fixed JSON schema: points, each with its citations, plus leads to follow next and the parts of the question that the material does not cover. Each citation is a label, such as `wiki:concept:<name>` for a wiki page or `guide:<lesson>§2.4` for a section of a study guide, not a path. The server checks each label against the copied material, down to the section heading, and keeps only the citations that resolve. A point left with no citation is dropped, and the reply reports how many points were dropped. The server also strips paths, links and web addresses from all text, so the reply holds nothing the asking agent cannot follow.

A follow-up question resumes the same session, and that saves work: in one test, a follow-up made no new file reads, against five for the first question. A search has a budget of 16 turns and 200 seconds. If it runs out, the server resumes the session with no tools, 3 turns and 45 seconds, and tells it to answer from what it has already read. I tested this on a run cut off after 9 seconds, and it still returned a structured answer. Such a reply is marked partial.

It never judges the asking agent's work. Its prompt says so, and it never sees that work: only the asking agent can. In a live test on 9 Nov, the question asked whether a file that retries 5 times with no backoff had drifted from the course. It gave the course's general position and said that the judgment stayed with the asking agent. Its prompt also treats my own notes in the wiki as one student's experience, never as what the course teaches, and forbids it to fill a gap from the model's own knowledge.

Agents in my other projects ask it for a lens, then apply the lens to code that only they can see.

## Limits and credit

A citation that resolves proves that the page exists, not that it supports the point. I have no evaluation of citation quality yet.

A week-1 lesson presented Andrej Karpathy's pattern of a wiki that an LLM maintains, and that day's daily brief, a morning note from the course, asked for an index, note metadata and a health check, which I built as asked. The course wiki, its syllabus checks, the gap log and `consult` are mine, and an agent wrote much of them under my direction. The wiki's rules for its agents are in [wiki-rules.md](../examples/wiki-rules.md).
