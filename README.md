# QuickNotes

QuickNotes is a MERN notes application. MongoDB stores notes, Node.js and Express provide the API, and React powers the web client, which is developed with Vite.

## Project structure

- `server/` — Express API. `server/src/index.js` starts the server and connects to MongoDB; `server/src/routes/notes.js` defines note endpoints; `server/src/models/Note.js` defines the Mongoose model.
- `client/` — React/Vite frontend. `client/src/App.jsx` composes the interface, `client/src/components/` contains the note form, note card, note list, and search/filter components, `client/src/api.js` handles API requests, and `client/src/styles.css` contains the styles.
- The root `package.json` defines the npm workspaces and scripts for installing dependencies, running the apps, and building the client.

## Requirements

- Node.js 20.19+ or 22.12+
- MongoDB running locally, or a MongoDB connection string

## Install and configure

From the project root, install all workspace dependencies:

```powershell
npm install
```

Copy the example server configuration to `server/.env`:

```powershell
Copy-Item server/.env.example server/.env
```

The defaults use `PORT=5000` and `MONGODB_URI=mongodb://127.0.0.1:27017/quicknotes`. Start MongoDB locally before running the server, or edit `MONGODB_URI` in `server/.env` to point to your MongoDB instance. Set `JWT_SECRET` to a long, random value before starting the API; the server exits with a clear error if it is missing. Keep this secret private and do not commit `server/.env`. The existing server configuration loads this file with dotenv.

## Run locally

Run the backend and frontend together from the project root:

```powershell
npm run dev
```

Or run them in separate terminals, both opened at the project root.

**Terminal 1 — backend:**

```powershell
npm run dev --workspace server
```

**Terminal 2 — frontend:**

```powershell
npm run dev --workspace client
```

The API is available at `http://localhost:5000/api/notes`. Open the Vite URL printed in the frontend terminal (normally `http://localhost:5173`). To build the production frontend, run `npm run build` from the project root.

## Accounts and notes

Create an account or sign in from the client at `http://localhost:5173`. The API provides `POST /api/auth/signup` (name, email, password) and `POST /api/auth/signin` (email, password); both return a bearer token. All `/api/notes` endpoints require that token and operate only on notes owned by the signed-in user. Emails are stored lowercase and passwords are hashed. Existing notes created before account support have no owner and are not returned to any account.

## CodeZero work completed

- Inspected the existing server and client files.
- Refactored `client/src/App.jsx` into `NoteForm.jsx`, `NoteCard.jsx`, `NoteList.jsx`, and `SearchFilter.jsx` under `client/src/components/`.
- Added JSON body-shape and field-type validation for POST and PATCH requests, and mapped Mongoose cast errors to HTTP 400 responses. No CORS was added, and the existing dotenv configuration was left unchanged.
- Added sign-up/sign-in with bcrypt-hashed passwords and JWT-protected, user-scoped note operations. Existing note colors, pinning, search, filters, and low/medium/high priorities remain available.
