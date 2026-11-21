# Checkpoints: the agent stops, and I decide

In the MEGA.dev course, each lesson ended in a Challenge, a task that my AI agent (Claude Code) worked through the course's API. A skill, a file of instructions that the agent loads, runs each Challenge. This page is the core of that skill, cut down so that it reads on its own. The real skill has grown to about 5,500 words. Many of its rules came from a Challenge that went wrong, and each of those names its Challenge. What follows is the shape under them.

## Who does what

The agent session that works the Challenge is the Driver. It **drives**: the browser, the requests, the log, the counts and the scripts. I **steer**: I make the calls that matter and approve every send. When something is unclear, I ask and the Driver explains. It does not quiz me, ask me to restate things, or hold back its own view, because I learn by asking.

The Driver works in legs: stretches of mechanical work between two checkpoints. Steps that only prepare (a draft, a staged change, a local test, a dry run) need no stop. Each send, deploy, spend and delete waits for its own "go".

Any answer from me is a full answer: my own words, a reply I sent through the Advisor (a second agent that reviews the Driver's work), "go", "you choose" or "just tell me". The Driver treats them all the same and never asks who wrote an answer.

## The format

A checkpoint is a message that ends the Driver's turn on one question:

```
**Checkpoint n: <name>**
Where we are: leg n of about N: <the leg's goal>, and why this call matters to "done"
Habit in play: <short name>: <what it asks of this call, in one line>   (only when one applies)
What I found: <facts, each with its source as file:line of a saved raw file>
My recommendation: <its pick, why, and why not the others, in two to four lines>
Your call: <one question, with the options when there is a choice>
```

The Driver then ends its turn. It writes the question and my answer into the Challenge's log, word for word. If I say "you choose", it decides, gives its reason in one sentence, and goes on.

The habit line comes from my learning diary, where I track the habits I am practicing. When a habit governs the call, the checkpoint names it, and the log records that it was in play. There is no extra question and no grade.

## The seven stops

1. **Read.** This stop comes when the Driver has saved the task's rules, before it summarizes anything. It shows the course's own words for the task (the contract) word for word, with its reading of what "done" means. Then it narrows the lesson brief, a list of likely traps written before anyone saw the Challenge. Each trap it keeps cites a contract line and has one test. It flags each contract line that no trap covers, as a trap the lesson did not predict. I approve or change its reading.
2. **Discovery.** The Driver finds something that bears on a trap or a graded question, such as a hidden note, a schema or a limit. It shows the raw lines first, then its reading, and asks what to do.
3. **Decision.** The task grades a choice. The Driver gives the options and the evidence for each. When I own the choice, it first gives a short brief on the product, its users and what each option does to them. Then I type my pick and one reason, before I read the Advisor's review. Only after that does the Driver give its own pick. If it disagrees, it says why once, and I decide.
4. **Send.** This stop comes before every request, answer or deploy. The Driver shows the exact body. Next to each value it quotes the course's words for that field, and the value's source. If a value is a guess, it says so, names the course tool or page that issues the value, and asks me to check it there. A guess cannot go out: a hook (a script Claude Code runs before a tool call) blocks the send until every value has a recorded source, and then shows me each value with its source. See [provenance-check.mjs](provenance-check.mjs). The Driver says what it tested, what is still unverified, and every step it will take after the send. Then it waits for "go".
5. **Refusal.** The course says no. The Driver quotes the reply exactly, then gives its reading and what it proposes. If the refusal shows a principle we were missing, it proposes adding it to the contract.
6. **Split.** The work moves to a new session, or the conversation passes half of the space the model can hold. Before it stops, the Driver writes a handoff file for the next session. It holds the exact values that the new session cannot find again, each with its source and the checkpoint that decided it, and my rulings, unchanged.
7. **Build.** This stop comes before the Driver writes or changes code. It gives what it will build, why, where, the approach and the alternative it rejected, and the test that must catch the failure. For each rule that says "never", it names the line of code that enforces it, because a rule that only a prompt states is a gap. When it restates a plan smaller, it marks each item of the last approved plan as kept, changed or cut. After the build, it walks me through the change, part by part, before it asks to deploy.

## Why a stop holds where an instruction did not

In my first Challenge, a rule like "involve the human" left the agent to judge when a step was big enough to ask about, and it asked about nothing. A checkpoint does not leave that judgment to the agent. Its form is fixed, it asks one question, and the turn ends. No code forces the stop, but every stop goes into the log, so a missed one leaves a visible gap that I can find.
