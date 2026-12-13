# QuickNotes

A simple MERN notes app with a React/Vite frontend, Express API, and MongoDB storage.

## Requirements

- Node.js 20.19+ or 22.12+
- MongoDB running locally, or a MongoDB connection string

## Get started

1. Install dependencies from the project root:

   ```sh
   npm install
   ```

2. Copy `server/.env.example` to `server/.env`. Update `MONGODB_URI` if your MongoDB server is not using the local default.

3. Start the API and frontend:

   ```sh
   npm run dev
   ```

4. Open the frontend URL printed by Vite (normally http://localhost:5173).

The API is available at http://localhost:5000/api/notes. To create a production frontend build, run `npm run build`.
