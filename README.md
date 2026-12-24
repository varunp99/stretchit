# stretch it

A website for finding a stretch for a muscle. Rotate a 3D body, point at a muscle, and click to open its stretch.

## Run it

    npm install
    npm run dev

Open http://127.0.0.1:5173. For written descriptions in "Not the right muscle?", put a Claude API key in `.env` (see `.env.example`). Without a key, the direction buttons and simple phrases such as "deeper" still work.

## Commands

| Command | What it does |
| --- | --- |
| `npm run build:pages` | Builds the version for GitHub Pages into `dist-pages` |
| `npm test` | Checks the catalogue, left/right logic and answer filtering |
| `npm run eval` | Scores the prompt on 30 descriptions with known answers. Uses the API key, one paid request each |
| `npm run check-links` | Confirms that sources and videos still exist |
| `npm run model` | Rebuilds the 3D model from `assets-src/z-anatomy/*.fbx` (75 MB, not in the repository; get them from Z-Anatomy) |

## Publish it on GitHub Pages

1. Put this folder in a GitHub repository, on a branch called `main`. On a free account the repository has to be public.
2. In the repository, open Settings > Pages and set Source to "GitHub Actions".
3. Push to `main`, or run "Publish site" from the Actions tab. The site appears at `https://<account>.github.io/<repository>/`.

Every later push to `main` runs the tests and publishes again.

The published site has no server, so "Not the right muscle?" matches direction words and buttons in the browser and never calls Claude. Do not put an API key in the site's code: visitors could copy it. `.env` is ignored by git.

## Where things are

- `shared/muscles.ts`: every muscle, its layer, and which stretch it uses
- `shared/stretches.ts`: steps, tips, video and sources
- `shared/female.ts`: the "For women" notes and their sources
- `src/body/moves.ts`: the animated stretches, written for the right side and mirrored for the left
- `src/body/pose.ts`: turns a pose into joint positions
- `src/body/props.ts`: the mat, walls, door frames and chairs
- `src/pips.ts`: the timer sounds
- `src/body/model.ts`: loads the body and reshapes it for the female version
- `scripts/rig.ts`: joints, how each muscle follows them, and the breast tissue
- `shared/spatial.ts`: which muscles are near a click, and in which direction on screen
- `shared/locate.ts`: matching by position, without Claude
- `server/prompt.ts`: the prompt sent to Claude
- `scripts/eval-refine.ts`: the prompt test cases

To add a stretch, add it to `shared/stretches.ts`, then change the muscle's status in `shared/muscles.ts` from `planned()` to `ready('your-stretch-id')`. To animate it, add an entry with the same id to `src/body/moves.ts`.

## Credits

The 3D model is adapted from Z-Anatomy (CC BY-SA 4.0) and BodyParts3D, The Database Center for Life Science (CC BY-SA 2.1 Japan). See `public/models/LICENSE.txt`. The site gives general information, not medical advice.
