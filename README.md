# GymFlow

GymFlow is a gym membership management application built with Node.js, Express,
EJS, Sequelize, and Electron. It includes member, membership, attendance,
payment, and administration screens, and uses MySQL.

## Requirements

- Node.js and npm
- MySQL

## Setup

1. Install dependencies:

   ```sh
   npm install
   ```

2. Copy `.env.example` to `.env`, set the MySQL connection values, choose
   private admin credentials, and set `SESSION_SECRET` to a long, unique
   random value. Keep `.env` private.
3. Start the server:

   ```sh
   npm start
   ```

   The application listens on a local, automatically assigned port.

To launch the Electron entry point, use `npm run electron`. To build the
desktop package, use `npm run build`.

## Free web deployment

The web version can run as a Render Free service with a free Neon PostgreSQL
database. Set `DB_DIALECT=postgres`, `DATABASE_URL`, `HOST=0.0.0.0`, private
`ADMIN_USERNAME`/`ADMIN_PASSWORD`, and a strong `SESSION_SECRET`. The desktop
Electron build remains a separate local application. Render's free web
service can sleep when idle.

## Project layout

- `controllers/`, `models/`, `routes/`, and `util/`: application logic and data
- `views/`: EJS pages
- `public/`: browser assets
- `app.js`: Express server
- `main.js`: Electron entry point

Build output, local environment files, archives, and dependency folders are
excluded from version control.
