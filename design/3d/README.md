# 3D models behind the scroll films

The home page does not run 3D in the browser. The speaker and the headphones are
modelled here with three.js and rendered once into sprite sheets.

After changing a model or a pose, render everything again:

```sh
npx esbuild design/3d/bake.ts --bundle --minify --outfile=bake-out/bake.js
node design/3d/bake.mjs bake-out/bake.js bake-out/raw
python design/3d/pack.py bake-out/raw public/assets/film src/lib/film/sprites
```

- `bake.mjs` needs Chrome (set `CHROME` if it is not in the default folder). A third
  argument renders only the pictures whose name matches, e.g. `'^phones-w'`.
- `pack.py` needs Pillow.
- Poses shared by the baker and the player: `src/lib/film/speakerPose.ts` and `headphonesPose.ts`.
- Delete `bake-out` when done.

## The flash sale watch

`watch.ts` renders one picture. The timer on its screen is HTML (`src/components/home/flash`).

```sh
npx esbuild design/3d/watch.ts --bundle --minify --outfile=bake-out/watch.js
node design/3d/bake.mjs bake-out/watch.js bake-out/raw
```

Then halve `bake-out/raw/watch.png` to 650 x 1310 and save it as `public/assets/film/watch.webp`.
