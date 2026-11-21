# 3. The guards: rules that became code

In the MEGA.dev course, each lesson ended in a Challenge, a task that my AI agent (Claude Code) worked through the course's API. When a Challenge is solved, the agent reports the run through a course tool, and the course builds a debrief from that report: who did what, and what my setup still lacks.

Some of my rules for the agent failed while they were only written instructions. They became hooks: scripts that Claude Code runs at fixed points, such as before a tool call. Each hook fails open: if it crashes, the call goes through, so a bug in a hook never stops a session.

```mermaid
flowchart TD
    T[The agent's turn] --> S[A call that sends something out]
    T --> D[The call that submits the debrief report]
    T --> E[The end of the turn]
    L[A long session] --> R[Every 20 prompts or tool calls, or 15 minutes]
    S --> S2[Provenance hook: each value needs a source, then my yes]
    D --> D2[Debrief check: does each line credit the right person?]
    R --> R2[Contract reminder: the task's rules, repeated]
    E --> E2[Commit of the whole workspace]
```

*Two checks stop a call before it runs, one hook repeats the task's rules, and one records every turn.*

## The provenance hook: no value leaves without its source

In the second and third Challenges, the course refused four answers, two in each. Each time, a value in the answer could not be traced back to the course: the agent had changed it, guessed it, or worked it out itself. After the second Challenge I added a written rule telling the agent to mark any guess. In the next Challenge it marked one, and I approved it anyway. A rule that changes what the agent writes does not change what I check.

So on 28 Oct I wrote the rule as a hook that runs before each tool call. When I replayed the third Challenge through it, it blocked both values that the course had refused there. It treats these calls as sends: an answer to a course tool, a POST or form submit through my browser tool, a `curl` POST to another machine, a `gh` write, and a `git push`. Every other call passes.

Each Challenge has a provenance file, `provenance.json`, with one entry per value sent: the field, its value, the course's own words for that field, and the source. A source is a course tool, a page, a file, my answer at a checkpoint (a stop where the agent asks me one question), or a script of ours. A value from our own script also needs `checked_against`, the course's own figure that I compared it with. A secret goes in as a file path, so it never sits in the file.

The hook blocks the call when a source is not one of those kinds, the course's words are missing, a script's value was not compared, or a sent value has no entry. When it can read the request, it shows me each value next to its source, masks anything that looks secret, and waits for my yes. It cannot read the body of some sends: a POST or form submit through my browser tool, a `curl` POST, a `gh` write (an issue, a pull request or a new repository) and a `git push`. For those it shows every entry in the file and asks.

Across all Challenge logs it blocked 11 real calls, not counting two of my own tests. Four stopped a value that had no entry yet, and the agent recorded its source before it sent again. Two stopped a value whose source had changed, until I had read the change. The other five were setup errors, such as a missing provenance file.

Its prompt matters as much as its blocks. In week 2 the prompt listed a value left over from an earlier round, which the call no longer sent. I rejected the call, the stale entry was removed, and the prompt now lists only the values in the request.

It had defects of its own. In its first hour it blocked a harmless edit that only contained the words "git push". In the fifth Challenge it wrote a key from that Challenge into the log, and the hook that commits my workspace at the end of each turn (described below) copied it into my local git history. That repository has no remote, and deleting the service that the key opened, after the Challenge, made the key useless. Each defect led to a fix, and the hook now masks values that look secret.

## The source re-check came from a debrief

In a week-2 Challenge, sources changed after I had checked them, and I then compared them by hand before each send. The debrief listed an automatic re-check as missing from my setup. So on 3 Nov I added one: before each send, the hook fetches each recorded source again, and blocks the send if a source changed since my last review. In a later week-2 Challenge it blocked a send because a course page had changed, and nothing went out until I had read the change.

A standalone version of the provenance hook is in [examples/provenance-check.mjs](../examples/provenance-check.mjs), with a sample [provenance file](../examples/provenance.example.json). It leaves out the source re-check and the debrief check, which depend on my course's tools.

## The debrief check

In the first Challenge, the debrief credited me with steps that the session transcript, Claude Code's record of the run, does not show. The debrief is built from my own agent's report, so my agent was overstating my part. On 30 Oct I read every debrief so far, all from the first week, against the transcripts, and each had at least one line that they do not support.

So the provenance hook also stops the call that submits the report. It shows me each line, with who handled each problem (me, the agent, or both), and asks: "Does each line credit the right person?" The agent's skill also tells it to claim only what the log shows.

The check fired in all 17 Challenges from the fourth of week 1 on. The hook does not compare the lines with the log. I do. My notes on later Challenges still found debrief lines that the log does not support, so the check is only as good as my reading.

## The record of each turn

Two records carry every claim in my notes and in this repo. The first is each Challenge's log file. The agent writes every request and reply into it exactly, and each checkpoint with my answer, because its skill tells it to. The hooks add their own entries, such as each result of the provenance hook. Notes and debriefs are written from this log, because a paraphrase cannot show what was sent.

The second record is a commit per turn. A hook that runs when the agent ends its turn commits the whole workspace, with the session, the lesson and my prompt in the message. My git history starts on 28 Oct, so for the first three lessons only the transcripts and file dates show what happened.

## The contract reminder: the course's words, repeated

Long sessions drift to their own idea of the task. In the first Challenge the agent dropped a format that the Challenge asked for, and in a week-2 Challenge it combined items that the rules kept apart. A week-2 daily brief from the course noted that no hook repeated an important rule during a session.

So each Challenge now has a contract: at most 15 lines in the course's own words, each with its source. A hook puts the contract back in front of the session every 20 prompts or tool calls, or every 15 minutes, and after Claude Code shortens the conversation to fit. It acts only in a session that has read or written the contract, so other sessions never hear from it. The first version cut the text at 4,000 characters, mid-line. Now it stops at 9,000 and cuts only whole lines, below the 10,000 characters that Claude Code passes on from a hook unchanged (see the last section).

## What the guards do not do

The provenance hook sees only values that the agent records, so a value written into a page and never recorded can still go out. And the guards do not make the agent's choices better. They make sure that I see each choice before it leaves.

## Tool behaviour I hit

I found these by testing. Each holds for the version named, and a later version can differ.

- **MCP results.** An MCP server is a tool server that the agent calls. In Claude Code 2.1.318 (4 Nov), the model received a tool's `structuredContent` (its JSON), not its text content, so a `next` field in the JSON steered the agent. My lesson tool's `next` made an agent start work I had not approved, so it no longer points at that work ([the study guide](01-study-guide.md)).
- **Long MCP calls.** In 2.1.318, an MCP call that runs longer than 120 seconds moves to the background as a task, which does not survive the end of the session.
- **Hook text limit.** Claude Code 2.1.318 passes a hook's `additionalContext` unchanged up to 10,000 characters. Above that, it saves the text to a file and passes a reference. I read this from the program, not from documentation.
- **bwrap file covers.** In a `bwrap` sandbox, a file hidden behind an empty file becomes visible again when the real file is replaced by a rename from outside. So the bridge between my two agents now gives the second agent's sandbox filtered copies of the extra folders it may read ([two agents](04-two-agents.md)).
