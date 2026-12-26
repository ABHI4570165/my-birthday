# Happy Birthday, Pallavi

A simple one-page birthday website: an opening portrait, a photo gallery and a song.
Next.js 15 · TypeScript · Tailwind CSS · Framer Motion.

## Run locally

Install Node.js 20 or newer, open a terminal in this folder, then:

    npm install
    npm run dev        # open http://localhost:3007

## Change things

| What | Where |
|---|---|
| Photos | `public/photos/01.jpg` … `16.jpg` (01 is the opening portrait). Originals are in `Photos/`. To add or remove photos, change the count `16` in `src/components/Birthday.tsx` |
| Song | `public/music/song.mp3` (if you swap the song, change or remove `LOOP_END` in `src/components/Birthday.tsx`) |
| Words and colours | `src/components/Birthday.tsx`, `tailwind.config.ts` |

## Deploy on Vercel

Push the folder to a GitHub repository (private is recommended), then on vercel.com: **Add New → Project** →
import the repository → **Deploy**. No environment variables are needed.

Anyone with the link can see the photos (search engines are asked not to index the page).
