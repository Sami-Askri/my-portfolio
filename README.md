# Sami Askri – Portfolio

Source of [samiaskri.com](https://samiaskri.com): a software and AI engineer's portfolio, in English and French.

## What's on the site

- **A neural network you can click.** Each ringed neuron in the 3D hero is a project; clicking one flies into it.
- **Live 3D everywhere.** Projects, agent concepts, networks and stack each have their own scene, most of them on the home page.
- **3D lab** at `/lab`: 43 scenes, filterable, with a full-screen viewer you can turn. `/lab#mcp` links straight to one.
- **Results, with the caveats.** RL agents compared with the baseline they have to beat, with the fine print next to the number.
- **One page per project**, each with a short animation of how it works.
- **An assistant**: a small 3D robot that holds up a sign, and opens a chat that knows the projects and services. Answers come from Claude; without an API key it falls back to short written answers.
- **An MCP server** at `/api/mcp`, so the portfolio can be plugged into Claude or any MCP client.
- **French version** at `/fr`, with a language switch on every page.
- **Work with me** at `/work-with-me`: a freelance page, unlisted and not indexed for now.

## Stack

Next.js (App Router; static pages plus two API routes), React, TypeScript, Three.js, plain CSS, the Claude API and the MCP SDK. Biome for lint and formatting. Vercel Analytics.

## Where things live

| Path | What |
|---|---|
| `src/content/site.ts` | All English content: projects, results, stack, contact |
| `src/content/i18n.ts` | French text and interface strings |
| `src/content/services.ts` | Services, process and FAQ, shared by `/work-with-me`, the assistant and the MCP server |
| `src/components/Assistant.tsx` | The assistant: sign texts, chat panel |
| `src/lib/networkScene.ts` | The neural network hero |
| `src/lib/mascotScene.ts` | The 3D robot and its moves (loaded on demand) |
| `src/lib/assistant/` | What the assistant knows, its written fallback answers, and rate limits |
| `src/app/api/` | `chat` (the assistant) and `mcp` (the MCP server) |
| `src/lib/stage.ts` | Runs every 3D scene with one WebGL context, and slows down gracefully |
| `src/lab/` | The scenes themselves; `bot.js` is the robot, `kit.js` the shared light and materials |
| `src/content/scenes.ts` | Name, colour and file of each scene |
| `src/content/showcase.ts` | Which scene stands for which project, concept or tool |
| `public/scenes/` | One still per scene, shown until it runs live and under reduced motion |
| `src/lib/explainers.ts` | The eleven project animations (canvas) |
| `src/components/` | Page sections |
| `src/app/` | Routes, metadata, sitemap, share images |

To add a project: add it to `PROJECTS` in `site.ts`, its French text in `i18n.ts`, an icon in `Icon.tsx`, and an animation in `explainers.ts`. Give it a scene in `showcase.ts`; the hero has room for eleven (`SLOTS` in `networkScene.ts`). The order of `PROJECTS` is the order on the page.

Demo videos live in `public/demos/`, with their chapters in `src/content/demos.ts`. They are recorded from the real apps with the scripts in `../demos`.

## The assistant

Set these where the site is hosted (Vercel: Settings, Environment Variables):

| Variable | |
|---|---|
| `ANTHROPIC_API_KEY` | Turns on live answers. Without it, visitors get the written ones. |
| `ASSISTANT_MODEL` | Optional. Defaults to `claude-opus-5-5`; `claude-haiku-5-5` is much cheaper. |

The rate limits in `src/lib/assistant/limits.ts` are per server instance, so also set a monthly spend limit in the Claude Console.

To use the MCP server from Claude Code (once deployed):

```bash
claude mcp add --transport http sami-askri https://samiaskri.com/api/mcp
```

It is read-only and has four tools: `search_projects`, `get_project`, `get_services` and `get_profile`.

## Run it

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build
npm run lint     # Biome
```

## Deployment

Deployed on Vercel from `main`.
