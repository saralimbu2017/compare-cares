# Compare Cares — Frontend

React + TypeScript frontend for the Compare Cares application, and served by the Sinatra backend at `/app/`.

## Stack

| Tool                                         | Purpose                                     |
| -------------------------------------------- | ------------------------------------------- |
| [Vite](https://vite.dev)                     | Build tool and dev server                   |
| [React 19](https://react.dev)                | UI framework                                |
| [React Router v8](https://reactrouter.com)   | Client-side routing (basename `/app`)       |
| [TanStack Query](https://tanstack.com/query) | Server state / data fetching                |
| [Tailwind CSS v4](https://tailwindcss.com)   | Styling                                     |
| TypeScript                                   | Type safety across the app and API boundary |

## Development

The frontend dev server proxies `/api` requests to the Sinatra backend, so both need to be running.

**1. Start the backend** (from the repo root):

```bash
bundle exec rackup
```

**2. Start the Vite dev server** (from this directory):

```bash
npm install
npm run dev
```

The app is available at `http://localhost:5173/app/`. API calls are proxied to `http://localhost:9292`.

## API client

`src/api/client.ts` exposes typed functions that call the JSON API:

- `listFacilities(suburb)` — `GET /api/v1/facilities?suburb=…`
- `getFacility(id)` — `GET /api/v1/facilities/:id`
- `searchSuburbs(query)` — `GET /api/v1/suburbs?q=…`
- `getCurrentUser()` — `GET /api/v1/me`
- `logIn(credentials)` — `POST /api/v1/session`
- `logOut()` — `DELETE /api/v1/session`
- `signUp(credentials)` — `POST /api/v1/users`

`logIn`, `logOut` and `signUp` fetch a CSRF token and send it for you.

TypeScript types (`src/api/schema.d.ts`) are generated from `docs/openapi.yaml`, which fails the test suite if the API drifts from the spec.

## Building for production

```bash
npm run build
```

Output goes to `frontend/dist/`. The Sinatra app reads `frontend/dist/index.html` and serves it at `/app/` and any nested path (e.g. `/app/results`), so React Router can handle client-side navigation.

## Linting and formatting

```bash
npm run lint      # ESLint
npx prettier . --check   # Prettier
```
