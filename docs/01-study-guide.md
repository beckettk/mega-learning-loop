# 1. The study guide: many sources, one guide

MEGA.dev was a four-week course with one lesson each weekday. Each lesson ended in a Challenge, a hands-on task that my AI agent, Claude Code, worked through the course's API. From week 2, before each Challenge, an agent built me a study guide: one file that ties together everything the lesson came with. This page describes how the guide is built, and how week 4 changed it.

## Each lesson came in parts that do not share a clock

A lesson had a lesson text with figures, a narration that reads the text aloud, and an instructor video. The text and its narration are one source with one timeline. The video is a separate talk by a different author, with its own timeline, and it often shows things the text does not: code on screen, a running tool, a real repository. In week 4 a third part came: a build guide, the written version of the build that the instructor does in the video.

The parts overlap, and sometimes they disagree. A guide that merged them into one story would hide the disagreements and lose track of which author said what. So the guide keeps every source visible, joins each pair of sources by what they share, and records where they disagree.

```mermaid
flowchart TD
    T[Lesson text] --> G[Study guide]
    N[Narration audio] --> W[Transcript with a time for each word]
    F[Figures] --> X[Each figure placed in the narration]
    W --> X
    X --> G
    V[Instructor video] --> S[Frames every 15 s and a word-timed transcript]
    S -- joined by topic, not by time --> G
```

*The text and its narration share a clock, so figures are placed by time. The video has its own clock, so it joins the guide by topic.*

## I read the lesson before any agent does

The study guide is built by a skill, a file of instructions that the agent loads for one kind of task. Before it starts, the skill asks: "Have you read the main lesson and saved any resources?" My first reading of a lesson should be my own, not an agent's summary. And the pages I save while I read are sources too, so a guide built before I read would miss them.

## My lesson tool fetches the raw material

My lesson tool is an MCP server (a tool server that the agent calls). It reports what is present and missing for a lesson. It fetches the lesson's text, narration, figures and video through my signed-in browser, for my own study, and it starts the transcription of the narration. The course asked for it: a week-2 daily brief, a morning note on where my setup fell short, asked me to build a small MCP server from the course's template for a service I use every day. Making mine fetch lessons was my choice.

The same brief asked for a next-step hint in each tool result. I found that the hint had to go in the result's JSON, because Claude Code (version 2.1.318, 4 Nov) gave the model the tool's JSON, not its text. The hint then worked too well: an agent that read "ready" started the study guide without asking me. So the tool no longer points at the guide, and the skill now says that a tool result is not my yes.

Transcription takes several minutes. Claude Code (in the same version) moves an MCP call that runs longer than 120 seconds to the background, where it does not survive the end of the session. So the tool starts the transcription as a separate process and returns at once, and the status tool reports its progress.

## Each figure is matched to the words that describe it

The narration reads the lesson aloud, and when it reaches a figure, the narrator describes it in speech. A local speech-to-text model transcribes the narration with a start and end time for every word. A matching script then places each figure in that transcript, with three anchors, strongest first:

1. The text's headings are read aloud, so finding them in the transcript limits where a figure's description can be.
2. The narrator introduces most figures with a cue such as "the diagram here". The script assigns the cues to the figures in order, and picks the assignment whose spoken descriptions best match the figures' alt text. A description ends where the narration goes back to reading the text, which the script detects from shared three-word runs.
3. A figure with no cue goes to the sentences that share the most distinctive words with its alt text.

Each match stays marked "unchecked" in the guide, because a script made it.

## The video joins the guide by topic, never by time

The course's own video transcript has only a few time marks. So the same speech-to-text model transcribes the video too, with a time for every word.

The agent reads the video through one frame every 15 seconds, each with its time stamped on it. It opens at full size each frame that shows code, and marks the code it copies with the frame's number. A frame's picture is from about 7.5 seconds after its stamp, because the frame tool takes each frame from the middle of its 15-second span. I measured this on one frame of an early lesson: the stamp said 3:45, and the picture matched 230 to 234 seconds. The guide uses the later time when it matches a frame to what is said.

When the video shows a real repository, the guide pins the commit that matches the frames, and checks it against two or more values visible on screen. It then reads each file the video shows, and gives each spoken claim about it a verdict: holds, partly, does not hold, written only, or cannot check. One instructor's repository is cloned with no files checked out, because its agent instructions are written for the instructor's agents, not mine. The guide reads its files with `git show` at the pinned commit.

## The tension table keeps both views

Where two sources disagree, the guide does not pick a winner in silence. It adds a row to its tension table: the point, what each source says with its citation, and the reading that the evidence supports. The tables grew over the course, from about four rows per guide in week 1 to between 17 and 26 in week 4, when the build guide added a third source to compare.

In one kind of row, a count in the instructor's repository contradicts how a slide describes it. In another, a build guide's own check of "done" fails against the instructor's finished build. Over the weeks, more rows came to be settled by evidence, such as a count or a run, and fewer by preference.

## Week 4: a build guide changed the loop

The week-4 lessons changed from the first three weeks with the build guide, and that really threw me. After the first one I had read both parts, watched the video and had a working setup, and I was, in my words at the time, "maybe 5% clear" on what the tools did.

The build guide follows the video, by the same author, in the same order. So the guide now pairs each section of the build guide with its stretch of the video by time, while the lesson text still joins both by topic.

The build guide came without the course's narration. In the build guide's audio that I listen to, a spoken marker, "Figure N.", stands where each figure sits. A second script finds those markers in the audio's transcript and places each figure.

Then I needed to do the build, not only read about it. So the study guide now ends in a practice-run tutorial: the video's builds in order, for my hands, with key frames and what should happen after each action, and why. My agent first rehearsed each step in a sandbox, a separate copy of the tools that works against stand-ins, never the live course. For the first build guide that took about seven hours, against a plan of two to three, and the Challenge used almost none of the tutorial's tools. After the second rehearsal I stopped. Later tutorials were written from the sources, and each line says where its prediction comes from, such as the code, the video or a known fact about my machine. And from my complaints about the first one, the agent now guides and never types for me.

Week 4 also added files written from the Challenge page. Once the lesson brief (my list of likely traps, written without seeing the Challenge) was committed, the agent read the Challenge page and wrote two files from it. From the second week-4 lesson on, both were ready before the Challenge. One is a prep text for me, to read or to hear as audio. The other is a short picks file for the Driver and the Advisor, the two agents that work the Challenge. It splits the task into parts, each with its lesson rules and at most four traps. The cap came after the first picks file named 36 of the brief's 70 traps across its parts, which narrowed the list very little. I also recorded where this fell short: for one Challenge, neither file named the two things that decided it.

A watch-along explainer, an interactive diagram that I keep open beside the video, ties each idea of the lesson text to the part of the build that shows it. I had made explainers since week 2, with an explainer skill published by another developer, overment. Its last section holds material from the Challenge, so it is built after the lesson brief too. It was ready before the Challenge only for the last two week-4 lessons; the first three were built afterwards. The order that keeps the brief blind is in [the loop](02-the-loop.md).

## What the guide does not do

The guide is an agent's synthesis. It marks each claim that no source states as an inference. A script confirms that each cited file exists, and the skill has the agent check each line range against its file. Nothing checks that the guide understood the lesson. That is still my reading, and it is why I read the lesson first.
