# AGENTS.md

This repo describes one student's learning loop around Claude Code: a study guide per lesson, a set of rules and hooks that keeps a human the one who decides while agents work, notes that feed each miss into the next lesson, and a wiki that other agents can ask. It is a blueprint, not a package. Use it to help your human build their own loop. The human docs are the source; this file points into them. Do not copy paths from the docs, because they name one student's machine. Ask your human before each step.

## Build order

Core, in this order:

1. **Checkpoints and a log.** Inputs: a skill for the agent, one log file per task. Read [examples/checkpoints.md](examples/checkpoints.md). Reason: a turn that ends on one logged question makes a missed decision visible in the log.
2. **Provenance hook and debrief check.** Inputs: Claude Code hooks, Node, one provenance file per task (each sent value with its source), and the step 1 log. Adapt [examples/provenance-check.mjs](examples/provenance-check.mjs); read [docs/03-guards.md](docs/03-guards.md). Reason: judgments that failed as written rules become a block or a question the human must answer.
3. **Commit per turn.** Inputs: git and a Stop hook. Read [docs/03-guards.md](docs/03-guards.md); there is no example file, so build it from that prose. Reason: every claim, the debrief included, traces to a turn.
4. **Lesson brief and notes.** Inputs: the lesson's text and video transcript, a study guide, a diary of the human's habits, and the notes on the last two tasks. Optional inputs: a wiki page for the lesson, and any note on where the setup falls short. Read [docs/02-the-loop.md](docs/02-the-loop.md); there is no example skill for the brief or the notes, so build both from that prose. Reason: each miss becomes a trap or a habit for the next run.

Optional, after the core works:

- **Study guide pipeline** ([docs/01-study-guide.md](docs/01-study-guide.md)). Inputs: the lesson's text, narration, figures and video, a local speech-to-text model with word times, and frames from the video. Reason: sources by different authors are joined by what they share (by time where two parts share a timeline, such as text and narration or build guide and video, by topic otherwise), and their disagreements stay visible. The human reads the lesson first.
- **Contract reminder** ([docs/03-guards.md](docs/03-guards.md)). Inputs: a contract file per task. Reason: long sessions drift from the task's words.
- **Advisor bridge** ([docs/04-two-agents.md](docs/04-two-agents.md)). Inputs: a second agent CLI, a sandbox, terminal panes. Reason: a second agent without hand-carried messages; the human still opens every send.
- **Wiki and gap log** ([docs/05-wiki-and-consult.md](docs/05-wiki-and-consult.md), [examples/wiki-rules.md](examples/wiki-rules.md)). Inputs: a written spec such as a syllabus. Reason: unanswered questions become dated gaps against the spec.
- **consult** ([docs/05-wiki-and-consult.md](docs/05-wiki-and-consult.md)). Inputs: the wiki and study guides, headless Claude Code, an MCP server. Reason: other agents can ask what the course teaches, and get only citations that resolve. Build it after the wiki.

## Terms

The README and the docs use each term in this one meaning.

- **Challenge**: a lesson's hands-on task, which the agent works through the course's API.
- **Fresh session**: a new agent session that starts from files, with no memory of earlier work.
- **Debrief**: the course's written account of a Challenge. The student's agent sends a report through a course tool, and the course builds the debrief from it.
- **Driver**: the agent session that does the task. **Advisor**: a second agent that reviews it.
- **Checkpoint**: a message that ends the agent's turn on one question; the question and answer are logged word for word. It is a rule in a skill: no code forces the stop.
- **Leg**: a stretch of the agent's work between two checkpoints.
- **Contract**: the course's own words for the task, at most 15 lines, each with its source.
- **Provenance hook**: a hook that blocks a send while a value has no entry or its source is a guess, and otherwise shows each value with its source and asks the human.
- **Debrief check**: the same hook, stopping the report and asking the human whether each line credits the right person. The human compares the lines with the log; the hook does not.
- **Lesson brief**: a table of likely traps, written without seeing the task, committed before it starts.
- **Study guide**: one file per lesson that ties together the lesson text, its figures, its narration and the instructor video, built by an agent after the human has read the lesson.
- **Lesson tool**: the MCP server that fetches a lesson's parts and starts the transcription of its narration.
- **Tension table**: the study guide's table of points where two sources disagree, each side with its citation.
- **Practice-run tutorial**: in week 4, a step-by-step walk-through of the instructor's build for the human's own hands.
- **Prep text** and **picks file**: two files written from the Challenge page after the lesson brief. The prep text is for the human, to read or hear. The picks file gives the Driver and the Advisor the task parts, each with its lesson rules and at most four traps.
- **Explainer**: an interactive diagram page of a system from the lesson, built with an explainer skill published by another developer, overment.
- **Notes**: the record after a task, written in a fresh session from the log and transcripts.
- **Habit**: a practice the human is learning; the diary marks it held, broke or not tested per task.
- **Bridge**: the program that carries messages between Driver and Advisor. **Send gate**: its rule that only the human's `/send`, right after `/draft`, moves a reply to the Driver.
- **Gap**: a dated line for a question the wiki cannot answer, committed alone.
- **consult**: the one tool of the course knowledge server. A **briefing** is a cited answer on a topic. A **lens** adds what good looks like, anti-patterns and signs of drift, for judging one's own work.

## Limits to tell your human

Every hook fails open: a crashed hook guards nothing. The send gate stops a model from sending on its own, not a hostile local process. The lesson brief's blindness rests on its own header and the commit order. The gap log finds the wiki's misses as well as the spec's: in this course, six of the 14 gaps answered later were the wiki's own. The numbers in the docs come from one student in one course.
