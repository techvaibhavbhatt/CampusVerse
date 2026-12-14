# CampusVerse

One place for Indian students to find hackathons, internships, jobs, scholarships and coding contests, each with the official apply link. New listings are pulled in automatically and closed ones are removed.

**Live site:** https://YOUR-APP.vercel.app
**API:** https://YOUR-API.onrender.com/health

## Why this exists

Opportunities are scattered across dozens of sites and deadlines get missed. CampusVerse collects them into one feed, filters out the noise (software roles in India, hackathons that are online or in India), removes listings when they close, and sends students straight to the official page to apply.

## Features

- Seven categories: Hackathons, Internships, Jobs, Remote Internships, Remote Jobs, Scholarships, Coding Contests
- Automatic sync from public sources every 6 hours, with expired and closed listings removed
- Every card links to the official application page and opens it in a new tab
- Search, bookmarks that survive re-syncs, daily check-in with XP, streak and a leaderboard
- Highlight chips for hackathons that mention hiring or are hosted by product companies
- Admin form to add opportunities that no free source covers
- Dark mode, skeleton loaders, empty and error states, keyboard-friendly UI

## Tech stack

| Layer      | Tools                                                            |
| ---------- | ---------------------------------------------------------------- |
| Frontend   | Next.js 14 (App Router), TypeScript, Tailwind CSS, Framer Motion |
| Backend    | Node.js, Express, Mongoose                                       |
| Database   | MongoDB Atlas                                                    |
| Auth       | JWT, bcrypt                                                      |
| Security   | Helmet, express-rate-limit, CORS allow-list, input checks        |
| Scheduling | GitHub Actions (production), node-cron (local)                   |
| Hosting    | Vercel (frontend), Render (backend)                              |

## How the data pipeline works

```
GitHub Actions (every 6 hours)
        |  POST /api/events/sync  with x-sync-secret
        v
Express API  -->  syncEvents()
                    |-- Devpost, Codeforces, CodeChef, LeetCode
                    |-- Adzuna, Greenhouse and Lever company boards, Remotive
                    |-- Curated scholarships
                    v
              MongoDB Atlas  <--  Next.js frontend
```

Design decisions:

- **Idempotent upserts by `externalId`.** An event keeps the same `_id` across syncs, so user bookmarks never break.
- **Safe cleanup.** Listings missing from a source are removed only if that source answered properly. A failed or empty response never wipes saved data.
- **No made-up deadlines.** Sources that do not publish a deadline show "Open now". Scholarships show "See official page".
- **Filtering lives in one place** (`backend/services/roleFilters.js`): software roles only, India or remote-for-India, whole-word product-company matching.
- **One source failing does not stop the rest.** Each source runs independently and logs its own result.

## Data sources

| Source                      | Gives                                     | Notes                                               |
| --------------------------- | ----------------------------------------- | --------------------------------------------------- |
| Devpost                     | Hackathons                                | Online or India only, real deadline parsed          |
| Codeforces                  | Coding contests                           | Official API                                        |
| CodeChef, LeetCode          | Coding contests                           | Unofficial endpoints, may change                    |
| Adzuna                      | SDE internships, product-company SDE jobs | India, free API key needed                          |
| Greenhouse and Lever boards | SDE internships and jobs                  | India or remote-for-India, company list is editable |
| Remotive                    | Remote internships and jobs               | Free public API                                     |
| Curated list                | Scholarships                              | 22 real programmes with official links              |

## Project structure

```
backend/
  config/         database connection
  controllers/    request handlers
  middleware/     auth, admin check, errors
  models/         Mongoose schemas (Event, User, Subscriber)
  routes/         API routes
  services/       one file per data source, plus syncEvents.js
frontend/
  app/            pages (home, category, event, search, dashboard, admin)
  components/     layout, sections, UI (EventCard, skeletons)
  lib/            API client, auth helpers, bookmarks hook
.github/workflows/sync.yml    scheduled sync
```

## Getting started

Requires Node.js 18 or newer and a free MongoDB Atlas cluster.

**Backend**

```bash
cd backend
npm install
cp .env.example .env     # on Windows: copy .env.example .env
npm run dev
```

**Frontend**

```bash
cd frontend
npm install
echo NEXT_PUBLIC_API_URL=http://localhost:5000/api > .env.local
npm run dev
```

Open http://localhost:3000. In development the backend runs a sync 3 seconds after start and then every 6 hours.

### Environment variables

Backend (`backend/.env`):

| Variable                          | Purpose                                                     |
| --------------------------------- | ----------------------------------------------------------- |
| `MONGO_URI`                       | MongoDB Atlas connection string                             |
| `JWT_SECRET`                      | Long random string (32+ characters, required in production) |
| `JWT_EXPIRES_IN`                  | Token lifetime, for example `7d`                            |
| `CLIENT_URL`                      | Allowed frontend origins, comma separated                   |
| `ADMIN_EMAILS`                    | Emails allowed to add or edit listings                      |
| `ADZUNA_APP_ID`, `ADZUNA_APP_KEY` | Free keys from developer.adzuna.com                         |
| `SYNC_SECRET`                     | Secret the scheduler sends to trigger a sync                |
| `NODE_ENV`                        | `production` on the server                                  |

Frontend (`frontend/.env.local`): `NEXT_PUBLIC_API_URL`, for example `http://localhost:5000/api`.

Generate a secret with:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

## API reference

| Method            | Route                                   | Access               | Purpose                                             |
| ----------------- | --------------------------------------- | -------------------- | --------------------------------------------------- |
| POST              | `/api/auth/register`, `/api/auth/login` | Public               | Create account, log in                              |
| GET               | `/api/events`                           | Public               | List events (`category`, `search`, `mode`, `limit`) |
| GET               | `/api/events/counts`                    | Public               | Count per category                                  |
| GET               | `/api/events/:id`                       | Public               | One event                                           |
| POST, PUT, DELETE | `/api/events`, `/api/events/:id`        | Admin                | Manage events                                       |
| POST              | `/api/events/sync`                      | Admin or sync secret | Start a sync                                        |
| GET               | `/api/users/profile`                    | User                 | Profile, bookmarks, rank                            |
| POST              | `/api/users/bookmarks/:eventId`         | User                 | Toggle bookmark                                     |
| POST              | `/api/users/checkin`                    | User                 | Daily check-in, +10 XP                              |
| GET               | `/api/users/leaderboard`                | Public               | Top users by XP                                     |
| GET               | `/api/stats`                            | Public               | Live counts for the homepage                        |
| POST              | `/api/newsletter`                       | Public               | Save an email for the digest                        |
| GET               | `/health`                               | Public               | Health check                                        |

## Deployment

1. **Backend on Render.** Web service, root directory `backend`, build `npm install`, start `npm start`, add the backend environment variables above with `NODE_ENV=production`.
2. **Frontend on Vercel.** Root directory `frontend`, set `NEXT_PUBLIC_API_URL` to the Render URL plus `/api`.
3. Put the Vercel URL into `CLIENT_URL` on Render.
4. **Scheduled sync.** Add repository secrets `BACKEND_URL` and `SYNC_SECRET`. The workflow in `.github/workflows/sync.yml` wakes the server and starts a sync every 6 hours.

Free Render instances sleep after inactivity, so the first request can take around a minute.

## Security

Helmet headers, rate limiting (stricter on auth routes), CORS allow-list, a request body size cap, checks that reject non-string login input, admin-only write routes, a secret header for the scheduler, and a refusal to start in production with a weak JWT secret.

## Known limitations

- Unstop, Devfolio, Hack2Skill, MLH, WeMakeDevs and LinkedIn have no public API, so their events are not automatic. Missing ones can be added through the admin form.
- Big companies with their own career sites (Google, Microsoft, Amazon) have no public feed. Only companies on Greenhouse or Lever, plus Adzuna listings, are covered.
- Job boards do not publish deadlines, so those cards say "Open now".
- Scholarships are a hand-checked list and need an occasional review.
- CodeChef and LeetCode use unofficial endpoints that can change.

## Roadmap

- AI-Powered Resume Matching (Planned):\*\* Introduce AI-based resume analysis to match students with relevant jobs and internships based on their skills, experience, and qualifications. Provide match scores, highlight missing skills, and explain why each opportunity is a good fit.
- Real trending based on apply clicks and bookmarks
- "Applied" tracker on the dashboard
- Filters and pagination
- Tests for the filtering rules
- Deadline reminder and weekly digest emails

## Author

Vaibhav Bhatt
GitHub: https://github.com/techvaibhavbhatt
LinkedIn: https://www.linkedin.com/in/vaibhav-bhatt01/
