---
name: video-to-skill
description: Turn a video (TikTok, YouTube, Instagram reel, or a local .mp4) into a reusable Claude Code skill. Use when the user shares a video or video link and says "build this skill", "make a skill from this video", "teach Claude this", or wants an agent that does what a tutorial video shows.
---

# Video to Skill

Watch a video, build an evidence-based timeline of what it shows and says, then
distill that into a working `SKILL.md` (plus any helper scripts) that Claude
can reuse.

It follows a three-part method:
1. **See the video**: frames plus a transcript, all timestamped.
2. **Understand it**: merge the frames and transcript into one timeline using the
   analysis framework below.
3. **Turn it into a skill**: write the skill from the timeline, not from guesses.

## Step 1: Get the video

- **Local file** (an upload or a path): use it directly.
- **URL**: run `scripts/extract.sh <url> <outdir>`. It downloads the video
  with `yt-dlp` if that's installed. TikTok and Instagram are often blocked or
  need a login. If the download fails, ask the user to upload the .mp4 file and
  don't guess at the content.
- If the `/watch` plugin (`bradautomates/claude-video`) is installed, you can
  use `/watch <url>` instead. Its output (timestamped frames plus transcript)
  works with Step 3 unchanged.

## Step 2: Extract frames and transcript

```bash
bash .claude/skills/video-to-skill/scripts/extract.sh <video-file-or-url> <outdir> [seconds-between-frames]
```

The script writes:
- `<outdir>/frames/t0000.jpg …`: one frame every N seconds (default 1), named by
  the second it was taken at.
- `<outdir>/sheets/sheet01.jpg …`: contact sheets of 12 frames each (6×2, in
  reading order). Read these first; they're the cheapest way to see the whole
  video.
- `<outdir>/transcript.txt`: a timestamped transcript, if a speech-to-text
  backend works (see below).

Transcript backends, tried in order:
1. `faster-whisper` (local; needs its model download to be reachable).
2. The Gemini API, if `GEMINI_API_KEY` is set (free key from Google AI Studio →
   API Keys). Gemini understands video natively, so it's the most reliable
   option for YouTube links.
3. Neither works: say so, then read the **burned-in captions** from the
   contact sheets. Most short-form videos have them. Treat that as a partial
   transcript and mark the gaps.

Read every contact sheet. Zoom in on single frames in `frames/` wherever there's
text on screen (code, READMEs, commands, notes, settings screens). Copy those
exactly, since they're often the most important content.

## Step 3: Analyze the video with this framework

Apply this prompt to the frames and transcript:

> You're ingesting a /watch output: a set of timestamped frames plus a
> timestamped transcript of one video. Treat frames as what was seen and
> transcript as what was said, and merge them into a single timeline before
> drawing any conclusion. Build that timeline as beats (timestamp, what's on
> screen, what's spoken, what changed since the last beat), then read across it
> for structure: how it opens, how it holds attention, where it turns, how it
> closes. Report only what the frames or transcript actually show, marking
> anything inferred as inference and anything the sampling could have missed as
> a gap. Finish with the three highest-signal observations and cite timestamps
> for each.

Write the timeline to `<outdir>/timeline.md`. Keep it: it's the evidence the
skill is built from.

## Step 4: Distill the skill

From the timeline, pull out:
- **Goal**: what the video teaches someone to do or produce.
- **Inputs**: what the person starts with (files, links, accounts, API keys).
- **Steps**: the concrete procedure, in order, with exact commands, prompts,
  settings and URLs shown on screen. Cite timestamps.
- **Rules and taste**: the tone, format, constraints and "do / don't" guidance
  the creator gives.
- **Output**: what "done" looks like.
- **Gaps**: anything the video skips or that the sampling missed. Ask the
  user about any gap that blocks the skill; otherwise pick a sensible default
  and note it.

Then write the skill:
- Path: `.claude/skills/<kebab-case-name>/SKILL.md` in the current repo, or
  `~/.claude/skills/<name>/SKILL.md` if the user wants it everywhere.
- Frontmatter: `name` (kebab-case) and a `description` that says **what it does
  and when to use it**, including the phrases a user would actually type. The
  description is what makes Claude pick up the skill, so make it specific.
- Body: imperative, step-by-step instructions; exact commands and prompts in
  code blocks or quotes; the rules; the output format. Keep it under ~300 lines,
  and move long references or scripts into files next to `SKILL.md`.
- Don't put secrets in the skill. Refer to env vars (e.g. `GEMINI_API_KEY`).
- Don't copy third-party code into the skill. Link to it, or give the install
  command shown in the video.

## Step 5: Check it and hand it over

- Re-read the new skill as if you'd never seen the video: could you follow it?
- If it has scripts, run them once on a small input.
- Tell the user: the skill's name and path, what it does, how to trigger it,
  any setup it needs (plugins, API keys), and the gaps you filled with defaults.
