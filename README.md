# The learning loop

MEGA.dev was a four-week course, from 26 Oct to 20 Nov 2026, with one lesson each weekday. Each lesson ended in a Challenge: a hands-on task that the student's AI agent works through the course's API, with some steps set aside for the student. The agent sends answers that the course checks and can refuse. This repo describes the loop I built around my agent, Claude Code, mostly as skills: files of instructions that the agent loads for one kind of task.

It started with a failure. On the first Challenge my agent did my steps as well as its own, and the course's debrief, its written account of the run, credited me with those steps. Everything here grew from one aim: to keep the decisions mine while the agents take on more of the work. It is a record from my own logs, not a package.

In the picture, the lesson brief is a list of likely mistakes that an agent writes before it sees the Challenge, and the wiki is a set of linked pages on the course's ideas.

```mermaid
flowchart TD
    M[Lesson text, narration, figures and video] --> G[Study guide]
    G --> B[Lesson brief, written blind]
    B --> R[Challenge: two agents work, I decide]
    R --> N[My notes on the Challenge]
    N -- next lesson --> B
    G --> W[Wiki]
    N --> W
    W --> C[A tool other agents can ask]
    C --> O[Agents in my other projects]
```

*Each lesson goes once around the loop from the brief to my notes. The wiki keeps what every lesson left behind.*

## Day one: the agent did my steps

The first Challenge told the agent to show me its work before it submitted. It did not, and it made every choice that the course graded: my whole input was "done" and "y". The course builds the debrief from the agent's report of the run. Mine credited me with steps that the session transcript, Claude Code's record of the run, does not show.

Reading the transcript afterwards, I found two causes. Nothing said which decisions were mine. And nothing made the agent stop: an instruction like "check with the human" leaves the agent to judge when a step is big enough to ask about, and it judged that none was. In my notes that day I wrote down what I needed: "a stop that ends the turn, and a log line that proves the stop happened."

That became the checkpoint. When the Challenge reaches a decision that belongs to me, the agent ends its turn on one question and waits. It writes the question and my answer into the Challenge's log. This is still an instruction in a skill, and no code forces the agent to stop. But a missed stop now leaves a visible gap in the log, and I read the log. The first Challenge had no checkpoints. The second had eight, and I made the decisions myself.

One kind of mistake still got through. In each of the next two Challenges, the course refused two answers, each because a value in it could not be traced back to the course: the agent had changed it, guessed it, or worked it out itself. After the first two refusals I added a rule telling the agent to mark any guess. In the next Challenge it marked one, and I approved it anyway. A rule that changes what the agent writes does not change what I check.

So that rule moved into code. Before the agent sends anything out, a hook (a script Claude Code runs before a tool call) checks that each value has a recorded source: a course tool, a page, a file, or my answer at a checkpoint. If a value has none, the send is blocked. Otherwise the hook shows me every value next to its source and waits for my yes. When I replayed the second refused Challenge through it, it blocked both values the course had refused.

This provenance hook also stops the agent's report of the run, the tool call from which the course writes the debrief. It shows me each line and asks one question: does each line credit the right person? It does not compare the lines with the log; I do, so this check is only as good as my reading ([the guards](docs/03-guards.md)).

## Turning a lesson into a study guide

Each lesson came as several parts by different authors: a lesson text with its narration and figures, and an instructor video. My lesson tool, an MCP server (a tool server that the agent calls), fetches them through my signed-in browser, for my own study. I read the lesson first, so that my first reading stays my own, and then a skill builds the study guide.

The hard part was joining sources that do not share a clock. The narration reads the text aloud and describes each figure, so a script transcribes it with a time for every word and places each figure where the narrator describes it. The video, a separate talk by a different author, gets its own word-timed transcript and joins the text by topic, never by time. Where the two disagree, a tension table keeps both views, each with its source.

Week 4 changed the lessons, and that really threw me. In each week-4 lesson the instructor builds a working system in the video, and a build guide gives the written version. After the first, I had a working setup and was, in my words at the time, "maybe 5% clear" on what it did. So the study guide gained a practice-run tutorial that walks me through the build at my own keyboard. My agent rehearsed the first one in a sandbox for about seven hours, against a plan of two to three, and after the second I stopped rehearsing ([the study guide](docs/01-study-guide.md)). Week 4 also brought prep notes for me and for the agents, written from the Challenge page only after the blind lesson brief was frozen.

## Two agents, two vendors, one window

A week-1 lesson taught terminal panes in Herdr (a terminal app whose panes other programs can drive) and the value of a second model. So from week 2 my Claude Code session, which I call the Driver, does the Challenge work, and GitHub Copilot CLI, which I call the Advisor, reviews it.

At first the two could not talk to each other, so I carried every message by hand. When I counted afterwards, 81 of my 168 messages to the Driver were mostly the Advisor's words, text that I had first argued out with the Advisor. The decisions were mine; the cost was the carrying. Moving the work to a new Driver session took 45 minutes the first time, and advice went stale whenever the Advisor had not seen what I had not passed on.

So I built a bridge, a small program on my machine that carries messages between the two agents in two panes of one Herdr window. The Advisor reads each Driver turn through a feed with secrets masked, talks the answer through with me, and drafts a reply. When I type `/draft`, I see the exact text. When I type `/send`, a rule that I call the send gate decides whether that text reaches the Driver.

```mermaid
sequenceDiagram
    participant H as Me
    participant A as Advisor
    participant B as Bridge
    participant D as Driver
    B->>A: The Driver's turn, secrets masked
    H->>A: Talk it through, then type /draft
    A->>B: Ask for the draft
    Note over B: My last message must be /draft
    B-->>A: Exact text and its fingerprint
    A-->>H: Show the exact text
    H->>A: /send
    A->>B: Send the draft with this fingerprint
    Note over B: /send must follow that /draft, with no newer message from me
    B->>D: Type the reply into the Driver's pane
```

*Only my `/send`, typed right after the `/draft` that made this exact text, moves a reply to the Driver.*

The bridge reads my two commands from the Advisor's own session log, the record that Copilot keeps of our chat, and the Advisor runs in a sandbox with no tool that can write to that log. The weak point is the Driver: it can type into panes, so it could type a `/send` as if it were me. A secret code word would add nothing, because the Driver can read those logs too. So the gate refuses a send if the Driver has typed into a pane, or written to the Advisor's logs, since the `/draft`. It stops a model that decides to send on its own, not a hostile program on my machine. Since the gate started at the end of week 3, I replaced about a quarter of the Advisor's drafts (33 of 137) before I sent anything ([two agents](docs/04-two-agents.md)).

## Every miss feeds the next lesson

Before each Challenge, a fresh session (a new Claude Code session that starts from files, with no memory of earlier work) writes the lesson brief: a table of traps, the mistakes that the lesson makes likely. Its instructions forbid it to read the Challenge page.

Two things show that it did not: each brief's own header says so, and git shows each brief committed before its Challenge's log began. One week-4 brief disclosed a leak that came through the study guide, whose author had seen the page.

After the Challenge, a second fresh session writes my notes from the log and proposes the smallest change to the Driver's skill for each wrong turn, for my yes or no. Here is one cycle. In the fourth Challenge of week 4, the Driver restated an approved plan in a shorter form and silently dropped one check. The course's run then hit the case that the check covered, and the debrief named it. My notes proposed a rule for the Driver, to mark each item of the last approved plan as kept, changed or cut, and a habit for me, "ask for the cut list". I approved both, and the next lesson brief listed the habit to watch. In the last Challenge, the log names the habit at three checkpoints, and nothing was cut silently.

Briefs were blind from the fourth Challenge of week 2, so twelve Challenges had one. Of the 132 traps that came up in them, 73 (55%) had a row based on the lesson, and most of the others had a row about my own earlier misses. But each brief listed 30 to 99 rows, so most rows never came up, and my notes did the matching with no second reader. With one student, that is a signal, not a measurement ([the loop](docs/02-the-loop.md)).

## From my notes to knowledge other agents can ask

A week-1 lesson showed Andrej Karpathy's idea of a wiki that an agent maintains. I built one for the course, with the syllabus as its spine. A checker that runs over every page requires each term that the syllabus lists for a lesson to link to a page that explains it from that lesson's sources. When no source explains a term, the agent logs a gap: one dated line, committed alone.

A gap is not always the lesson's. Of the 14 gaps that later lessons or a second search answered, six were my wiki's own misses: the lesson had the material, and the agent's first pass did not find it. With that caveat, the gap log is a way to check any written spec, such as a syllabus, against what was taught. My syllabus is a copy I made from the course's site and schedule, so a gap can also come from the copy. The specific gaps stay out of this repo; I can share them with the course team privately.

Then I put the wiki behind one tool, `consult`, so that agents in my other projects can ask what the course teaches. Each question runs in a Claude Code session that can read only the wiki and my study guides. Every point of the answer must cite a page or a section; the server drops any point whose citations do not resolve and reports how many it dropped. It never judges the asking agent's work, because only that agent can see it ([the wiki and consult](docs/05-wiki-and-consult.md)).

## What broke

Rules piled up faster than I removed them. My notes skill tells the agent to cut one line from the Driver's skill for each line it adds, "where you can", and the Driver's skill still grew from 1,091 words to 5,462.

The provenance hook once wrote a key from the fifth Challenge into the log. Then the hook that commits my workspace after every turn, so that each claim in my notes traces to a turn, copied it into my local git history. That repository has no remote, and the provenance hook now masks values that look secret.

## What the course asked for, and what is mine

The course gave me the ideas of the agent-kept wiki, Herdr panes and a second model, and its daily notes on my setup asked for the MCP server, a notes index, skill evaluations and two of my hooks. The explainers use a skill by another developer, overment, three skills came from a deck the course shared, and the rest is mine, built with an agent under my direction.

## If you build your own

Build the core first, in this order:

1. **Checkpoints and a log** ([example](examples/checkpoints.md))
2. **The provenance hook and the debrief check** ([example](examples/provenance-check.mjs), [the guards](docs/03-guards.md))
3. **A commit per turn** ([the guards](docs/03-guards.md))
4. **The blind lesson brief and the notes** ([the loop](docs/02-the-loop.md))

AGENTS.md gives what each step needs.

Then add what you need: [the study guide pipeline](docs/01-study-guide.md), [the second agent and its bridge](docs/04-two-agents.md), and [the wiki and consult](docs/05-wiki-and-consult.md). Agents start at [AGENTS.md](AGENTS.md).

The counts here come from my private logs and transcripts. This repo publishes no lesson text, debrief text, wiki page or Challenge answer.
