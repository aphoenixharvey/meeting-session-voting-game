<p align="center">
  <img src="assets/social-preview.png" width="100%" alt="12 Days of Christmas for Marketers Who Build, day 1: Meeting session voting game. A cream ornament with the number 1 hangs from a coral paper-ring garland, with snowflakes on soft navy and the Phoenix Harvey wordmark.">
</p>

# Meeting session voting game

<sub>12 Days of Christmas · Day 01 · December 26, 2026</sub>

## What it does

Teams claim a breakout session in a themed game, first come, first served. Each pick reveals a hidden facilitator, and the host screen shows where everyone goes.

## Who it's for

Marketers who plan team meetings, offsites or virtual events and want breakout sign-ups to feel like part of the event. It runs on Google Workspace, and players sign in with a work Google account.

## Demo

Watch a team lock in a session and meet its facilitator.

**The Tree Trimming Party** ([`starter/`](starter/))

![Animated demo of the Tree Trimming Party theme. Team A picks a station and confirms it, an ornament with the team's name drops in, and the facilitator turns around to reveal who is heading to the team's room.](assets/demo-tree-trimming-party.gif)

**The Holiday Workshop** ([`examples/holiday-workshop/`](examples/holiday-workshop/))

![Animated demo of the Holiday Workshop theme. Team Aspen picks The Toy Train Yard and confirms it, then two cartoon elf facilitators turn around to reveal who is heading to the team.](assets/demo-holiday-workshop.gif)

Every team, session and facilitator in the demo is invented.

## How to adapt it

Keep the rules and change the story. Picks stay final and facilitators stay hidden, while the theme and the sessions change to fit the meeting.

- **New to this? [Start here](START-HERE.md).** It covers setup, adding teams and sessions, changing the theme, and fixing common problems. No coding experience needed.
- **Want an AI chat to walk you through it?** [Customize the game with an AI chat](BUILD-WITH-AN-LLM.md). Answer a few questions and paste in the changes.
- **Comfortable with code?** Use the [quick start](#6-quick-start) and the [retheme guide](RETHEME-GUIDE.md).

---

## About the game

A daily, themed, team-based game for live or virtual events. Each team picks **one session** from a short list. Every session has a **limited number of spots**, so it is first come, first served. When a team locks in, a **hidden facilitator is revealed** to that team and announced on a host screen so they know where to go.

You build it once, then **retheme it for each day or event** (a workshop, a bake shop, a crossword, a night market) without touching the rules.

> Apart from the author credit, this repository contains no real names, emails, keys or attendee data. Every name in the game is a placeholder.

---

## 1. How the game plays

1. The organizer posts a **team link** in each team's room (breakout room, channel, table).
2. Each team sees the day's **sessions** drawn as themed stations, each with a few open spots.
3. The team discusses and **locks in one session**. The choice is final.
4. The team's **marker** (a vehicle, token or card with the team name) appears at that station.
5. A **hidden facilitator** is revealed to that team only, with a short reveal animation and a message such as "Facilitator X is heading your way!"
6. The **presenter (host) screen** announces who goes to which team.
7. The **admin status board** shows progress and what is left.

When a station's spots are gone, it is closed. The game works because picks are first come, first served and final, and the reveal is the payoff. Keep both when you retheme.

---

## 2. What stays the same

| Pillar | In this game |
|---|---|
| **Creative theme** | One swappable skin: story, colors, font, drawings, wording, ambient animation |
| **Teams** | A fixed list (for example, regions). Each team has an id and a display name |
| **Facilitators** | The hidden people assigned to each spot. First team to claim a session gets spot 1, the second gets spot 2, and so on |
| **Session selection** | A list of sessions, each with a title, a short description and a spot count |
| **Admin view** | Links, reset and the full status board |
| **Presenter view** | The host dashboard that announces assignments |
| **Team (regional) view** | The voting page a single team opens from its link |

---

## 3. Views and who sees them

| View | Page | Audience | What it does |
|---|---|---|---|
| **Team** | `vote.html` | One team, from a link like `?r=<team-id>` | Shows sessions, lets the team lock in one, reveals the facilitator |
| **Presenter** | `presenter.html` | Host, shown on a big screen | Banner for the latest claim, "where to go" list, all stations |
| **Teams watch** | `regions.html` | Anyone signed in | Read-only view of all stations filling up |
| **Status** | `status.html` | Admins and others | Progress tiles, who went where |
| **Admin** | `admin.html` | Admins only | Copyable team links, staff list, **Reset** for rehearsals |

Access model:

- The web app is set to **organization sign-in only**.
- **Admins** are matched by sign-in email (a list in the code). A backup key can be used in the URL; **never publish a real key**.
- A **team link** opens the voting page only, with no tab bar.
- Only admins can see the names of facilitators in spots that are still open.

---

## 4. Architecture

```
Google Apps Script web app (one URL)
├── Code.gs          Data and rules: TEAMS, SESSIONS, LOOKS, admins, claim logic
├── shared.html      Theme: CSS variables, drawing functions, animation, helpers
├── vote.html        Team view
├── presenter.html   Host dashboard
├── regions.html     Read-only watch screen
├── status.html      Admin progress board
├── admin.html       Links and reset
├── appsscript.json  Web app settings
└── preview/server.js  Optional local harness that mocks Apps Script
```

**State** is a small JSON object in Script Properties:

```jsonc
{ "claims": [ { "seq": 1, "regionId": "team-a", "optionId": "o1", "assigned": [0], "ts": 1735000000000 } ], "seq": 1 }
```

Key rules in `Code.gs`:

- **Atomic claims.** `claimSeat()` takes a script lock so two teams cannot take the last spot.
- **One spot per team, and it is final.**
- **Hidden until lock-in.** `getState()` sends a facilitator's name and look only to the team that claimed that spot, or to the host screen. For everyone else both are `null`. Never put names or faces in the page for the front end to hide.
- **Assignment order.** `assign_()` hands out spots in list order.
- **Spots can hold pairs or groups.** `presenters: ['A', 'B']` means one person per spot. `spots: [['A','B'], ['C','D']]` means each spot holds a pair.

---

## 5. Data you edit in `Code.gs`

```js
var ADMIN_EMAILS = ['admin1@example.com', 'admin2@example.com'];
var STATE_KEY = 'GAME_STATE_DAY1_V1';   // change per game so states never collide

var REGIONS = [
  { id: 'team-a', name: 'Team A' },
  { id: 'team-b', name: 'Team B' }
];

var OPTIONS = [
  { id: 'o1', num: 1,
    session: 'Plain session name from your agenda',
    title: 'Themed sign title',
    sub: 'Plain one-line description shown under the title',
    presenters: ['Facilitator 1', 'Facilitator 2'] },          // one per spot
  { id: 'o2', num: 2,
    session: 'Another session',
    title: 'Another themed title',
    sub: 'Plain description',
    spots: [['Facilitator 3', 'Facilitator 4'], ['Facilitator 5', 'Facilitator 6']] } // pairs
];

var LOOKS = {   // optional: appearance profiles, see RETHEME-GUIDE.md section 10
  'Facilitator 1': { c: 0, skin: '#c48a63', hair: '#1f1a1a', style: 'short' }
};
```

Plan **total spots at least equal to the number of teams**, so no team is left without a seat.

---

## 6. Quick start

For step-by-step help, use [Start here](START-HERE.md) instead.

1. Turn on the Apps Script API in your [Apps Script settings](https://script.google.com/home/usersettings). Install [Node](https://nodejs.org) and [clasp](https://github.com/google/clasp): `npm i -g @google/clasp`
2. Copy the [`starter/`](starter/) folder into a new folder. It is a working example theme with fictional teams and facilitators. To start from the second theme instead, copy [`examples/holiday-workshop/`](examples/holiday-workshop/). Both follow the same rules.
3. Log in and create a standalone script project:

   ```bash
   clasp login
   clasp create --type standalone --title "My Voting Game"
   ```

   `clasp create` replaces `appsscript.json`. Copy the original back in before you push.

4. Edit `Code.gs` with your teams, sessions and admins, and replace `ADMIN_KEY` with your own random string.
5. Preview locally: `PORT=8791 node preview/server.js`, then open `http://localhost:8791/?page=vote&r=team-a`.
6. Publish and deploy:

   ```bash
   clasp push -f
   clasp create-deployment --description "first version"
   ```

7. Open the admin page, copy each team link, and post it in the right room.
8. **Rehearse**, then press **Reset** in the admin view before the real event.

Full retheme instructions are in **[RETHEME-GUIDE.md](RETHEME-GUIDE.md)**.

---

## 7. Running several days

The original ran multiple days, each with its own theme, team count, station count and wording. Pattern that worked:

- **One folder and one Apps Script project per day**, copied from the same base.
- A different `STATE_KEY` per day.
- Each day gets its own theme, vehicle and ambient animation, so each day feels new.
- Team counts and session counts changed by day (more teams than stations is fine as long as total spots are enough).
- A links spreadsheet (type, name, who uses it, link) for each day so organizers can copy and paste.

---

## 8. Lessons learned from evolving the concept

- **Start with the rule, then paint it.** The original concept changed several times, but the claim rules never did. Fix the rules first, then theme.
- **Sessions and presenters change late.** Re-read the source agenda before every deploy and recount spots against teams.
- **Do not change option ids once claims exist.** Use Reset after any structural change.
- **Put the widest station last** so it can span the full row.
- **Hide, do not obscure.** If a name is in the page source, people can find it. Send it from the server only on reveal.
- **Avoid horizontal scroll.** Use `min-width:0` on grid children. Never use `location.href` to reload inside Apps Script; update the state in the page instead.
- **Create deployments with clasp, not the editor.** An editor tab left open on an empty project can overwrite pushed files, and an editor deployment can pin an old version (symptom: "Script function not found: doGet").
- **Approve new permissions once.** When you add one (such as reading the sign-in email), the owner must open the app and approve it.
- **Test one full lock-in end to end**, then Reset.

---

## 9. Privacy and safety checklist

- No names, emails, photos or keys in the repository. Use fictional samples.
- Keep real rosters and admin emails in your private deployment only.
- Do not store headshots in the app. If you draw likenesses, store only appearance settings (hair color, glasses and so on).
- Check that using staff photos with any outside illustration tool is allowed before you do it.
- Get consent from facilitators before drawing them as characters.
- Use organization-only sign-in for the web app.

---

## 10. Event-day checklist

- [ ] Teams, sessions, spot counts and admins are final
- [ ] `STATE_KEY` is unique for this game
- [ ] Deployment link serves the latest code
- [ ] One test claim done end to end, then Reset
- [ ] Team links posted in the right rooms
- [ ] Presenter screen tested on the real display
- [ ] Facilitators know what the reveal looks like
- [ ] Fallback plan ready (a shared sheet and manual assignments)

---

## 11. License

Code: [MIT](LICENSE). Guides and other docs: [CC BY 4.0](LICENSE-docs), so you may reuse and adapt them, including for paid work, as long as you credit Phoenix Harvey.

---

<sub>Part of the [12 Days of Christmas](https://github.com/aphoenixharvey) series by Phoenix Harvey.</sub>
