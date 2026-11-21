# 4. Two agents: the Driver works, the Advisor argues, and only I can send

In the MEGA.dev course, each lesson ended in a Challenge, a task that my AI agent worked through the course's API. From week 2 I used two agents from two vendors. The Driver is a Claude Code session that does the Challenge work. The Advisor is GitHub Copilot CLI, and it reviews the Driver's work. This page is about the bridge between them: a small program on my machine that carries messages from one agent to the other, while the choice of what reaches the Driver stays with me.

A week-1 lesson taught terminal panes in Herdr (a terminal app whose panes other programs can drive) and the value of a second model, and the bridge uses both; the bridge itself is mine.

## One window, two panes, and I talk to both

Both agents run side by side in one Herdr window: the Driver in the left pane, the Advisor in the right, with no switching between windows. One command builds the two panes and saves the left one as the Driver pane, the place where the bridge types each reply I send.

When the Driver's turn ends, a hook (a script that Claude Code runs at set points) tells the Advisor. The Advisor reads the turn itself, checks the Driver's claims against files, logs and code, rates the options against the lesson, and gives its pick. Then I talk the answer through with the Advisor until we agree, and I decide what goes back to the Driver.

## Carrying messages by hand cost time, not decisions

Before the bridge, in the third Challenge of week 2, I carried every message by hand, across four Driver sessions. Afterwards I compared what each side said with what reached the other, by counting shared runs of 10 words. 81 of my 168 messages to the Driver were mostly the Advisor's words. That was how I worked: I argued each answer out with the Advisor, then pasted the text we agreed on. My other messages to the Driver were mostly control, such as a sign-in or a pause.

A round trip took 20 to 60 seconds once things ran. My notes had blamed the copying, but the transcripts showed that the time went on everything around it. When a Driver session grew too long and I moved the work to a new one, the first move took about 45 minutes. A sign-in loop took 31 minutes. About 35 messages only said where to paste what.

Each finding became a design decision:

| What went wrong by hand | What changed |
|---|---|
| Advice went stale, because the Advisor had not seen Driver output I had not passed on | The Advisor reads the Driver's turns itself, through a feed with secrets masked |
| Pastes arrived in parts, or in the wrong session or window | The bridge sends the exact draft text, and checks the target session at draft and at send |
| Single-use sign-in codes and a signed link were pasted to the Advisor | The feed masks secrets in two passes (below) |
| The Advisor wrote to the workspace | The Advisor runs read-only in a sandbox, and it can write into my workspace only through the bridge's tools, such as a note tool that saves a dated note in the bridge's folder |
| A suggestion from the Advisor became a hard limit for the Driver | The Advisor labels each point as a requirement, a recommendation or an unknown |
| About seven approval rounds only said "continue" | In my Challenge skill (the agent's instructions for a Challenge), steps that only prepare need no approval, and each send still does |

## The send gate: two words from me, read from a log the Advisor cannot write

The send gate is the rule that decides when a draft may reach the Driver. I type `/draft` in the Advisor's pane, and the Advisor shows me the exact text that would be sent. If I want a change, I keep talking and type `/draft` again, and the new draft replaces the old one. When the text is right, I type `/send`. The [README](../README.md#two-agents-two-vendors-one-window) draws this as a sequence.

The bridge does not take the Advisor's word that I typed those commands. It reads my messages from the Advisor's own session log, the record that Copilot keeps of our chat, and skips every entry that is not from me. Each draft gets a fingerprint, a short hash of its text, so the bridge can tell whether the text changed between what I read and what is sent. A send goes through only when all of these are true:

1. My latest message is exactly `/send`, and the message before it is the `/draft` that made this draft.
2. Neither message has been used before.
3. The fingerprint matches, and the stored text still has that fingerprint.
4. The target is still the active Driver.
5. I have sent the Driver no new message since the `/draft`.
6. Since the `/draft`, the Driver has not typed into a pane or written to the Advisor's logs.

The Advisor cannot fake a `/send`, because it has no shell and no file-writing tool of its own. The bridge's tools that it calls, such as the note tool, write only in the bridge's own folder, never in Copilot's session log. Copilot's own folder stays writable, because Copilot needs it, so the protection is the missing tool, not the file system.

The Driver is the harder case. A secret code word would add nothing, because the Driver can read the Advisor's logs and would see the code word too. So condition 6 checks the Driver's own transcript for a command that types into a pane since the `/draft`. And on the Driver's side, a hook blocks the Driver from reading the Advisor's drafts, writing in the bridge's folder, and typing into panes. That hook fails open: if it crashes, the call goes through. Its own header says that it stops drift, not a hostile Driver.

The gate stops a model that decides to send on its own. It does not stop a hostile program on my machine.

Typing `/pair-challenge`, the command that starts my Challenge skill, makes a session the Driver. Replies to an earlier Driver are refused, so a reply cannot land in an old session.

## What the Advisor sees, and what it cannot touch

The Advisor reads the Driver's turns: my text, the Driver's text, a short summary of each tool call, and the tool results, cut when long. The bridge masks secrets twice, first by known values and secret-sounding keys, then by shape (tokens, cookies, web address parameters). A secret in a web address path, or a bare code with no key word before it, stays visible.

In week 3 I briefed a separate session by hand to review a video. So the bridge now gives the Advisor video frames at their real times, local audio transcripts, and diffs of committed code. The bridge makes these itself, because each needs a tool that the Advisor must not have, such as a shell.

Copilot runs under `bwrap`, a Linux sandbox tool. It sees a read-only file system, an otherwise empty home folder apart from Copilot's own folder and my global instruction file (read-only), and the project read-only, with each secret file covered by an empty file. It gets reading and search tools, web fetch and the bridge's tools, but no writing and no shell. A test showed that a covered file becomes visible again when the real file is replaced by a rename. So since 18 Nov, the extra folders that the Advisor may read are filtered copies that the bridge refreshes.

## Why I rebuilt it on 14 Nov

The first version, on 6 Nov, had a third pane where I pressed a key to deliver each reply. In week 3 the Advisor echoed the Driver's view instead of testing it, so I opened more agent sessions to rate the options and to review a video. On 14 Nov I rebuilt the bridge with two panes and the send gate in code. The Advisor's prompt now tells it to argue against the Driver, and the frame, audio and diff tools came in.

## What it did in use

The bridge ran in the last 12 Challenges, from the fourth of week 2 to the end, and delivered 225 replies. The send gate came with the rebuild, so its log starts on 15 Nov; before that, replies went through the third pane. Since then I replaced about a quarter of the drafts before sending: of 137 drafts, 104 were sent, and each of the other 33 was replaced by a newer draft before anything went out.

The Advisor's catches, by kind:

- an approval that rested on only one data set
- a safety rule that only a prompt stated, with no code behind it
- an overclaim in a debrief draft
- a leftover from an earlier run that the next run would have used
- its own misquote of a manual, one turn later

After each Challenge, the bridge writes the whole conversation in time order, with each draft and its outcome. The session that writes my notes reads it in full before it starts, so the Advisor's catches reach the notes.

## Limits

I did not record Copilot's cost per Challenge after the manual relay, so I cannot compare the cost of the two. I did not measure the time the bridge saved. The gate also trusts that the Advisor has no write tool, and a Copilot version that adds one breaks that.
