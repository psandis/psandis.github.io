# psandis.github.io

[![Deploy](https://img.shields.io/github/deployments/psandis/psandis.github.io/github-pages?label=deploy&style=flat-square)](https://psandis.github.io)
[![Version](https://img.shields.io/badge/version-1.0.2-blue?style=flat-square)](https://github.com/psandis/psandis.github.io/releases)

Personal portfolio site for Petri Sandholm, engineering manager and builder in telecom, banking, and large-scale platforms.

<p align="center">
  <img src="public/projects/psandis.github.io.png" alt="psandis.github.io" width="600">
</p>

## What It Is

An interactive portfolio. Projects are fetched live from the GitHub API and shown as cards that can be browsed in three views. A built-in terminal offers a keyboard way around the same projects.

## Tech Stack

- React 19 + TypeScript
- Vite
- CSS 3D transforms for the card views
- Framer Motion (animations)
- Tailwind CSS
- Lucide React (icons)
- GitHub API (live project data)
- Bricolage Grotesque and JetBrains Mono, served from the site itself

## Features

- Three views: `Orbit` and `Stack` glide with drag, flick, wheel and arrow keys, `List` shows everything with a search
- Cards that lean towards the pointer, with a glow in the project's colour
- The most recently pushed repository first, straight from GitHub. This site and the profile page are placed last
- To keep a repository on top, give it the topic `featured` on GitHub
- A badge and a direct link on projects that can be tried in the browser
- A slideshow of the newest projects, from `Play tour` or the terminal command `tour`
- `Shuffle` spins the cards and stops on a project outside the newest ones
- On a wide screen the terminal can be docked to the right or the bottom
- Pictures from the repository itself, and a cover drawn from the name when there is none
- A terminal, opened with `Cmd+K` or `Ctrl+K`, with Tab completion and history
- An opening animation that any click or key passes
- Layouts for computers, tablets and phones, and less motion when the device asks for it

## Terminal Commands

| Command | Does |
| --- | --- |
| `tour` | Plays a slideshow of the newest projects |
| `shuffle` | Spins the cards to a random project |
| `view <name>` | Switches to `orbit`, `stack` or `list` |
| `projects` | Lists all projects, newest first. A line can be clicked |
| `open <name>` | Shows a project, for example `open runbook` |
| `demo <name>` | Opens its live demo |
| `info <name>` | Describes it in the terminal |
| `about`, `whoami`, `skills`, `contact` | About the author |
| `resume`, `open github`, `open linkedin` | Opens the page |
| `help`, `ls`, `date`, `clear`, `exit` | The usual |

## Configuration

| File | Holds |
| --- | --- |
| `src/data/terminal.json` | The texts and skills the terminal shows, and the links |
| `src/data/tour.json` | How many of the newest projects the tour shows, seconds per slide and own words for a project |
| `assets/screenshot.png` in a repository | The picture of that project, taken straight from GitHub |
| `public/projects/<repository>.png` | A picture on this site, used before the repository's own. The list is read when the site is built |
| `public/slides/<repository>.jpg` | A large picture for the slideshow, about 1500 pixels wide |

## Storage

The site stores nothing in the browser. Project data comes from the public GitHub API, which limits how often one address may ask.

## File Structure

```
psandis.github.io/
├── public/
│   ├── fonts/               Fonts and their licenses
│   ├── projects/            Project screenshots
│   ├── slides/              Large pictures for the slideshow
│   ├── favicon.png
│   └── ps-logo.png
├── src/
│   ├── components/
│   │   ├── Showcase.tsx         Orbit and Stack views
│   │   ├── ProjectList.tsx      List view
│   │   ├── ProjectTile.tsx      One project card
│   │   ├── ProjectModal.tsx     Project details
│   │   ├── ViewSwitcher.tsx
│   │   ├── FloatingHeader.tsx   Top navigation
│   │   ├── EntranceOverlay.tsx  Opening animation
│   │   ├── Footer.tsx
│   │   └── terminal/
│   ├── data/                Tour and terminal texts
│   ├── lib/                 Ordering, search, pictures and covers
│   ├── pages/Index.tsx      Main page, fetches the repositories
│   ├── index.css            Colours and fonts
│   └── showcase.css         Header, cards and views
├── .github/workflows/
│   └── deploy.yml           GitHub Pages deployment
└── index.html
```

## Deployment

Deployed automatically to GitHub Pages on every push to `main`.

```
https://psandis.github.io
```

Workflow: `.github/workflows/deploy.yml` builds with Vite and deploys using `actions/deploy-pages`.

## Development

Requirements: Node 20+, npm

```bash
git clone https://github.com/psandis/psandis.github.io.git
cd psandis.github.io
npm install
npm run dev
```

Build:

```bash
npm run build
```

## Credits

[Bricolage Grotesque](https://github.com/ateliertriay/bricolage) and [JetBrains Mono](https://github.com/JetBrains/JetBrainsMono) are under the SIL Open Font License, see [public/fonts/](public/fonts/).

## License

See [MIT](LICENSE)
