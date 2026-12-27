# Compare Cares

Helps Australian families find and compare aged care homes. Many visitors are older, so controls must be easy to see, tap and use with a keyboard.

- **API:** Ruby 3.4, modular Sinatra 4, ActiveRecord 8, PostgreSQL. Served at `/api/v1`.
- **React app:** React 19, strict TypeScript, Vite, Tailwind CSS v4, React Router, TanStack Query, React Aria. In `frontend/`, served at `/app`.
- **Old site:** ERB pages in `views/` and `routes/*.rb`, served at `/`. They will be removed once React replaces them. Keep them working, but don't add features to them.

## Where things go

| What | Where |
| --- | --- |
| API routes | `api/v1.rb`, and `routes/api/*.rb` for modules with `self.registered(app)`. Register them in `Api::V1` after its `before` block |
| Shared API steps (`render_error`, `json_params`, `require_login`) | `helpers/api_helpers.rb` |
| JSON shape of each resource | `serializers/` |
| Models | `models/`. Require new ones in `main.rb` |
| API description | `docs/openapi.yaml` |
| API client | `frontend/src/api/client.ts` |
| Pages, shared logic, UI components | `frontend/src/pages/`, `features/`, `components/` |
| Fake API for frontend tests | `frontend/src/mocks/handlers.ts` |

## Commands

The developer uses Windows and PowerShell. Run Ruby commands from the repo root and npm commands from `frontend/`.

```powershell
bundle exec rackup            # API and old site, http://localhost:9292
npm run dev                   # React app, http://localhost:5173/app/ (needs rackup running)

bundle exec rspec             # one file: bundle exec rspec spec/api/v1/reviews_spec.rb
bundle exec rubocop

npm test                      # one file: npm test -- src/pages/login
npm run format
npm run lint
npm run typecheck
npm run build
npm run api:types             # rebuilds src/api/schema.d.ts from docs/openapi.yaml

npx --yes @redocly/cli lint docs/openapi.yaml   # from the repo root
```

RSpec uses its own database, so migrate both:

```powershell
bundle exec rake db:migrate
$env:RACK_ENV="test"; bundle exec rake db:migrate; Remove-Item Env:RACK_ENV
```

## How to work

1. Start from an up-to-date `master` with a clean `git status`, on a new branch such as `feat/…` or `fix/…`.
2. For anything bigger than a small fix, show a short plan and wait for my OK.
3. Write the failing test first, and check that it fails for the right reason. Then write the code.
4. Before every push, and before saying you're done, run RSpec, RuboCop, and the frontend format:check, lint, typecheck, tests and build. Remove imports, props and tests that your change leaves unused. Show me the results. Run the OpenAPI lint too if the API description changed.
5. **Stop there. Don't push or open a pull request unless I ask.**

- Start commit messages with `feat`, `fix`, `test`, `refactor`, `docs`, `style`, `build`, `ci` or `chore`. Write them for someone new to the repo, with no step or part numbers.
- PR descriptions cover What, Why, How tested, Risks and AI notes.
- Don't weaken tests, turn off lint rules or loosen types to get a pass. If something seems wrong, stop and ask.
- Ask before adding a gem or npm package.
- Update `README.md` when the API, data model or setup changes.

## API and database rules

- Errors use `render_error(code, message, status:)`. Bad input must never cause a 500.
- Every `POST`, `PATCH` and `DELETE` needs an `X-CSRF-Token` header. Don't change the CSRF check or `config/session_settings.rb` without asking.
- Public routes show only `AgedCare.approved` homes. Never return a reviewer's email or user id.
- Money is whole cents (`cost_cents`), never a float.
- Enforce rules in the database as well as in the models: `NOT NULL`, foreign keys, unique indexes and check constraints.
- Migrations must work on a database that already has data, and must roll back. Commit `db/schema.rb` with the migration, because CI checks it.
- When a route or reply changes, update `docs/openapi.yaml`, run `npm run api:types`, and update `client.ts` and `mocks/handlers.ts`.

## React rules

- Use Tailwind classes with the colour names in `frontend/src/index.css`. No hex values, inline styles or new CSS files.
- Use `Button` and `LinkButton`. Controls are at least 44 px tall. Keep the focus ring from `index.css`.
- Links within the React app use the router (`to`). A plain `href` opens the old site.
- Compare picks and the open details panel live in the URL, so results can be refreshed and shared.
- In tests, find elements by role and accessible name. No snapshots, test IDs or checks on Tailwind classes. Page tests use `renderApp`.
- Tests can't see layout, so list what I should check in the browser at 390 px and 1280 px.

## Never

- Read, print or commit `.env`. Use `.env.example` to see which variables exist.
- Edit `db/schema.rb` or `frontend/src/api/schema.d.ts` by hand. Both are generated.