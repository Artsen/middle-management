# Character gallery

[Overview](../README.md) · [Action sheets](#action-sheets) · [Frame strips](#frame-strips) · [Player screenshots](#player-screenshots)

In a local copy, open [index.html](../index.html) to play the animations. Choose **Compare** and pick a beat below any character to pause the whole cast at that instant. Press the left and right arrow buttons to move one frame at a time.

## Action sheets

Each column follows one character. Read across a row to see six takes on the same action. Select a sheet for the full-size image.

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

## Player screenshots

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

The left character types and the right character gives orders. Change either menu to try a different pairing.

[![The Boss types while the Robot points at him.](images/role-swap.png)](images/role-swap.png)

### Play all

Run the full sequence or jump to an action. The cast selector switches between all six characters and either trio.

[![The original trio performing Experiment, action 11 of 14.](images/play-all.png)](images/play-all.png)

### Mobile

The Live view keeps all six individual controls and all 14 action buttons on a phone-sized stage.

[![Live mode at 390 CSS pixels wide.](images/mobile.png)](images/mobile.png)

### Request example

Open [examples/request.html](../examples/request.html) locally and run a simulated request. The Boss checks his watch while the Robot drafts a summary. Choose a different outcome to see how they respond to rejection or a timeout.

[![The Boss checks his watch and the Robot types during the drafting step.](images/request.png)](images/request.png)

---

To regenerate the screenshots, action sheets and README animation, install the development dependencies and Chromium for Playwright. Run `node scripts/screenshots.cjs` from the repository root. Set `CHROMIUM_PATH` to use a local Chromium executable. Run `node strips.cjs` to regenerate the SVG frame strips.
