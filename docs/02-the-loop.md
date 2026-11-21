# 2. The loop: one lesson, from the brief to my notes

The MEGA.dev course had 20 lessons over four weeks, and each lesson ended in a Challenge: a hands-on task that my AI agent, Claude Code, worked through the course's API. This page follows one lesson through my loop. A fresh session (a new Claude Code session that starts from files, with no memory of earlier work) writes a lesson brief that predicts the traps, the mistakes that the lesson makes likely. The agent works the Challenge and stops for each decision that belongs to me. Then another fresh session writes my notes, which propose changes for the next lesson.

## Some steps must not see the Challenge

A prediction is worth something only if it was made before the task was seen. Other steps need the task's exact words. So the order keeps the two groups apart, and they meet at the first checkpoint: the first point where the agent ends its turn and asks me to approve its reading of the task.

In the picture below, my study guide is an agent's digest of the lesson's text, figures and video ([the study guide](01-study-guide.md)). The wiki is a set of pages on the course's ideas that agents build from my study guides and notes ([the wiki and consult](05-wiki-and-consult.md)). In week 4, more files came from the Challenge page: a prep text for me, a picks file for the agents and a watch-along explainer. Each holds Challenge material, so each comes after the brief ([the study guide](01-study-guide.md) gives the dates).

```mermaid
flowchart TD
    subgraph blind[Never opens the Challenge page]
      L[The lesson text and video] --> G[My study guide]
      G --> W[The wiki page for the lesson]
      G --> B[The lesson brief, committed before the Challenge]
      W --> B
    end
    C[The Challenge page] --> K[The course's words for the task, each with its source]
    B --> P[First checkpoint: keep the traps that match the course's words]
    K --> P
    C --> X[Prep text, picks and explainer, written after the brief]
```

*Everything that predicts traps is written and committed before anything reads the Challenge page. The first checkpoint is where the two meet.*

## The lesson brief, written blind

A fresh session writes the brief from the lesson's text and video transcript, my study guide, my learning diary (where I track the habits I practice) and my notes on the last two Challenges. In week 4 it also reads the build guide, a written version of the instructor's build. When they exist, it also reads the lesson's wiki page and the course's daily brief, a morning note on where my setup falls short. It must not read the Challenge page, the course's reply when the Challenge starts, or the Challenge's working folder. In week 4 it also skips the last step of the practice-run tutorial, a walk-through of the build for my own hands, because that step is written from the Challenge page.

I made the brief blind in week 2, after a brief that had read the Challenge page took its traps from the page, not from the lesson. A blind brief predicts from the lesson and my history alone, so a trap it lists cannot have come from the Challenge itself.

The core of the brief is a numbered table of candidate traps. Each row names the trap, the clue in the lesson, the defense, and how a student falls in. The table casts a wide net, because the session does not know the task. It also gets a row for each of my earlier misses that the lesson's topic could bring back.

These history rows replaced a three-question quiz on earlier lessons that the brief's skill used to give me and score. It measured my setup, not my memory: another agent session had looked up my answers.

One standing row repeats in every brief: a task that ends in a send is done when the send's purpose is met, not when it is sent. A file upload, for example, is done when the file can be read at the other end, not when the upload returns.

A second part lists each habit I am practicing, and each new rule or hook not yet tested in a live run, with the point where it must fire.

## The run: the agent drives, and I decide

The agent session that works the Challenge is the Driver. It does the mechanical work between checkpoints and stops at each decision that belongs to me. The format, the seven kinds of stop and the reasons for them are in [examples/checkpoints.md](../examples/checkpoints.md).

Long sessions drift to their own idea of the task. So in its first stretch of work, the Driver saves the Challenge page and writes a contract: at most 15 lines in the course's own words, each with the file and line it came from. At the first checkpoint it shows me the contract in full, keeps the brief's traps that have a clue in the contract, and flags each contract line that no trap covers. A hook, a script that Claude Code runs at set points, puts the contract back in front of the session from time to time ([the guards](03-guards.md)).

## The notes and the diary

After the Challenge is solved, a fresh session writes my notes from the Challenge's log and the session transcripts, not from the Driver's memory of the run. The log is the file where the Driver records each request, reply and checkpoint, word for word. When the Advisor, a second agent that reviewed the Driver's work ([two agents](04-two-agents.md)), took part, the session first reads the whole conversation between the two agents and me.

The notes give a table of who decided what, and each row cites the checkpoint that shows it. A reply I sent through the Advisor counts as my decision. For each new rule or hook that the brief listed, the notes say whether it fired, helped, got in the way, or was not tested. The session then proposes the smallest skill change for each wrong turn, and the smallest addition for each gap that the course's debrief (its account of the run) names. I approve or reject each one.

My learning diary records each habit as held, broke or not tested in each Challenge. A habit that holds in two Challenges in a row moves to the list of habits that stuck, and the next brief carries the rest.

## What the blind brief showed

I counted traps in the 12 Challenges whose brief was blind: the last two of week 2 and all of weeks 3 and 4. For each of them, git shows the brief committed before the Challenge's log began. A trap counted as predicted when my notes link it to a row of the brief, and as missed when the notes say that no row covered it.

132 traps came up, and the briefs had a row for 118 of them. Only about 73 of the 132 (55%) came from rows based on the lesson. Of the other 45 predicted traps, 34 came from rows about my earlier misses, and 11 from the standing row and rows about gaps in my setup. The tables grew from 30 rows to 99, so the briefs listed more of the traps in week 4 because they cast a wider net and carried more of my history, not because they predicted better from the lesson.

The lessons predicted some kinds of trap well: an action repeated when nobody knows whether the first try worked, an agent obeying instructions hidden in the data it reads, a stand-in taken for the real system, and a value carried over from an earlier run.

They missed traps that come from how a task unfolds rather than from the lesson's ideas, such as a change partway through that alters an earlier decision.

Here is how a miss feeds forward. In week 4, our own script started an action that may run only once, and no row predicted it. It became a row, and it did not catch me in the next two Challenges, which are too few to credit the row.

These numbers are weak evidence. The same agent setup that ran the Challenges also linked each trap to a row, and some links are loose. With 30 to 99 rows per brief, a high hit rate is cheap: only about 1 in 6 rows came up. Only each brief's own header says that it did not read the page. In week 4 the Challenge page was already on disk, and one brief disclosed a leak, which came through the study guide, whose author had seen the page. This is one student. A real measure would need briefs without the history rows, and a second reader to link traps to rows.
