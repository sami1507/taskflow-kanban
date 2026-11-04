# 🗂️ TaskFlow — Kanban Board

A fast, good-looking **drag-and-drop Kanban board** built with **React 19** and **Vite**. No backend, no sign-up: your board lives in your browser.

[![Live demo](https://img.shields.io/badge/live-demo-6c5ce7?style=for-the-badge&logo=githubpages&logoColor=white)](https://sami1507.github.io/taskflow-kanban/)
[![CI](https://github.com/sami1507/taskflow-kanban/actions/workflows/deploy.yml/badge.svg)](https://github.com/sami1507/taskflow-kanban/actions/workflows/deploy.yml)
![React](https://img.shields.io/badge/React-19-61dafb?logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646cff?logo=vite&logoColor=white)
![License](https://img.shields.io/badge/license-MIT-green)

**👉 [Try it live](https://sami1507.github.io/taskflow-kanban/)**

![TaskFlow screenshot](docs/screenshot.png)

## ✨ Features

- **Drag & drop** cards between columns and reorder them, with a clear drop indicator
- **Touch friendly**: every card also has ‹ › buttons to move it, so it works on phones too
- **Create, edit and delete** cards with a title, description, priority and tag
- **Live search** that dims cards that do not match
- **Progress bar** that tracks how much of the board is done
- **Light and dark themes** (follows your system, remembers your choice)
- **Auto-saved** to `localStorage`: refresh the page and nothing is lost
- **Responsive** layout and respects `prefers-reduced-motion`
- Zero runtime dependencies besides React

## 🚀 Getting started

```bash
git clone https://github.com/sami1507/taskflow-kanban.git
cd taskflow-kanban
npm install
npm run dev
```

Then open the URL Vite prints (usually http://localhost:5173).

| Command           | What it does                         |
| ----------------- | ------------------------------------ |
| `npm run dev`     | Start the dev server with hot reload |
| `npm run build`   | Production build into `dist/`        |
| `npm run preview` | Serve the production build locally   |
| `npm test`        | Run the unit tests (Node test runner) |

## 🧠 How it works

- **State** is a single `useReducer`. The board is `{ cards, order }`: `cards` maps id → card and `order` lists the card ids of each column. Moving a card is just removing its id from one list and inserting it into another.
- **All the logic is pure** and lives in [`src/board.js`](src/board.js), with no React or browser APIs, so it is covered by fast unit tests in [`src/board.test.js`](src/board.test.js).
- **Drag & drop** uses the native HTML5 Drag and Drop API. The card under the pointer decides whether to drop above or below it by comparing the pointer with the card's midpoint.
- **Persistence** is a guarded `localStorage` wrapper in [`src/storage.js`](src/storage.js) that keeps working even when storage is blocked.

## 📁 Project structure

```
src/
├── App.jsx              # state, theme, search, drag state
├── board.js             # pure reducer + helpers (tested)
├── board.test.js
├── storage.js           # localStorage wrapper
├── styles.css           # design tokens, light/dark themes
└── components/
    ├── Column.jsx
    ├── Card.jsx
    └── CardEditor.jsx   # native <dialog> for add/edit
```

## 🛣️ Ideas for next steps

- Custom columns and column renaming
- Due dates and sorting
- Export / import the board as JSON
- Keyboard-only drag and drop

## 📄 License

[MIT](LICENSE)
