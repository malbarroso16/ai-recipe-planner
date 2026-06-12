# AI Recipe Meal Planner

A backend-focused, AI-powered meal planning application with a persistent terminal TUI. Generate recipes from a prompt or your pantry contents, scale them, substitute ingredients, build a weekly meal plan, and produce a consolidated grocery list — all from the terminal, powered by the Claude API.

---

## Screenshots

**Main Menu**

![Main menu showing the navigation card with green border](docs/assets/main-menu.png)

**Recipe Detail Screen**

![Recipe detail showing the ingredients panel and actions panel](docs/assets/recipe-screen.png)

---

## Tech Stack

| Layer | Technology |
|---|---|
| Backend API | Express + TypeScript |
| Database | MongoDB (via Mongoose) |
| AI Engine | Claude API (`@anthropic-ai/sdk`) with tool-use structured output |
| Terminal TUI | Ink v7 + React 19 + @inkjs/ui |
| Auth | JWT + bcrypt |
| Validation | Zod (shared schemas) |
| Container | Docker + docker-compose |
| Tests | Vitest |

---

## Prerequisites

- **Node.js 20.6+** (22 LTS recommended) — `node -v`
- **Docker Desktop** — `docker --version`
- **Anthropic API key** — get one at the [Anthropic Console](https://console.anthropic.com)
- A terminal emulator that supports UTF-8 (Windows Terminal, VS Code terminal, iTerm2, etc.)

---

## Setup

### 1. Clone and install

```bat
git clone <your-repo-url>
cd recipe-planner
npm install
```

### 2. Configure environment variables

```bat
copy .env.example .env
```

Open `.env` and fill in your values:

```env
PORT=3000
MONGODB_URI=mongodb://localhost:27017/recipe-planner
JWT_SECRET=<at-least-32-random-characters>
JWT_EXPIRES_IN=7d
ANTHROPIC_API_KEY=<your-anthropic-api-key>
CLAUDE_MODEL=claude-sonnet-4-6
```

> `MONGODB_URI` uses `localhost` for local dev. Docker Compose overrides it automatically with `mongodb://mongo:27017/recipe-planner` when the API runs inside a container.

### 3. Build shared types

```bat
npm run build:shared
```

### 4. Start the backend

**Option A — Docker (recommended)**

```bat
docker compose up --build
```

Starts MongoDB and the API together. First build takes ~1 minute.

**Option B — Local (MongoDB must be running separately)**

```bat
docker compose up -d mongo
npm run dev:api
```

### 5. Run the TUI

In a separate terminal:

```bat
npm run cli
```

The app opens to the **auth screen** if no token is stored, or the **main menu** if you're already logged in.

---

## Using the TUI

### Keyboard controls

| Key | Action |
|---|---|
| `↑` / `↓` | Navigate options |
| `Enter` | Select / confirm |
| `Escape` | Cancel / go back |
| `q` | Quit (from main menu) |

### Screen walkthrough

**AuthScreen** — Create an account or log in. Your token is stored locally in the OS config directory and reused between sessions.

**Main Menu** — The hub. Navigate to any feature screen.

**Generate Recipes** — Six-step form wizard:
1. Choose mode: *By prompt* (describe what you want) or *By pantry* (list ingredients you have)
2. Enter the prompt or pantry items
3. Optional: dietary restrictions (e.g. `gluten-free, dairy-free`)
4. Optional: max prep time in minutes
5. Optional: meal type (e.g. `dinner`)
6. Number of recipes to generate (1–5)

Results are displayed as recipe cards. Select one to open the full detail view.

**Recipe Detail** — Full view with ingredients table, numbered instructions, and nutrition info. Actions available inline:
- **Save to favorites** — adds to your library
- **Scale** — enter a target serving count; Claude recalculates all quantities
- **Substitute** — enter the ingredient to replace and what to replace it with
- **Schedule** — pick a date and meal slot (breakfast / lunch / dinner / snack)

**My Favorites** — Paginated list of your saved recipes. Select one to open its detail view.

**Meal Planner** — Weekly calendar view (Mon–Sun). Navigate between weeks, add meals from your favorites, or view what's scheduled. Each day shows all four meal slots.

**Grocery List** — Enter a date range and get a consolidated, de-duplicated shopping list. Toggle between three views:
- **Combined** — all ingredients summed across recipes
- **By Day** — grouped by the day each meal is scheduled
- **By Recipe** — grouped by recipe

**Settings** — View your account email and dietary preferences. Log out to clear the stored token.

---

## Running Tests

```bat
npm test
```

Runs all 19 tests (auth service, auth routes, recipe service, recipe routes, grocery aggregation). Results are shown in the terminal via the `verbose` reporter and written to `test-results.log` (auto-ignored by git).

---

## Project Structure

```
recipe-planner/
├── packages/
│   ├── shared/              # Zod schemas + TypeScript types shared between API and CLI
│   ├── api/                 # Express REST API (business logic, MongoDB, Claude)
│   │   ├── src/
│   │   │   ├── models/      # Mongoose models (User, Recipe, MealPlan, Favorite)
│   │   │   ├── services/    # Business logic (authService, recipeService, etc.)
│   │   │   ├── routes/      # Express route handlers (thin wrappers over services)
│   │   │   ├── middleware/  # JWT auth, validation, error handler
│   │   │   └── ai/          # Claude integration (recipeAiService)
│   │   └── test/            # Vitest integration and unit tests
│   └── cli/                 # Ink TUI client
│       └── src/
│           ├── screens/     # One file per screen (AuthScreen, MainMenu, etc.)
│           ├── components/  # Shared UI components (Header, RecipeCard, tables)
│           ├── hooks/       # useApi — fetch wrapper with loading/error/data state
│           ├── App.tsx      # Root router + authenticated layout
│           ├── apiClient.ts # HTTP fetch wrapper (Bearer token auto-attached)
│           └── config.ts    # Token persistence (OS config dir)
├── docs/
│   └── assets/              # Screenshots used in this README
├── docker-compose.yml       # MongoDB + API services
├── .env.example             # Environment variable template (commit this, not .env)
├── tsconfig.base.json       # Shared TypeScript config
└── vitest.config.ts         # Root test config (reporters: verbose + json log)
```

---

## API Endpoints (reference)

All authenticated endpoints require `Authorization: Bearer <token>`.

| Method | Path | Description |
|---|---|---|
| `POST` | `/api/v1/auth/register` | Create account |
| `POST` | `/api/v1/auth/login` | Log in, receive JWT |
| `GET` | `/api/v1/auth/me` | Get current user profile |
| `POST` | `/api/v1/recipes/generate` | Generate recipes via Claude |
| `GET` | `/api/v1/recipes/:id` | Get a single recipe |
| `POST` | `/api/v1/recipes/:id/scale` | Scale recipe to target servings |
| `POST` | `/api/v1/recipes/:id/substitute` | Substitute an ingredient |
| `GET` | `/api/v1/favorites` | List saved favorites |
| `POST` | `/api/v1/favorites` | Save a recipe to favorites |
| `DELETE` | `/api/v1/favorites/:id` | Remove a favorite |
| `GET` | `/api/v1/meal-plans` | List meal plans (`?from=&to=`) |
| `POST` | `/api/v1/meal-plans` | Schedule a recipe |
| `DELETE` | `/api/v1/meal-plans/:id` | Remove a scheduled meal |
| `GET` | `/api/v1/groceries` | Get grocery list (`?from=&to=&view=`) |

---

## Scripts

Run these from the repo root.

| Command | Description |
|---|---|
| `npm run build:shared` | Compile shared Zod schemas (run after editing `packages/shared`) |
| `npm run dev:api` | Start the API with auto-reload |
| `npm run cli` | Launch the TUI |
| `npm test` | Run all test suites |
| `npm run lint` | Lint the codebase |
| `npm run format` | Auto-format with Prettier |
| `docker compose up -d mongo` | Start only MongoDB |
| `docker compose up --build` | Build and run the full stack (MongoDB + API) |
| `docker compose down` | Stop all containers |

---

## Environment Variables

| Variable | Required | Description |
|---|---|---|
| `PORT` | No (default: 3000) | API listening port |
| `MONGODB_URI` | Yes | MongoDB connection string |
| `JWT_SECRET` | Yes (min 16 chars) | Secret for signing JWT tokens |
| `JWT_EXPIRES_IN` | No (default: `7d`) | Token expiry duration |
| `ANTHROPIC_API_KEY` | Yes | Your Claude API key |
| `CLAUDE_MODEL` | No (default: `claude-sonnet-4-6`) | Claude model for recipe generation |
