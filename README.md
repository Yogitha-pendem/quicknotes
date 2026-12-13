# QuickNotes

QuickNotes is a MERN notes application: MongoDB stores notes, Express and Node.js provide the API, and React renders the web client. The client is built and served during development with Vite.

## Project structure

- `server/` — Express backend, including the application entry point and the API's routes and models under `server/src/`.
- `client/` — React frontend, built with Vite. Its UI lives in `client/src/`, with the app entry, reusable components, API module, and stylesheet.
- `package.json` — npm workspace configuration and root scripts for installing dependencies, running both apps, and building the client.

## Requirements

- Node.js 20.19+ or 22.12+
- MongoDB running locally, or access to a MongoDB connection string

## Install and configure

From the project root, install the workspace dependencies:

```sh
npm install
```

Create the backend environment file by copying `server/.env.example` to `server/.env`. The example configures `PORT=5000` and `MONGODB_URI=mongodb://127.0.0.1:27017/quicknotes`. Keep those defaults for a local MongoDB instance, or edit `MONGODB_URI` to use your MongoDB connection string.

## Run the application

To run both the backend and frontend together, use the root development script:

```sh
npm run dev
```

Alternatively, run them in separate terminals from the project root:

```sh
npm run dev --workspace server
```

```sh
npm run dev --workspace client
```

The backend API is available at `http://localhost:5000/api/notes`. Open the Vite URL printed in the frontend terminal (normally `http://localhost:5173`). To build the production frontend, run `npm run build` from the project root.

## CodeZero work completed

- Inspected the existing server and client code.
- Refactored `client/src/App.jsx` into four components in `client/src/components/`: `NoteForm.jsx`, `NoteCard.jsx`, `NoteList.jsx`, and `SearchFilter.jsx`.
