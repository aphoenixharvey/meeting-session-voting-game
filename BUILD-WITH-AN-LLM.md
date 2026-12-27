# Customize the game with an AI chat

Use this if you don't code. An AI chat tool (an LLM such as Claude) asks you about your event, then tells you exactly what to find and what to paste. You make the edits and publish.

## Before you start

1. Follow step 1 of [Start here](START-HERE.md#1-put-the-example-live) to get the example working.
2. Make changes only in your `my-voting-game` copy. The original folder is your backup.
3. Have your teams, sessions and facilitators ready.
4. Use "Facilitator 1", "Facilitator 2" and so on if your organization restricts what you can share with AI tools. Add real names to `Code.gs` yourself.

## Make it yours

1. Open a new chat. Attach `Code.gs` and every `.html` file from `my-voting-game`. If a file won't attach, paste in its contents and say which file it is. **Before you share `Code.gs`, change the admin email and `ADMIN_KEY` back to their placeholder text** if you have edited them.
2. Copy the prompt below, paste it into the same chat, and send.
3. Answer the questions.
4. Open each file in a plain text editor. Find the old text, paste the new text over it, and save.
5. Put your admin email back in `ADMIN_EMAILS`. To use the backup key, set `ADMIN_KEY` to your own random text. Never paste either one into the chat.
6. [Publish your changes](START-HERE.md#4-publish-your-changes).
7. Open a team link, lock in a pick, check the reveal, then select **Reset** in **Admin**.

## The prompt

```text
Help me customize the attached Google Apps Script game. Teams each claim a breakout session, and each pick reveals a hidden facilitator. I may have no coding experience, so use plain language.

FIRST
Read every attached file. Tell me if a file seems to be missing. Do not guess at code you can't see.

THEN ASK ME, ONE QUESTION AT A TIME
1. What is the event name and day?
2. What are the team names?
3. What are the sessions, with a one-sentence description of each?
4. Who facilitates each session, and do any of them share a spot?
5. How long is each session?
6. What theme do I want? Offer to keep the current one.

CHECK BEFORE EDITING
- There must be at least as many spots as teams.
- In OPTIONS, each name in "presenters" is its own spot. When people share one spot, use "spots" instead, for example:
  spots: [['Facilitator 1', 'Facilitator 2'], ['Facilitator 3', 'Facilitator 4']]
- If there aren't enough spots, stop and help me fix it.
- Show me a summary of teams, sessions and spots. Wait for my approval.

EDITING RULES
- In Code.gs, change only REGIONS, OPTIONS, LOOKS, STATE_KEY, GAME_TITLE (if it exists) and theme wording, including the page title in doGet.
- Give STATE_KEY a new value so old picks don't carry over.
- Give every team a unique id using lowercase letters and hyphens.
- Give every session a unique id and num.
- Names in LOOKS must match the facilitator names in OPTIONS exactly. Remove entries that no longer match.
- Check which of "session", "title" and "sub" the screens show, and put the names players need in the ones they see.
- Do not ask for or change admin emails or ADMIN_KEY.
- In the .html files, change only visible wording and theme colors.
- Do not change how the game works, rename functions or files, or add libraries.
- Keep picks final and facilitators hidden until a team picks.
- Keep color contrast at WCAG AA (4.5:1 or higher for text), and keep all accessibility labels.
- Keep the copyright and license lines.

HOW TO GIVE ME THE CHANGES
- Work through one file at a time, and wait for me to say "next".
- For each change, name the file, show the exact old text to find, then the complete new text to paste.
- Use straight quote marks. Never shorten code with "..." or "rest stays the same".
- Finish with a list of every change and what I should test.
```

## If something goes wrong

Paste this into the same chat, with your error message at the end:

```text
I made your changes and got the error below. Explain the cause in plain language, then give me the smallest fix, with the exact text to find and replace.

ERROR:
```

If you're still stuck, copy the original file back into your folder and start again. [Start here](START-HERE.md#if-something-goes-wrong) lists common problems.
