# Notes App — Backend

Node.js + Express + MySQL (Sequelize) backend for the Notes App, with JWT auth,
Pino logging, global error handling, soft delete, search & filter, and a
shareable-link feature.

## Setup

```bash
npm install
cp .env.example .env    # then fill in your MySQL credentials and JWT secrets
```

Create the database in MySQL first:
```sql
CREATE DATABASE notes_app;
```

Run the server (tables are auto-created/synced on startup in development):
```bash
npm run dev      # nodemon, auto-restart
npm start        # plain node
```

Run tests:
```bash
npm test
```

## Folder structure

```
src/
├── config/        db, logger, rate limiter
├── models/        Sequelize models (User, Note, RefreshToken)
├── routes/        Express routers
├── controllers/   request/response handling
├── services/       business logic (DB calls happen here)
├── middlewares/    auth, error handling, validation, request logging
├── validators/     express-validator rules
├── utils/          ApiError, ApiResponse
├── app.js
└── server.js
tests/              Mocha + Chai integration tests
```

## API reference

### Auth — `/api/auth`
| Method | Route | Auth | Description |
|---|---|---|---|
| POST | /signup | No | Register a new user |
| POST | /login | No (rate-limited) | Log in, returns access + refresh token |
| POST | /refresh-token | No | Exchange a refresh token for a new access token |
| POST | /logout | No | Revoke a refresh token |

### Notes — `/api/notes` (all require `Authorization: Bearer <token>`)
| Method | Route | Description |
|---|---|---|
| POST | / | Create a note |
| GET | /?search=&tag=&from=&to= | List notes, with search/filter |
| GET | /:id | Get a single note |
| PUT | /:id | Update a note |
| PATCH | /:id/draft | Auto-save draft content |
| DELETE | /:id | Soft delete (moves to trash) |
| POST | /:id/share | Generate a share link (`permission`, `preset` or `expiresInMinutes`) |
| DELETE | /:id/share | Revoke a share link |

### Trash — `/api/trash` (requires auth)
| Method | Route | Description |
|---|---|---|
| GET | / | List soft-deleted notes |
| PATCH | /:id/restore | Restore a note from trash |
| DELETE | /:id | Permanently delete a note |

### Share — `/api/share` (public, no auth)
| Method | Route | Description |
|---|---|---|
| GET | /:token | View a shared note (view or edit permission) |

`preset` accepts: `1hr`, `1day`, `1week`, `1month`. Send `expiresInMinutes`
instead for a fully custom expiry.

## Notes on design decisions

- **Layered architecture** (routes → controllers → services → models) keeps
  HTTP concerns separate from business logic, which makes unit testing the
  service layer straightforward and keeps SonarQube complexity scores low.
- **Soft delete** (`is_deleted` flag) instead of hard delete powers the Trash
  screen — nothing is lost until the user empties trash explicitly.
- **Refresh tokens are stored in the DB** (not just signed and trusted) so
  they can be revoked on logout — a stolen refresh token can be invalidated.
- **Share tokens** are short random ids (`nanoid`), not sequential note ids,
  so links can't be guessed or enumerated.
