# Start here: make the game your own

This guide goes from download to a live game with your own teams, sessions and theme. No coding experience needed. You copy, edit text between quote marks, and paste a few commands.

- [What you need](#what-you-need)
- [1. Put the example live](#1-put-the-example-live)
- [2. Add your teams and sessions](#2-add-your-teams-and-sessions)
- [3. Change the theme](#3-change-the-theme)
- [4. Publish your changes](#4-publish-your-changes)
- [5. Run it](#5-run-it)
- [If something goes wrong](#if-something-goes-wrong)
- [Questions or problems](#questions-or-problems)

## What you need

- A **Google Workspace** account (work or school). Players sign in with accounts from the same organization, so a personal Gmail account won't work.
- [Node.js](https://nodejs.org), version 20 or later.
- A plain text editor, such as [Visual Studio Code](https://code.visualstudio.com). Word and Google Docs change the quote marks and break the file.

## 1. Put the example live

Get the example working before you change anything. It makes later problems easier to spot.

1. In your [Apps Script settings](https://script.google.com/home/usersettings), turn on the **Google Apps Script API**.
2. On the repo page, select **Code**, then **Download ZIP**, and unzip it.
3. Pick a theme and make a copy of its whole folder: `starter` (The Tree Trimming Party) or `examples/holiday-workshop` (The Holiday Workshop). Name the copy `my-voting-game`. Keep the original.
4. In your copy, open `Code.gs`. Replace `admin1@example.com` with the email you sign in with, and save.
5. Open Terminal (Mac) or PowerShell (Windows). Type `cd ` with a space after it, drag the `my-voting-game` folder into the window, and press Return.
6. Run these one at a time. The first opens a browser window so you can sign in.

   ```bash
   npm install -g @google/clasp
   clasp login
   clasp create --title "My voting game"
   ```

7. The last command replaces `appsscript.json` with a blank version. Copy `appsscript.json` from the original folder into `my-voting-game` and replace it.
8. Publish and open the game:

   ```bash
   clasp push -f
   clasp create-deployment --description "first version"
   clasp open-web-app
   ```

   If it asks which deployment to open, choose **first version**. Approve the permissions when Google asks.

You should see the game with an **Admin** tab at the top.

## 2. Add your teams and sessions

Everything here is in `Code.gs`. Change only the text between quote marks, and keep every comma and bracket.

**Teams.** One line per team. The `id` goes in the team's link, so use lowercase letters and hyphens. The `name` is what people see.

```js
var REGIONS = [
  { id: 'north', name: 'North Team' },
  { id: 'south', name: 'South Team' }
];
```

**Sessions.** One block per session. Each needs its own `id` and `num`.

```js
var OPTIONS = [
  { id: 'o1', num: 1,
    session: 'Writing better briefs',            // the name on your agenda
    title: 'The Cookie Counter',                 // the themed name on the sign
    sub: 'Turn a vague request into a clear brief.',
    presenters: ['Facilitator 1', 'Facilitator 2'] }
];
```

- **Which words players see** depends on the theme:

  | Theme | On the sign | Under or beside it |
  |---|---|---|
  | The Tree Trimming Party | `title` | `sub` |
  | The Holiday Workshop | `title` | `session` and `sub` |

  In The Tree Trimming Party, `session` mostly stays behind the scenes. Put the name you want players to recognize in `title` or `sub`.
- **`presenters`** gives each person their own spot. Two names means two teams can pick that session.
- **`spots`** puts people together. This example has two spots with a pair in each:

  ```js
  spots: [['Facilitator 1', 'Facilitator 2'], ['Facilitator 3', 'Facilitator 4']]
  ```

- **Count the spots.** You need at least as many spots as teams, or a team will be left out.

**How facilitators look (optional).** `LOOKS` sets each cartoon's hair, skin tone and glasses. The names must match your facilitators exactly. Anyone you leave out gets a general look. The options are in the [retheme guide, section 10](RETHEME-GUIDE.md#10-making-facilitators-look-like-the-real-people-optional).

**The game's storage name.** Change `STATE_KEY` to something new for each event, such as `'GAME_STATE_SPRING_V1'`, so old picks don't carry over.

## 3. Change the theme

There are three ways to do this. Option A is faster for a completely new theme. If your AI tool is a chat window that can't edit files, use [Customize the game with an AI chat](BUILD-WITH-AN-LLM.md).

### Option A: have an AI assistant do it

Use an assistant that can read and edit files. Give it your `my-voting-game` folder and `RETHEME-GUIDE.md`, then fill in the brackets and paste this:

```text
Retheme this Google Apps Script game using RETHEME-GUIDE.md.

Theme: [for example, a night market]
Event name and day: [name]
Colors: [two or three, with hex codes if you have them]
Font: [font name]
Teams: [list]
Sessions: [for each one: agenda name, one-line description, facilitators, solo or in pairs]
Session length: [minutes]
Facilitators should look like: [for example, vendors in aprons]
Each team's marker is: [for example, a lantern]
Pick button and reveal message: [wording]

Keep the rules the same: facilitators stay hidden until a team locks in, one pick per team, picks are final, and sign-in is limited to the organization.
Keep all text at WCAG AA contrast (4.5:1 or higher).
Keep the copyright and license lines at the top of each file.
Keep function names, ids and file names unchanged.
Tell me which files you changed, and anything I still need to fill in.
```

Check your organization's rules before you share staff names with an AI tool. You can use "Facilitator 1" in the prompt and add real names to `Code.gs` yourself.

### Option B: edit it by hand

**The Tree Trimming Party (`starter`)**

| To change | Open | Look for |
|---|---|---|
| Event name and day | `vote.html`, `presenter.html`, `regions.html`, `status.html` | `Your Event · Day 1` |
| Game title | `vote.html`, `presenter.html`, `regions.html`, `Code.gs` | `The Tree Trimming Party` |
| Instructions and session length | `vote.html` | `for your 20 minutes` |
| Pick button | `vote.html` | `Trim this tree` and `Trim it!` |
| Reveal message | `vote.html`, `regions.html` | `bringing the sparkle` |
| Host screen wording | `presenter.html` | `Ready to trim` and `ornament` |
| Colors | `shared.html` | `:root`, near the top |

**The Holiday Workshop (`examples/holiday-workshop`)**

| To change | Open | Look for |
|---|---|---|
| Game title | `Code.gs` | `GAME_TITLE` |
| Instructions | `vote.html` | `Pick one bench` |
| Pick button | `vote.html` | `Pull up here` |
| Reveal message | `vote.html` | `heading your way` |
| Host screen wording | `presenter.html` | `The benches are open` |
| Colors | `shared.html` | `:root`, near the top |

Your editor's **Find in Files** or **Replace in Files** will catch every copy of a phrase.

If you change colors, check each text and background pair with a [contrast checker](https://webaim.org/resources/contrastchecker/). Aim for 4.5:1 or higher.

To redraw the characters, the team marker or the moving background, use the [retheme guide](RETHEME-GUIDE.md).

## 4. Publish your changes

Saving a file doesn't change the live game. From your `my-voting-game` folder, run:

```bash
clasp push -f
clasp list-deployments
```

Copy the long ID next to **first version**, then run this with your ID in place of `YOUR-ID`:

```bash
clasp update-deployment YOUR-ID --description "first version"
```

Keep the `--description` part. It keeps the label, so you can find the right ID next time. If the label is missing, use the ID on the line with a number after the `@`, not the one that says `@HEAD`.

Your game link stays the same. Refresh the page to see the update.

## 5. Run it

1. Open **Admin** and copy each team's link into that team's room or channel.
2. Put the **Presenter** page on the shared screen.
3. Rehearse with one team, then press **Reset** in Admin so every spot is open again.
4. Work through the [event-day checklist](README.md#10-event-day-checklist).

## If something goes wrong

| What you see | What to do |
|---|---|
| No **Admin** tab | The email in `ADMIN_EMAILS` doesn't match the one you're signed in with. Fix it, then [publish again](#4-publish-your-changes). |
| Your changes don't show | Run every step in [Publish your changes](#4-publish-your-changes). Pushing alone doesn't update the live link. |
| You published, but the old session name is still there | You may have edited `session` when that theme shows `title` and `sub`. See [which words players see](#2-add-your-teams-and-sessions). |
| "Script function not found: doGet" | The live link points to an older version. Publish again. |
| "Project file already exists" | You've already created this project. Skip `clasp create`. |
| A message about the Apps Script API | Turn it on in your [Apps Script settings](https://script.google.com/home/usersettings), wait a minute, and try again. |
| A syntax error after editing | A quote mark, comma or bracket is missing. Undo your last edit, or compare the file with the original. An apostrophe inside a name needs a backslash: `'O\'Neil'`. |
| Old picks are still there | Press **Reset** in Admin, or change `STATE_KEY` and publish again. |
| A teammate can't open the game | They need to be signed in with an account from the same organization. |

## Questions or problems

[Open an issue](https://github.com/aphoenixharvey/meeting-session-voting-game/issues). Replies may take a few days. Issues are public, so leave out staff names, emails and keys.
