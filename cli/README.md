# Zuhaib Rashid in your terminal

Explore my work from Srinagar, Kashmir. Browse 12 projects, read about my experience, or look through the books, films and tools I keep coming back to.

![Animated tour of the portrait, project browser, link selection and search](media/preview.gif)

[Portfolio](https://www.zuhaibrashid.com) · [Source on GitHub](https://github.com/zuhaib-dev/new-portfolio/tree/main/cli) · [Developer portal](https://www.zuhaibrashid.com/developers) · [npm](https://www.npmjs.com/package/zuhaibrashid)

## Run it

For the version in this checkout, use Node.js 18 or newer and run these commands from the repository root.

```sh
npm ci --prefix cli
node cli/index.js
```

To run the latest **published** version, use `npx zuhaibrashid`. It may differ from the checkout.

The home screen scales from a one-column list to a four-column menu. At 80 × 24 you get the full animated lettering and portrait. A wider terminal gives you more room for project summaries. Use a monospace font with Unicode block and Braille support, or pass `--plain` for text only.

## A quick tour

Press **/** and type **webgl**. Open **Flourish UI** with **Enter**, then press **Tab** to choose a link. Press **Y** to copy its address or **O** to open it. **Esc** takes you back to the same search.

| Key | Action |
| --- | --- |
| Arrows or `h j k l` | Navigate menus or scroll a page |
| Enter | Read the selected entry |
| `/` | Search titles, descriptions, skills and link labels |
| Esc | Go back or leave search |
| Home / End | Jump to the start or end |
| Page Up / Page Down | Move by a screen |
| Tab / Shift+Tab | Select the next or previous link |
| `G` | Read a setup guide from the Flourish UI or Traceora project page |
| `O` / `Y` | Open or copy the selected address. A hidden link is revealed first. |
| `R` | Refresh GitHub or Listening |
| `T` / `M` | Cycle themes or toggle motion |
| Space | Replay the intro at home or scroll down in a reader |
| `?` | Toggle the keyboard guide |
| `Q` / Ctrl+C | Quit outside search or exit from anywhere with Ctrl+C |

## Direct commands

Every section also works without the menu. Run these examples from the repository root.

```sh
node cli/index.js project traceora
node cli/index.js quickstart flourish-ui
node cli/index.js search react webgl
node cli/index.js writing --plain
node cli/index.js projects --json
node cli/index.js --preview --theme light
```

| Explore | Commands |
| --- | --- |
| Profile and availability | `about`, `experience`, `education`, `resume`, `contact` |
| Work and writing | `projects`, `project <slug>`, `quickstart <slug>`, `skills`, `blogs`, `developers` |
| Workspace | `setup`, `terminal`, `gear` |
| Off the keyboard | `books`, `movies` |
| Live activity | `github`, `music` |

`writing`, `links` and `listening` are aliases for `blogs`, `contact` and `music`. Use `--help` for the full command list.

## Output and privacy

- `--preview` prints one frame. `--no-interactive` prints a profile. `--no-clear` keeps the final interactive screen in scrollback.
- `--theme dark`, `--theme light` and `--theme mono` change the palette. `--no-color` and `NO_COLOR` disable styling.
- `--no-motion` skips the intro, transitions and spinner. `NO_MOTION=1` and `CI=1` do the same.
- `--plain` and redirected output skip prompts and styling. `--json` returns the local portfolio snapshot or a single command's result. Unknown project slugs and failed live requests return a nonzero exit status.
- The portrait, project data and search index work offline. Only GitHub and Listening request live data from `www.zuhaibrashid.com`, with an eight-second deadline. `--offline` disables those requests.
- Quickstarts display commands and example code for you to review. Nothing runs automatically.
- Links open only on `O`. Copy uses the system clipboard on `Y`. Linux needs `wl-copy`, `xclip` or `xsel` for clipboard support.

## Refresh the bundled content

The CLI reads two small JSON files in `cli/assets/`. To rebuild them, install the website's dependencies at the repository root, then run the following commands.

```sh
npm run sync --prefix cli
npm test --prefix cli
```

The sync script reads static data from the site with TypeScript and generates six portrait sizes from [profilePic.png](../public/profilePic.png) using Sharp. Review the resulting JSON together with the short bio and contact information in [lib/portfolio.js](lib/portfolio.js). The published CLI runs independently of Next.js, TypeScript and Sharp.

[MIT license](LICENSE) · [zuhaib-dev/new-portfolio](https://github.com/zuhaib-dev/new-portfolio)
