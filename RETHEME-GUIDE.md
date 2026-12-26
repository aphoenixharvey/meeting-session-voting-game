# Retheming the Voting Game

A reusable recipe for turning the seat-claiming game into a new themed game (for example, "Holiday Bake Shop", "Night Market" or "Crossword Night"). Read the [README](README.md) first for how the game plays. For setup and simple changes, use [Start here](START-HERE.md).

## 1. The core idea (keep this part)

- **Teams** (regions, groups, tables) each pick **one session**.
- Every session has a **limited number of spots**. When the spots are gone, it is unavailable.
- When a team locks in, a **marker** (vehicle, token, card) lands at the session and a **hidden facilitator** is revealed. That person is assigned to that team.
- A **host dashboard** announces who goes where.
- An **admin status board** shows progress and what is left.

The game works because the pick is first come, first served and final, and the reveal is a payoff. Keep both when you retheme.

## 2. Map the theme to the parts

Fill this table first. Everything else follows from it.

| Game part | Example theme: Holiday Workshop | Your new theme |
|---|---|---|
| Venue | Workshop tables | e.g. bakery counters, market stalls, crossword grid |
| Session sign | Gold sign with the session title | e.g. chalkboard menu sign |
| Hidden facilitator | Elf with back turned | e.g. baker with back turned, hat and apron |
| Reveal | Elf spins to show face | e.g. baker turns holding a pastry |
| Team marker | Sleigh with team name | e.g. delivery cart or van with the team name |
| Spot placeholder | "Open spot" dashed box | e.g. empty tray or "Open slot" |
| Lock-in button | "Pull up here" | e.g. "Reserve this counter" |
| Reveal message | "<Name> is heading your way!" | e.g. "<Name> is bringing the goods!" |
| Ambient animation | Falling snow | e.g. flour dust, confetti, steam, petals |
| Palette and font | Navy and gold | Choose 2 to 3 colors plus a font |

The original event ran over multiple days, with a different theme each day on the same engine: a workshop, a sweet-treat tree party, a crossword, and a bake shop. The facilitator, marker and animation changed each time; the rules did not.

## 3. Files and where to change things

| File | What it controls | Retheme edits |
|---|---|---|
| `Code.gs` | Data and rules | `REGIONS`, `OPTIONS` (`title`, `sub`, `presenters` or `spots`), `LOOKS` (see section 10), `ADMIN_EMAILS`, `STATE_KEY`, titles and wording |
| `shared.html` | Look and shared drawing code | CSS variables (colors, font), the facilitator drawing function (drawn from a look profile), the team marker function, the table and sign function, the ambient animation function, optional string lights |
| `vote.html` | What each team sees | Kicker and title, intro line, button text, confirm modal wording, success banner |
| `presenter.html` | Host dashboard | Banner wording ("<Name>, you're up!"), "Where to go" labels |
| `regions.html` | Read-only watch screen | Title, captions |
| `status.html` | Admin progress board | Tile labels, section titles |
| `admin.html` | Links and reset | Usually no change |

Most of the theme lives in `shared.html`. The other files are mostly wording. Also change the page title in `doGet()` in `Code.gs`.

## 4. Step by step

1. **Define data** in `Code.gs`: teams, sessions and facilitators. A flat `presenters` list means one facilitator per spot. Use `spots: [['A','B'],['C','D']]` when a spot holds a pair or a group. `sub` is a plain description shown under the themed `title` on the sign.
2. **Change `STATE_KEY`** so this game's claims never collide with another game's.
3. **Set colors and font** in the `:root` CSS variables at the top of `shared.html`. Pick one background, one accent and one cream or text color. Check contrast, especially on the presenter screen.
4. **Redraw the hidden person.** The drawing function returns SVG for a back view and a front view. Keep both views so the flip animation works. Crop chest-up so the person fits behind the table. To make them look like real people, follow section 10.
5. **Redraw the team marker.** It must still show the team name, since that is what identifies the team.
6. **Restyle the table and sign.** Keep the sign at a fixed minimum height so all tables line up.
7. **Swap the ambient animation** (change shapes, speed and colors).
8. **Rewrite wording** in the HTML files (see section 3). Keep sentences short.
9. **Preview locally** (section 6), then deploy.

## 5. Rules that make it work (do not break these)

- **Hide identities until lock-in.** The server only sends a facilitator's name and look to the team that claimed that spot, or to the host screen. Both are `null` until revealed. Do not put names, looks or photos in the page for the front end to hide, or people can peek.
- **Claims are atomic.** `claimSeat()` uses `LockService` so two teams cannot take the last spot.
- **One spot per team, and the choice is final.** Say so clearly in the confirm modal.
- **Assignment order.** The first team to claim a session gets facilitator #1, the second gets #2, and so on.
- **Access.** The web app is set to organization sign-in only. Admins are matched by email. Team links (`?r=<id>`) open only the voting page. Presenter, Teams and Status are open to everyone who is signed in.
- **Layout.** Avoid horizontal scroll. Keep `min-width:0` on grid children. Never reload with `location.href` inside Apps Script, since it shows a blank page. Update state in the page instead.

## 6. Build and deploy

```bash
# one-time: log in and link the project
clasp login
clasp create --type standalone --title "My Voting Game"

# local preview (mocks Apps Script services)
PORT=8791 node preview/server.js
# open http://localhost:8791/?page=vote&r=<team-id>
# simulate a user: add &as=someone@example.com

# publish
clasp push -f
clasp create-deployment --description "first version"
# later updates: reuse the deployment id so the link stays the same
clasp create-deployment --deploymentId <ID> --description "v2"
```

Notes:

- `appsscript.json` needs `"webapp": {"executeAs": "USER_DEPLOYING", "access": "DOMAIN"}`. `clasp create` can overwrite it, so re-check it.
- The first time a new permission is added (like reading the sign-in email), the owner must open the app once and approve it.
- `.claspignore` should exclude `preview/**` and `*.md`.
- **Create and update deployments with clasp, never in the Apps Script editor.** An editor tab that was open on the empty project can save over your pushed files, and a deployment made there pins an old version (the symptom is "Script function not found: doGet"). After every push, run `clasp create-deployment --deploymentId <ID>` so the live link serves the new code.
- To check what is really in the project, run `clasp clone <scriptId>` into an empty scratch folder.

## 7. Prompt template for starting a new theme with Claude

Copy this, fill in the brackets, and give it along with your project folder:

> Use the project in `voting-game` as the base. Create a new themed version called **[name]**.
> **Theme:** [e.g. holiday bake shop]. **Palette:** [colors]. **Font:** [font, fallback].
> **Teams (N):** [list]. **Sessions:** [titles, with facilitators or items per session]. **Max spots per session:** [n].
> **Hidden person:** [who, what they wear, how they reveal]. **Appearance details:** [see section 10]. **Team marker:** [what]. **Ambient animation:** [what].
> **Button and message wording:** [lock-in button, reveal message, banner].
> **Admins:** [emails]. Keep the same rules: hidden identities until lock-in, atomic claims, one spot per team, organization-only sign-in, team links open voting only.
> Preview locally first, then show me before deploying.

## 8. Theme ideas

- **Holiday bake shop:** bakers with backs turned, delivery carts, flour dust.
- **Night market:** vendors behind stalls, lanterns, drifting sparks.
- **Space station docking:** crew in suits, shuttles docking at bays, drifting stars.
- **Film festival:** directors behind screening-room doors, limos pulling up, spotlights.
- **Garden party:** hosts at tea tables, picnic carts, falling petals.
- **Crossword night:** solvers at clue tables, word tiles placed on a grid.

## 9. Content checklist before launch

- [ ] Team names and session titles are final.
- [ ] Facilitator lists have no accidental overlap between sessions.
- [ ] Spot counts match the real room capacity, and total spots are at least the number of teams.
- [ ] Admin emails are correct.
- [ ] Wording is short and mentions the real session length.
- [ ] Tested one lock-in end to end, then used Reset in Admin.
- [ ] Team links posted in the right rooms.
- [ ] If you use look profiles (section 10), a few facilitators have confirmed they recognize themselves.

## 10. Making facilitators look like the real people (optional)

The hidden person can be a cartoon version of each real facilitator. The approach that worked: **draw them from small appearance profiles, not from image files.** One drawing function takes a profile and returns the same styled character with that person's features. That keeps every character in one consistent style, needs no images to host, and the face cannot leak early.

### How it works

- `LOOKS` in `Code.gs` maps each facilitator name to a profile. Names must match the names in `OPTIONS` exactly.
- `getState()` attaches `look` to a facilitator only when that name is revealed to the viewer (the claiming team, or the host screen). Otherwise `look` is `null`, the same as the name.
- The drawing function in `shared.html` draws the back and front views from the profile. With no profile it draws a generic look, so a facilitator without an entry still works.
- The back view uses the profile too once it is revealed, so hair and hat match when the character spins around. Before that, everyone sees a generic back.

### Profile fields

| Field | Values | Notes |
|---|---|---|
| `c` | 0 to 4 | Outfit and hat color. Vary it so neighbors differ. |
| `skin` | hex | Pick from the reference photo, then check it beside the others. |
| `hair` | hex | Hair color. |
| `style` | `short`, `pulled`, `mid`, `long`, `wavy`, `braids` | Overall hair shape. |
| `len` | `bob`, `mid`, `long` | Length for the long styles. Default is long. |
| `bangs` | true | A full fringe. |
| `glasses` | `{ t: 'round' or 'square', c: hex, w: line width }` | Thin wire is about 1.4, thick frames about 2.8. |
| `beard` | hex | Full beard color. |
| `ear` | `stud`, `hoop`, `statement`, `drop` | `drop` also takes `earc` for the color. |
| `lip` | hex | Lipstick, if it is a defining feature. |

Capture only what makes someone recognizable: skin tone, hair color and style, glasses, beard, a standout earring or lipstick. Clothes come from the outfit palette. Add a new field in the drawing function if a feature is missing.

### Workflow

1. **Collect one reference photo per facilitator, with their consent.** Name files clearly.
2. **Shrink them for viewing** (macOS example): `sips -s format jpeg -Z 480 "in.jpg" --out "out.jpg"`, then look at each one.
3. **Write a profile per person** in `LOOKS`.
4. **Render a gallery in the local preview** with front and back for everyone, and compare to the photos. Tune colors and styles.
5. **Test the reveal and the hiding.** Claim a spot and confirm the claiming team and the host screen get the look, and another team sees none.
6. **Ask a few facilitators whether they recognize themselves.** Faces are the loosest part, and edits take minutes.
7. **Push and update the deployment** (section 6).

### Privacy

- Reference photos stay on the local machine. Do not store them in the app or the page. The app holds only appearance settings such as hair color and glasses.
- Check that running staff photos through any outside illustration tool is allowed before you do it.

### If you want hand-drawn illustrations instead

Treat them like names: the server sends a facilitator's art only on reveal, not as files in the page. Use one front-view image per person (transparent PNG or SVG, same canvas size, chest-up), keep the back view generic, and fall back to the generated look for anyone without art. Consistency of style matters more than likeness, so use one artist or one tool for the whole set.

## 11. Modeling session structure changes

Keep your agenda sheet or document as the source of truth. Each row is a **station** (session); each facilitator is a **spot**, unless two or more share a spot.

| Page order | Option | Themed title | Spots |
|---|---|---|---|
| 1 | o1 | Themed title 1 | 2 (solo facilitators) |
| 2 | o2 | Themed title 2 | 3 (solo facilitators) |
| 3 | o3 | Themed title 3 | 2 pairs |
| 4 | o4 | Themed title 4 (widest, last, full row) | 3 pairs |

How to model changes:

- **Solo facilitators:** list them in `presenters: [...]`. One name = one spot.
- **Pairs or groups:** use `spots: [['A','B'],['C','D']]`. One inner array = one spot.
- **Widest station last** so it can span the row. A station with more than 4 facilitators gets the full-width style.
- **Every name in `OPTIONS` needs a matching `LOOKS` key** (section 10). Remove the `LOOKS` entry when someone leaves.
- **Agendas change late.** Re-read the source before each deploy and recount spots against the number of teams.
- **Do not change option ids once claims exist.** Use Reset in Admin after any structural change.

---

<sub>By Phoenix Harvey. This guide is licensed under [CC BY 4.0](LICENSE-docs). The code is [MIT](LICENSE).</sub>
