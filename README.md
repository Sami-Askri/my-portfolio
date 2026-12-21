# Sami Askri – Portfolio

Source of [samiaskri.com](https://samiaskri.com): a software and AI engineer's portfolio, in English and French.

## What's on the site

- **A 3D neural network hero.** Each ringed neuron is a project; click one and the camera dives in and opens it.
- **Results, with the caveats.** RL agents compared with the baseline they have to beat, with the fine print next to the number.
- **One page per project**, each with a short animation of how it works.
- **Ask this portfolio**: a scripted agent that answers from the site's own content and shows each "tool call". No model, no API key.
- **French version** at `/fr`, with a language switch on every page.
- **Work with me** at `/work-with-me`: a freelance page, unlisted and not indexed for now.

## Stack

Next.js (App Router, fully static), React, TypeScript, Three.js, plain CSS. Biome for lint and formatting. Vercel Analytics.

## Where things live

| Path | What |
|---|---|
| `src/content/site.ts` | All English content: projects, results, stack, contact |
| `src/content/i18n.ts` | French text and interface strings |
| `src/lib/networkScene.ts` | The 3D network (loaded on demand) |
| `src/lib/explainers.ts` | The nine project animations (canvas) |
| `src/components/` | Page sections |
| `src/app/` | Routes, metadata, sitemap, share images |

To add a project: add it to `PROJECTS` in `site.ts`, its French text in `i18n.ts`, an icon in `Icon.tsx`, and an animation in `explainers.ts`. The hero network has room for nine project neurons.

## Run it

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build
npm run lint     # Biome
```

## Deployment

Deployed on Vercel from `main`.
