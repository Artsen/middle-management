# Character gallery

[Overview](../README.md) · [Action sheets](#action-sheets) · [Frame strips](#frame-strips) · [Player screenshots](#player-screenshots)

Choose **New in v6** for the ten-action tour, or use the `#v6` fragment when opening the playground. In a local copy, open [index.html](../index.html) to play the animations. Choose **Compare** and pick a beat below any character to pause the whole cast at that instant. Press the left and right arrow buttons to move one frame at a time.

## Action sheets

Each column follows one character. Read across a row to see six takes on the same action. Select a sheet for the full-size image.

### Personality expansion

[![All six characters performing Searching, Sleeping, Waking, Worried and Panicking.](images/actions-3.png)](images/actions-3.png)

[![All six characters performing Relieved, Crying, Confused, Celebrating and Facepalm.](images/actions-4.png)](images/actions-4.png)

### Original cast actions

[![The original work and approval loops.](images/cast.gif)](images/cast.gif)

[![Boss, Robot, Octo, Ghost, Skeleton and Alien performing Idle, Orders, Waiting, Watch, Talking, Listening and Thinking.](images/actions-1.png)](images/actions-1.png)

[![The same six characters performing Reading, Writing, Typing, Experiment, Approved, Rejected and Error.](images/actions-2.png)](images/actions-2.png)

## Facing left and right

Use the direction button beside a character’s name to turn just that performer. Both rows show the same instant in Orders. [See how to set the direction in code.](api.md#direction)

[![The whole cast points left, then right, at the same moment in Orders.](images/facing.png)](images/facing.png)

## Frame strips

Each SVG has five frames per character. The frame numbers above each column use a 60 fps timeline. The caption under each character names the beat reached at that frame.

| Action | What to look for |
| --- | --- |
| [Idle](../strips/01-Idle.svg) | Compare the Ghost’s shadow with the edge of the sheet as he floats. |
| [Orders](../strips/02-Orders.svg) | The Boss loses his temper before his finger lands. The Robot hesitates halfway through the point. |
| [Waiting](../strips/03-Waiting.svg) | Watch Octo fold two tentacles while keeping his coffee upright. |
| [Watch](../strips/04-Watch.svg) | The Ghost swings a pocket watch. The Alien projects the time above his wrist. |
| [Talking](../strips/05-Talking.svg) | Follow the Skeleton’s jaw and the Ghost’s floating gloves. |
| [Listening](../strips/06-Listening.svg) | The Ghost cups both sides of his head. The Alien’s recorder displays a moving waveform. |
| [Thinking](../strips/07-Thinking.svg) | The Skeleton taps his skull. The Alien props his chin on a fist as a planet appears. |
| [Reading](../strips/08-Reading.svg) | The Alien shuts both eyes and opens a third to race through the book. |
| [Writing](../strips/09-Writing.svg) | Octo wraps a tentacle around his pencil. The Ghost writes on the far side of a scroll. |
| [Typing](../strips/10-Typing.svg) | The Boss pecks with two fingers. The Alien operates four laptops at once. |
| [Experiment](../strips/11-Experiment.svg) | Follow the liquid as the characters tip their flasks. The Alien sends his sample upward. |
| [Approved](../strips/12-Approved.svg) | Compare the thumbs-up with Octo’s check mark. |
| [Rejected](../strips/13-Rejected.svg) | Watch the fists turn as the thumbs drop. |
| [Error](../strips/14-Error.svg) | The Robot takes three shocks before the smoke appears. |
| [Searching](../strips/15-Searching.svg) | The Ghost dives into the floor. The Skeleton lifts his skull for a better look. |
| [Sleeping](../strips/16-Sleeping.svg) | The Robot powers down and the Alien floats upside down in a tractor beam. |
| [Waking](../strips/17-Waking.svg) | The Boss covers a yawn while the Robot runs a startup sweep. |
| [Worried](../strips/18-Worried.svg) | Watch Octo wring his tentacles and the Skeleton chatter his teeth. |
| [Panicking](../strips/19-Panicking.svg) | The Boss stamps his feet as the Robot waves both hands. |
| [Relieved](../strips/20-Relieved.svg) | The Boss wipes his brow and the Ghost lets out a tiny ghost. |
| [Crying](../strips/21-Crying.svg) | The Robot leaks oil, Octo cries ink and the Skeleton streams tears through his sockets. |
| [Confused](../strips/22-Confused.svg) | The Robot taps his ear while Octo checks his coffee. |
| [Celebrating](../strips/23-Celebrating.svg) | The Ghost puts on a party hat and Octo raises his cup. |
| [Facepalm](../strips/24-Facepalm.svg) | Octo crosses two tentacles over his eyes. The Alien covers all three eyes. |

## Player screenshots

### App events

Open **App events** or use `#events`. Select **Search** and **Start**. The cast gets anxious as the wait grows. Press **Succeed** at any point. Try **Retry** followed by **Send late success** to see an outdated reply ignored. For actual progress, type a character or action into **Search 144 poses** and press **Find**.

[![All six characters in the Worried stage of a search. The controls can report progress and send task outcomes.](images/events.png)](images/events.png)

### Sequence

Choose **Sequence** or use `#sequence`. Pick actions, adjust their duration in seconds, reorder the steps and run them twice. Edit a step while the sequence plays and choose **Run again** to switch to the new sequence. The JavaScript panel shows the equivalent call for the first performer.

[![The sequence editor with a two-pass sequence of Searching, Reading, Typing and Approved.](images/sequence.png)](images/sequence.png)

### New in v6

[![The ten-action tour paused during Searching.](images/new-in-v6.png)](images/new-in-v6.png)

### Live

Select a different action for each character, or direct the entire cast with the buttons below the stage.

[![Live mode with the Boss giving orders, the Robot typing, Octo experimenting, the Ghost listening, the Skeleton writing and the Alien reading.](images/live.png)](images/live.png)

### Compare

Each character reaches for a laptop, opens it and starts typing on their own schedule. Select **Retrieve** in different columns to compare their timing.

[![Compare mode showing all six characters typing with their individual beat controls and one shared timeline.](images/compare.png)](images/compare.png)

### Close-up

Pick a single performer to inspect the hand placement, facial expression and prop movement.

[![Close-up of the Alien holding both temples and reading with his third eye.](images/close-up.png)](images/close-up.png)

### Role swap

Start with the Boss typing and the Robot giving orders. Pick a character and an action on each side. The right side starts first.

[![The Boss types while the Robot points at him.](images/role-swap.png)](images/role-swap.png)

[![The Skeleton facepalms as a sleeping Alien floats upside down.](images/pair.png)](images/pair.png)

### Play all

Run the full sequence or jump to an action. The cast selector switches between all six characters and either trio.

[![The original trio performing Experiment, action 11 of 24.](images/play-all.png)](images/play-all.png)

### Mobile

The Live view keeps all six individual controls and all 24 action buttons on a phone-sized stage.

[![Live mode at 390 CSS pixels wide.](images/mobile.png)](images/mobile.png)

### Request example

Open [examples/request.html](../examples/request.html) locally and run a simulated request. The Boss checks his watch while the Robot drafts a summary. Choose a different outcome to see how they respond to rejection or a timeout.

[![The Boss checks his watch and the Robot types during the drafting step.](images/request.png)](images/request.png)

---

To regenerate the screenshots, action sheets and README animation, install the development dependencies and Chromium for Playwright. Run `node scripts/screenshots.cjs` from the repository root. Set `CHROMIUM_PATH` to use a local Chromium executable. Run `node strips.cjs` to regenerate the SVG frame strips.
