# Zuhaib Rashid in your terminal

Explore my work from Srinagar, Kashmir. Browse 12 projects, read about my experience, or look through the books, films and tools I keep coming back to.

![Animated tour of Zuhaib's portrait, projects, command palette, timeline and recruiter brief](https://raw.githubusercontent.com/zuhaib-dev/new-portfolio/main/cli/media/preview.gif)

[Portfolio](https://www.zuhaibrashid.com) · [Source on GitHub](https://github.com/zuhaib-dev/new-portfolio/tree/main/cli) · [Developer portal](https://www.zuhaibrashid.com/developers) · [npm](https://www.npmjs.com/package/zuhaibrashid)

## Run it

Use Node.js 18 or newer. Run the latest published version with `npx zuhaibrashid`. To try the current checkout, run these commands from the repository root.

```sh
npm ci --prefix cli
node cli/index.js
```

The home screen scales from a one-column list to a four-column menu. At 80 × 24 you get the full animated lettering and portrait. A wider terminal gives you more room for project summaries. Use a monospace font with Unicode block and Braille support, or pass `--plain` for text only.

## A quick tour

Press **R** at home for the recruiter brief, with experience, two featured projects and my résumé PDF. Select **Experience** for a timeline of roles, then press **Enter** on a milestone to read about the work.

Press **/** and type **traceora npm**. **Enter** opens Traceora with its npm link selected. **Y** copies the address and **O** opens it. **Esc** takes you back to the same search. Try `nodejs`, `next.js`, `quickstart` or a shortened name like `trcr`.

Press **Ctrl+K** and type **theme** to preview palettes, **motion** to toggle animations, or **traceora stats** to open a live panel. For a surprise, search for the sound a cat makes or the top of a mountain.

| Key | Action |
| --- | --- |
| Arrows or `h j k l` | Navigate menus or scroll a page |
| Enter | Read the selected entry |
| `/` / Ctrl+K | Search content or open the command palette |
| Esc | Go back or leave search |
| Home / End | Jump to the start or end |
| Page Up / Page Down | Move by a screen |
| Tab / Shift+Tab | Select the next or previous link |
| `G` | Read a setup guide from the Flourish UI or Traceora project page |
| `O` / `Y` | Open or copy the selected address. A hidden link is revealed first. |
| `S` | Show live stats from a project page |
| `R` | Open the recruiter brief at home or refresh a live panel |
| `T` / `M` | Cycle themes or toggle motion |
| Space | Replay the intro at home or scroll down in a reader |
| `?` | Toggle the keyboard guide |
| `Q` / Ctrl+C | Show the farewell outside search or exit immediately with Ctrl+C. Any key skips the farewell. |

## Direct commands

Every section also works without the menu. Run these examples from the repository root.

```sh
node cli/index.js project traceora
node cli/index.js recruiter
node cli/index.js stats traceora --json
node cli/index.js search linkedin --json
node cli/index.js quickstart flourish-ui
node cli/index.js search react webgl
node cli/index.js writing --plain
node cli/index.js projects --json
node cli/index.js --preview --theme tokyo-night
```

| Explore | Commands |
| --- | --- |
| Profile and availability | `about`, `experience`, `education`, `resume`, `recruiter`, `contact` |
| Work and writing | `projects`, `project <slug>`, `quickstart <slug>`, `skills`, `blogs`, `developers` |
| Workspace | `setup`, `terminal`, `gear` |
| Off the keyboard | `books`, `movies` |
| Live activity | `github`, `music`, `stats <slug>` |

`writing`, `links` and `listening` are aliases for `blogs`, `contact` and `music`. Use `--help` for the full command list.

## Output and privacy

- `--preview` prints one frame. `--no-interactive` prints a profile. `--no-clear` keeps the final interactive screen in scrollback.
- Choose `--theme dark`, `light`, `tokyo-night`, `catppuccin`, `dracula` or `mono`. The three additional color palettes look best in a true-color terminal. `--no-color` and `NO_COLOR` disable styling.
- `--no-motion` skips the intro, transitions, spinner and farewell. `NO_MOTION=1` and `CI=1` do the same.
- `--plain` and redirected output skip prompts and styling. `--json` returns the local portfolio snapshot or a single command's result. Unknown project slugs and failed live requests return a nonzero exit status.
- The portrait, projects, guides, recruiter brief and search work offline. Live requests run only when you open or refresh a live panel. Each has an eight-second deadline. `--offline` skips all of them.
- GitHub totals and Listening use `www.zuhaibrashid.com` with `zuhaib-dev.vercel.app` as a fallback for network or server failures. Listening shows the current or last Spotify track, with ListenBrainz as a fallback.
- Project stats request stars from `api.github.com` and last week's downloads from `api.npmjs.org` for projects with a published package. A missing metric is shown as unavailable. Zero is a valid count.
- Quickstarts display commands and example code for you to review. Nothing runs automatically.
- Links open only on `O`. Copy uses the system clipboard on `Y`. Linux needs `wl-copy`, `xclip` or `xsel` for clipboard support.

## Refresh the bundled content

The CLI reads two small JSON files in `cli/assets/`. To rebuild them, install the website's dependencies at the repository root, then run the following commands.

```sh
npm run sync --prefix cli
npm test --prefix cli
```

The sync script reads static data from the site with TypeScript and generates six portrait sizes from [profilePic.png](https://github.com/zuhaib-dev/new-portfolio/blob/main/public/profilePic.png) using Sharp. Review the resulting JSON together with the short bio and contact information in [lib/portfolio.js](https://github.com/zuhaib-dev/new-portfolio/blob/main/cli/lib/portfolio.js). The published CLI runs independently of Next.js, TypeScript and Sharp.

[MIT license](https://github.com/zuhaib-dev/new-portfolio/blob/main/cli/LICENSE) · [zuhaib-dev/new-portfolio](https://github.com/zuhaib-dev/new-portfolio)
