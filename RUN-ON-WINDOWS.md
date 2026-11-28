# WhereToday? — Run Instructions (Windows PC)

Follow these steps **in order**. Everything happens in one Command Prompt
window unless a step says otherwise. Type each command exactly as written
and press **Enter** after each one. (Any numbering in this document is NOT
part of the commands.)

Already done on this PC (28 Nov 2026): Node.js v26 and Devvit CLI 0.15.6 are
installed, and `devvit login` is connected to **u/Jazzlike-Mood6665**. If you
ever use a different computer, first install Node.js LTS from nodejs.org,
then run `npm install -g devvit` and `devvit login`.

---

## Step 1 — Download the project

1. Open the GitHub repo page for this project in Chrome (the link MasPras
   gives you).
2. Click the green **Code** button → **Download ZIP**.
3. Open the downloaded ZIP and extract it. Inside you will find a folder
   named **devvit-app** — that folder is the project.
4. Move the **devvit-app** folder to a short, simple location, for example:
   `C:\Users\WIN10\wheretoday`
   (Rename it to `wheretoday` if you like; what matters is that the folder
   you end up in contains a file named **devvit.json**.)

## Step 2 — Open Command Prompt inside the project folder

1. Open the project folder in File Explorer.
2. Click in the **address bar** at the top of the Explorer window, type
   `cmd` and press **Enter**. A Command Prompt opens already inside the
   folder.
3. Check you are in the right place — type:

```
dir devvit.json
```

It must list the file. If it says "File Not Found", you are in the wrong
folder — go back to Step 1.4.

## Step 3 — Install the project's packages

```
npm install
```

- This downloads the project's libraries (a few minutes is normal).
- The `--allow-scripts=...` part is needed on this PC: npm here blocks some
  install scripts by default (you saw this warning when Devvit itself was
  installed). This command allows the two scripts this project needs.
- Success looks like: `added ... packages in ...` and the prompt returns.

## Step 4 — Check the Devvit login

```
devvit whoami
```

- It must answer **Jazzlike-Mood6665**.
- If it says you are not logged in, run `devvit login`, press **Enter** when
  it asks, and click **Accept** in the browser page that opens (same as
  before). If a Windows Firewall popup appears for Node.js, click
  **Allow access**.

## Step 5 — Have a test subreddit ready

Playtest needs a subreddit that **you moderate** with **fewer than 200
members**. A fresh one you create just for testing is perfect:

1. On reddit.com, click **Create Community** (in the left sidebar / your
   profile menu).
2. Pick a name, e.g. `wheretodaytest`, type **Private** is fine.
3. Remember the name **without** the `r/` part — you need it in Step 6.

(If you already have such a subreddit, just use its name.)

## Step 6 — Start the playtest

```
devvit playtest wheretodaytest
```

(replace `wheretodaytest` with your subreddit's name if it differs)

- The first run builds and uploads a development version — wait until it
  prints a link to a post in your subreddit and says the playtest is live.
- **Leave this window open.** While playtest runs, every saved change to the
  code is re-uploaded automatically, and logs stream into this window.
- Open the post link: you should see the WhereToday? splash. Tap
  **Play today's round**, drop a pin, lock it in, and check your result and
  the leaderboard appear.
- To stop the playtest later: click into the Command Prompt window and
  press **Ctrl + C**.

## Step 7 — Upload the app (registers the name)

After the playtest looks good, stop it (Ctrl + C) and run:

```
devvit upload
```

- The app is registered as **`wheretoday-game`** (the name `wheretoday` was
  already taken; registered 2026-11-28 via developers.reddit.com/new). The
  account. After it finishes, your app page is:
  `https://developers.reddit.com/apps/wheretoday`
  (the Devpost form will ask for this link.)
- **If** the upload fails saying the name is taken: open `devvit.json` and
  `package.json` in Notepad, change `"wheretoday"` to `"wheretoday-game"`
  in both files (just the `"name"` line), save, and run `devvit upload`
  again. Your app page is then `developers.reddit.com/apps/wheretoday-game`.
- ⚠️ **Do NOT run `devvit publish`.** The hackathon wants the app uploaded
  but NOT published. The uploaded app stays visible only to you and can be
  installed on your small test subreddit — that is exactly what the rules
  ask for.

## Step 8 — Make the demo post for the submission

1. Run the playtest once more (Step 6) **or**, with the app installed on
   your test subreddit, use the subreddit's **••• menu → "Create a new
   WhereToday? post"** (moderator menu added by the app).
2. Keep that post **public and undeleted** until judging ends — the Devpost
   submission links to it.

---

## Troubleshooting

| Problem | Fix |
| --- | --- |
| `devvit` is not recognized | Node/Devvit not installed on this PC — install Node LTS, then `npm install -g devvit` |
| `npm install` warns about blocked install scripts / esbuild fails | The project ships an `.npmrc` with `allow-scripts=esbuild,protobufjs` — make sure that file is in the folder (npm 12 refuses the `--allow-scripts` flag on project installs; the `.npmrc` is the supported route) |
| `devvit whoami` shows nobody / upload says unauthorized | Run `devvit login` and click **Accept** in the browser |
| Playtest refuses the subreddit | It must be a subreddit **you moderate** with **< 200 members**, name typed **without** `r/` |
| Windows Firewall popup for Node.js | Click **Allow access** (the login/playtest callback needs it) |
| Upload says the app name is taken | Rename as described in Step 7 and upload again |
| Something else fails | Leave the window open, note the red error text, and ask MasPras |
