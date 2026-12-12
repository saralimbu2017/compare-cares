# Compare Cares

Compare Cares is a web app that helps families compare aged care facilities. You search by suburb, pick a few facilities, and see their cost, rating and services side by side, with a chart and a map.

It's built with Ruby, Sinatra and PostgreSQL, and uses ActiveRecord as its ORM.

## Features

- **Search by suburb.** For example, "North Melbourne", case-insensitive.
- **Side-by-side comparison** of selected facilities, plus a cost and rating chart.
- **Facility details** with a Google Map, using the Geocoding API.
- **Accounts.** Sign up, log in and log out. Passwords are hashed with bcrypt (`has_secure_password`).
- **Adding facilities.** Logged-in users can add a facility and tick the services it offers. Its rating is the number of services.

## Tech stack

| Area | Tools |
|---|---|
| Language | Ruby 3.4 |
| Web | Sinatra 4, Puma, Rack 3 |
| Data | PostgreSQL, ActiveRecord 8 |
| Front end | ERB, CSS Flexbox, Bootstrap 4, jQuery, Chart.js |
| Testing | RSpec, Rack::Test, WebMock |
| CI | GitHub Actions (runs the test suite against PostgreSQL on every push)

## Data model

```
users ──< aged_cares >──< aged_care_services >── services
```

- A **user** can add many **aged cares**. Seeded facilities have no owner.
- **Aged cares** and **services** are many-to-many, linked through `aged_care_services`.
- The schema is in [`schema.sql`](schema.sql), and sample facilities are in [`seeds.sql`](seeds.sql).

## Getting started

### Prerequisites

- **Ruby 3.4**: on Windows, use [RubyInstaller](https://rubyinstaller.org/) (with Devkit). On macOS or Linux, use `rbenv`, `asdf` or `mise`.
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
createdb -U postgres -h 127.0.0.1 compare_cares
bundle exec rake db:setup      # loads schema.sql, then seeds.sql
```

> **Windows:** if `createdb` isn't recognised, add `C:\Program Files\PostgreSQL\<version>\bin` to your `Path`.

### 4. Run the app

```sh
bundle exec ruby main.rb
```
## Project structure

```
main.rb              App setup, helpers, auth and "add facility" routes
db_config.rb         Database connection (reads environment variables)
routes/              Listings, details, compare and chart routes
models/              ActiveRecord models
views/               ERB templates and layouts
public/              CSS, JavaScript and images
schema.sql, seeds.sql
```
Open <http://127.0.0.1:4567> and search for **North Melbourne** to see the sample data.

<!--# Access the web app
https://compare-cares.herokuapp.com/
- Search by keywords (North Melbourne or South Melbourne)-->
