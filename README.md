# Ghost Paper

A full-stack web application built with **React**, **Node.js**, **Express**, and **MongoDB** connected to the existing `ghost_paper` database (`users` and `topic` collections).

## Project Structure

- `server/` — Express API, JWT authentication (`bcryptjs` + `jsonwebtoken`), and Mongoose models mapped to `users` and `topic`
- `client/` — React + Vite frontend with authentication, topic search/filtering, and topic CRUD management

## Setup & Running Locally

1. Ensure MongoDB is running locally on `mongodb://127.0.0.1:27017` with the `ghost_paper` database.
2. Configure `server/.env` if needed (defaults to `PORT=5000`, `MONGODB_URI=mongodb://127.0.0.1:27017/ghost_paper`).
3. Start the backend API:
   ```bash
   cd server
   npm start
   ```
4. In a second terminal, start the React dev server:
   ```bash
   cd client
   npm run dev
   ```
5. Open `http://localhost:5173` in your browser.
