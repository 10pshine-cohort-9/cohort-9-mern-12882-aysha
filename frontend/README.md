# Notes App — Frontend

React (Vite) frontend for the Notes App. Matches the backend's auth, notes
CRUD, search/filter, trash, tags/colors, and share-link features.

## Setup

```bash
npm install
cp .env.example .env    # set VITE_API_BASE_URL to your backend URL
npm run dev              # starts at http://localhost:3000
```

Run tests:
```bash
npm test
```

## Folder structure

```
src/
├── api/            axios instance (with auto refresh-token) + endpoint calls
├── components/     NoteCard, SearchBar, TagFilter, RichTextEditor, ShareModal, etc.
├── pages/          Login, Signup, Dashboard, NoteEditor, Trash, SharedNoteView
├── context/        AuthContext, ThemeContext (dark mode)
├── hooks/          useAuth, useDebounce, useAutoSave
├── styles/         global.css (light/dark theme variables)
├── App.jsx         routes
└── main.jsx        entry point
tests/              Jest + React Testing Library
```

## Routes

| Path | Page | Auth |
|---|---|---|
| /login | Login | Public |
| /signup | Signup | Public |
| /dashboard | Notes list, search, tag filter | Protected |
| /notes/new | Create a note | Protected |
| /notes/:id | Edit a note (auto-saves every 5s) | Protected |
| /trash | Restore / permanently delete notes | Protected |
| /share/:token | Public read-only shared note view | Public, no login |

## Notes on design decisions

- `axiosInstance.js` automatically retries a request once with a refreshed
  access token on a 401, so users aren't logged out just because their
  15-minute access token expired.
- `useAutoSave` waits 5 seconds after the user stops typing before calling
  `PATCH /notes/:id/draft`, so it doesn't spam the backend on every keystroke.
- `useDebounce` does the same for the search bar (300ms) to avoid firing an
  API call on every character typed.
- The rich text editor uses a plain `contentEditable` div with
  `document.execCommand` — no external editor library needed for the
  required bold/italic/underline/list features.
