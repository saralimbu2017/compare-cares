# Compare Cares

[![CI](https://github.com/saralimbu2017/compare-cares/actions/workflows/ci.yml/badge.svg?branch=master)](https://github.com/saralimbu2017/compare-cares/actions/workflows/ci.yml)
[![TypeScript 6](https://img.shields.io/badge/TypeScript-6-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![React 19](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![Ruby 3.4](https://img.shields.io/badge/Ruby-3.4-CC342D?logo=ruby&logoColor=white)](https://www.ruby-lang.org/)
[![Sinatra 4](https://img.shields.io/badge/Sinatra-4-000000?logo=rubysinatra&logoColor=white)](https://sinatrarb.com/)
[![Built with Claude Code](https://img.shields.io/badge/Built%20with-Claude%20Code-D97757?logo=claude&logoColor=white)](https://claude.com/product/claude-code)

Compare Cares helps Australian families find and compare aged care homes. Choose a suburb, pick up to three homes, and see their cost, rating and services side by side.

It has a React and TypeScript front end, a JSON API built with Ruby and Sinatra, and a PostgreSQL database.

![Compare Cares home page, with a suburb search](docs/images/home-page.png)

## Features

- **Search by suburb.** Choose a suburb to see the approved homes there.
- **Sort results** by rating, cost or number of services.
- **Compare up to three homes.** See their cost, rating and services side by side. The comparison is part of the URL, so the page can be shared or refreshed without losing your picks.
- **Details panel.** Open any home to see its full details and reviews. The open home is also in the URL.
- **Reviews.** General users can leave one review per home they don't own. If a reviewer has no name, the app shows "Compare Cares user".
- **Accounts.** Sign up as a **General user** to search and write reviews, or as a **Home user** to list a home. The home is created as part of sign-up. Log in and log out.
- **Admin approval.** New homes are hidden until an admin approves them. A home's rating is the number of services it offers.

## How it fits together

```mermaid
flowchart LR
  Browser["Browser<br/>React app"]
  subgraph Server["Ruby server (Puma)"]
    Files["Built React files<br/>frontend/dist"]
    API["Sinatra API<br/>/api/v1"]
  end
  DB[("PostgreSQL")]
  Files -->|HTML, JS and CSS| Browser
  Browser <-->|JSON| API
  API <--> DB
```

`config.ru` sends every request under `/api/v1` to the Sinatra API and everything else to the built React files in `frontend/dist`. `docs/openapi.yaml` describes the API; the React app's TypeScript types are generated from it, and a spec fails if the API's routes stop matching it.

## Tech stack

| Area | Tools |
|---|---|
| Language | Ruby 3.4 |
| Web | Sinatra 4, Puma, Rack 3 |
| Data | PostgreSQL, ActiveRecord 8 |
| Frontend (SPA) | React 19, TypeScript, Vite, Tailwind CSS v4, React Router v8, TanStack Query |
| Testing (backend) | RSpec, Rack::Test |
| Testing (frontend) | Vitest, Testing Library, MSW |
| CI | GitHub Actions — runs RSpec, RuboCop and a dependency audit, plus format, lint, typecheck, test and build for the React app, on every push |

## Getting started

### Prerequisites

- **Ruby 3.4**: on Windows, use [RubyInstaller](https://rubyinstaller.org/) (with Devkit). On macOS or Linux, use `rbenv`, `asdf` or `mise`.
- **Node**: 24 or newer.
- **Bundler**: `gem install bundler`
- **PostgreSQL** 14 or newer: [postgresql.org/download](https://www.postgresql.org/download/). Remember the password you set for the `postgres` user.

### 1. Clone and install

```sh
git clone https://github.com/saralimbu2017/compare-cares.git
cd compare-cares
bundle install
cd frontend
npm ci
cd ..
```

### 2. Configure environment variables

Copy the example file and fill in your values:

```sh
cp .env.example .env        # Windows PowerShell: Copy-Item .env.example .env
```

| Variable | Required | Purpose |
|---|---|---|
| `PGPASSWORD` | Yes, if your PostgreSQL user has a password | Database password |
| `PGUSER`, `PGHOST`, `PGPORT` | No | Default to `postgres`, `127.0.0.1`, `5432` |
| `SESSION_SECRET` | Recommended | 64+ character secret, so logins survive restarts |
| `DATABASE_URL` | No | Full connection URL, used in production instead of the `PG*` variables |

### 3. Create the database

```sh
bundle exec rake db:create db:migrate db:seed # development database, with sample data
RACK_ENV=test bundle exec rake db:create db:migrate # test database, used by rspec
```

In PowerShell, set the environment for the second command like this:

```powershell
$env:RACK_ENV="test"; bundle exec rake db:create db:migrate; Remove-Item Env:RACK_ENV
```

> **Windows:** if `createdb` isn't recognised, add `C:\Program Files\PostgreSQL\<version>\bin` to your `Path`.

### 4. Run the app

Build the React app first. Without it, the server can't find `frontend/dist/index.html`.

```sh
cd frontend
npm run build
cd ..
bundle exec rackup
```

Open <http://localhost:9292> and choose **North Melbourne** to see the sample data.

### 5. Develop the React app

Keep `rackup` running. In a second terminal, start the Vite dev server:

```sh
cd frontend
npm run dev
```

Open <http://localhost:5173>. The dev server proxies API requests to `rackup`, so no build step is needed. See [frontend/README.md](frontend/README.md) for more detail.

### 6. Run the tests

```sh
bundle exec rspec
bundle exec rubocop

cd frontend
npm test
npm run lint
npm run typecheck
```

### 7. Changing the database

```sh
bundle exec rake db:create_migration NAME=add_phone_to_aged_cares
bundle exec rake db:migrate # applies it and updates db/schema.rb
bundle exec rake db:rollback # undoes the last migration
```

Commit the migration together with the updated `db/schema.rb`; CI fails if they don't match.

## API

The JSON API lives at `/api/v1` and is described in [`docs/openapi.yaml`](docs/openapi.yaml).

| Endpoint | Returns |
|---|---|
| `GET /api/v1/suburbs?q=nor` | Up to 6 suburb names that contain the query, alphabetical |
| `GET /api/v1/facilities?suburb=North%20Melbourne` | Approved homes in that suburb, ordered by name |
| `GET /api/v1/facilities/:id` | One approved home |
| `GET /api/v1/me` | The logged-in user (or `null`) and a CSRF token |
| `GET /api/v1/my-homes` | The logged-in user's own homes in any status (login required) |
| `POST /api/v1/session` | Logs in |
| `DELETE /api/v1/session` | Logs out |
| `POST /api/v1/users` | Creates a general or home account and logs in |
| `GET /api/v1/facilities/:id/reviews` | All reviews for a home, newest first |
| `POST /api/v1/facilities/:id/reviews` | Add a review (general users only; one per home) |
| `GET /api/v1/admin/homes` | Lists homes waiting for approval (admins only) |
| `PATCH /api/v1/admin/homes/:id` | Approves or rejects a home (admins only) |

Every `POST`, `PATCH` and `DELETE` needs an `X-CSRF-Token` header with the token from `GET /api/v1/me`.

All errors use the same JSON shape:

```json
{ "error": { "code": "not_found", "message": "Not found" } }
```

## Approving homes

New homes are hidden until an admin approves them. To make an existing account an admin:

```sh
bundle exec rake admin:promote EMAIL=you@example.com
```

The simplest way to approve homes is on the site: log in as that account and choose **Approve homes** in the header. You can also use `GET /api/v1/admin/homes` to list pending homes and `PATCH /api/v1/admin/homes/:id` with `{"status":"approved"}` or `{"status":"rejected"}` to decide each one.

## Data model

```
users ──< aged_cares >──< aged_care_services >── services
      ──< reviews    >── aged_cares
```

- A **user** (general or home account) can own many **aged cares**. Seeded facilities have no owner.
- Users have an `account_type` column (`general`, `home` or `admin`, default `general`).
- **Aged cares** and **services** are many-to-many, linked through `aged_care_services`.
- Homes have a `status` column (`pending`, `approved` or `rejected`, default `pending`); only approved homes appear in search.
- The schema is built by migrations in [`db/migrate`](db/migrate); [`db/schema.rb`](db/schema.rb) is the current result. Sample facilities are in [`db/seeds.rb`](db/seeds.rb).
- The database enforces the rules too: required columns are `NOT NULL`, every reference has a foreign key, emails are unique, costs can't be negative, and suburb search uses an index on `LOWER(location)`.

## Security

- Passwords are hashed with bcrypt.
- Every request that changes data needs a CSRF token.
- The login cookie can't be read by JavaScript, isn't sent with forms from other sites, and is HTTPS-only in production.
- Login, sign-up and logout start a new, empty session.
- `SESSION_SECRET` is required in production.

## Project structure

```text
api/v1.rb       API settings, CSRF check and error replies
routes/api/     One module each: accounts, admin, facilities, reviews, suburbs
helpers/        Login and JSON helpers
serializers/    The JSON shape of each resource
models/         ActiveRecord models
config/         Database and login cookie settings
db/             Migrations, schema and sample data
docs/           API description and README images
frontend/       React and TypeScript app
lib/tasks/      Rake tasks, such as making someone an admin
scripts/        Setup help for Windows
spec/           RSpec tests
main.rb         Loads the whole app
config.ru       Sends /api/v1 to the API, and everything else to React
```
