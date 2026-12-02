# This fork

A personal fork of [Mastershort/neonplan3d](https://github.com/Mastershort/neonplan3d), used for one flat.
NeonPlan 3D is the work of Mastershort and is MIT licensed; the licence and copyright notice stay as they are.
If you want NeonPlan 3D for your own home, install the original and buy the add-ons you use – that pays for its development.

## What is different

| Change | Where |
| --- | --- |
| **Local packs**: a pack nobody signed imports like a signed one – the bare pack source of [docs/packs.md](docs/packs.md) or a `{"payload": …}` file. Signed packs are checked exactly as before (signature, binding to an installation). | `custom_components/neonplan3d/packs.py` (`ALLOW_LOCAL_PACKS`, `_local_payload`) |
| **Built-in pack `fork.unlocked`**: switches on the Pro features whose code is in this repository. It is added when the packs load, is not part of a backup, and comes back after a restart if removed. | `packs.py` (`builtin_pack`, `with_builtin`), `storage.py`, `websocket.py` |
| **Installs from the branch**: HACS takes `custom_components/neonplan3d` from the repository, no release zip. | `hacs.json` |

| **Live parts that rise (`"kind": "lift"`)**: a pack part bound to a slot rises with its entity's position by `amount` (a share of the item's height) – a standing desk's top follows its cover. | `frontend/src/live-parts.ts`, `frontend/src/viewer/viewer3d.ts`, `packs.py` |
| **Live parts draw and take taps on their own**: a live part keeps the frames coming while it moves, and a tap on it opens its item. | `frontend/src/viewer/viewer3d.ts` |
| **Desk panel**: a cover whose device also brings a height in cm and position buttons (sit, stand, presets) opens as a desk – the height in the middle, up / down / stop, the positions as buttons, a slider over the desk's range. Its icons are [Lucide](https://lucide.dev) (ISC). | `frontend/src/desk.ts`, `frontend/src/lucide.ts`, `frontend/src/components/quick-menu.ts` |
| **Riding along (`"kind": "ride"`) and light-coloured glow**: an item standing on a surface that rises (a monitor on a standing desk) is carried by it when its parts are live ones – `ride` makes a part live without a behaviour of its own. A glowing part takes its light's RGB colour. | `frontend/src/live-parts.ts`, `frontend/src/viewer/viewer3d.ts`, `packs.py` |

The packs of this flat live in [`packs/`](packs/) (no entities, no floor plan – only furniture shapes).

Not unlocked: features whose living part is a module the shop delivers (`frames`), and the furniture that comes
inside bought packs. Neither is in the repository.

## Your own furniture

1. Write a pack as described in [docs/packs.md](docs/packs.md) (a JSON file with `"format": "fp3dpack"`), give it an id of
   your own such as `antek.flat`.
2. Import it: Editor → **Furniture** → **Import furniture pack …**, or over the WebSocket API with
   `{"type": "neonplan3d/packs/import", "pack": "<the JSON as text>"}`.
3. Importing the same id again replaces the pack; raise `release` when you change it.

## Keeping up with the original

```
git remote add upstream https://github.com/Mastershort/neonplan3d.git
git fetch upstream && git merge upstream/main
```

The fork's changes are small and marked with `fork:` comments, so merges rarely conflict. After a change to
`frontend/src`, run `npm run build` in `frontend/` – the bundles in `custom_components/neonplan3d/frontend/` are committed.
