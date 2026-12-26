# Compare Cares

Compare Cares is a web app that helps families compare aged care facilities. You search by suburb, pick a few facilities, and see their cost, rating and services side by side, with a chart and a map.

It's built with Ruby, Sinatra and PostgreSQL, and uses ActiveRecord as its ORM.

## Features

- **Search by suburb.** For example, "North Melbourne", case-insensitive.
- **Side-by-side comparison** of selected facilities, plus a cost and rating chart.
- **Facility details** with a Google Map, using the Geocoding API.
- **Accounts.** Sign up as a **general user** or as an **aged care home**. Log in and log out. Passwords are hashed with bcrypt (`has_secure_password`).
- **Adding facilities.** Logged-in home accounts can add a facility and tick the services it offers. Its rating is the number of services.
- **Reviews.** General users can leave one review per approved facility they don't own. The reviewer's name is shown, or "Compare Cares user" if they have no name.

## Tech stack

| Area | Tools |
|---|---|
| Language | Ruby 3.4 |
| Web | Sinatra 4, Puma, Rack 3 |
| Data | PostgreSQL, ActiveRecord 8 |
| Frontend (SPA) | React 19, TypeScript, Vite, Tailwind CSS v4, React Router v8, TanStack Query |
| Testing (backend) | RSpec, Rack::Test, WebMock |
| Testing (frontend) | Vitest, Testing Library, MSW |
| CI | GitHub Actions (runs the test suite against PostgreSQL on every push)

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
| `GOOGLE_MAPS_API_KEY` | No | Shows maps on the details page. Without it, the page shows "Map unavailable" |
| `DATABASE_URL` | No | Full connection URL, used in production instead of the `PG*` variables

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

```sh
bundle exec rackup
```

### 5. Run the tests

```sh
bundle exec rspec
```

### 6. Changing the database

```sh
bundle exec rake db:create_migration NAME=add_phone_to_aged_cares
bundle exec rake db:migrate # applies it and updates db/schema.rb
bundle exec rake db:rollback # undoes the last migration
```

Commit the migration together with the updated db/schema.rb; CI fails if they don't match.

## API

The JSON API lives at `/api/v1` and is described in [`docs/openapi.yaml`](docs/openapi.yaml).

| Endpoint | Returns |
|---|---|
| `GET /api/v1/suburbs?q=nor` | Up to 6 suburb names that contain the query, alphabetical |
| `GET /api/v1/facilities?suburb=North%20Melbourne` | All facilities in that suburb, ordered by name |
| `GET /api/v1/facilities/:id` | One facility |
| `GET /api/v1/me` | The logged-in user (or `null`) and a CSRF token |
| `GET /api/v1/my-homes` | The logged-in user's own homes in any status (login required) |
| `POST /api/v1/session` | Logs in (requires `account_type`) |
| `DELETE /api/v1/session` | Logs out |
| `POST /api/v1/users` | Creates a general or home account and logs in |
| `GET /api/v1/facilities/:id/reviews` | All reviews for a facility, newest first |
| `POST /api/v1/facilities/:id/reviews` | Add a review (general users only; one per facility) |
| `GET /api/v1/admin/homes` | Lists homes waiting for approval (admins only) |
| `PATCH /api/v1/admin/homes/:id` | Approves or rejects a home (admins only) |

Every `POST`, `PATCH` and `DELETE` needs an `X-CSRF-Token` header with the token from `GET /api/v1/me`.

All errors use the same JSON shape:

```json
{ "error": { "code": "not_found", "message": "Not found" } }
```

## Approving homes

New homes added through the web form or API are hidden until an admin approves them. To make an existing account an admin:

```sh
bundle exec rake admin:promote EMAIL=you@example.com
```

Then log in as that account and use `GET /api/v1/admin/homes` to list homes waiting for review, and `PATCH /api/v1/admin/homes/:id` with `{"status":"approved"}` or `{"status":"rejected"}` to decide each one.

## Security

- Passwords are hashed with bcrypt.
- Every form is protected against cross-site request forgery (CSRF).
- The login cookie can't be read by JavaScript, isn't sent with forms from other sites, and is HTTPS-only in production.
- Login, sign-up and logout start a new, empty session.
- `SESSION_SECRET` is required in production.

## Project structure

```
main.rb              App setup, helpers and static routes
config/database.yml  Database connection (reads environment variables)
config/session_settings.rb  Login cookie settings, shared by the old pages and the API
helpers/auth_helpers.rb     Login helpers, shared by both
helpers/api_helpers.rb      Reads JSON requests and builds JSON replies
api/v1.rb            JSON API: suburbs, facilities and login
serializers/         Converts ActiveRecord models to JSON-ready hashes
frontend/            frontend application of the project
routes/              Listings, details, compare and chart routes
models/              ActiveRecord models
views/               ERB templates and layouts
public/              CSS, JavaScript and images
docs/openapi.yaml    OpenAPI 3.1 description of the JSON API
db/migrate/
db/schema.rb, db/seeds.rb
spec/
```
Open <http://localhost:9292> and search for **North Melbourne** to see the sample data.

To set up and run the React app, see [frontend/README.md](frontend/README.md).

<!--# Access the web app
https://compare-cares.herokuapp.com/
- Search by keywords (North Melbourne or South Melbourne)-->
