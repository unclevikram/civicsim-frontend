<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# CivicSim — Synthetic Persona Policy Explorer

An AI-driven simulation tool that uses synthetic personas to model how diverse communities might experience proposed policies — helping policymakers design more inclusive and equitable laws.

## Tech Stack

- **React 19** + TypeScript + Vite
- **React Router v6** — proper URL-based navigation
- **Tailwind CSS 4** — utility-first styling
- **Recharts** — data visualizations
- **REST + WebSocket** — backend API contract (see [BACKEND_API.md](BACKEND_API.md))

## Routes

| URL | Screen |
|-----|--------|
| `/simulate` | Policy input form |
| `/simulate/:simulationId/loading` | Real-time persona generation progress |
| `/results/:simulationId` | Focus group results + agent list |
| `/results/:simulationId/dashboard` | Aggregated insights + charts |
| `/results/:simulationId/chat/:agentId` | Chat with a synthetic persona |

## Running Locally

**Prerequisites:** Node.js 18+

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Set up environment variables**

   Copy the example file and fill in your values:
   ```bash
   cp .env.example .env
   ```

   | Variable | Description | Default |
   |----------|-------------|---------|
   | `VITE_API_BASE_URL` | Backend REST API base URL | `http://localhost:8000` |
   | `VITE_WS_BASE_URL` | Backend WebSocket base URL | `ws://localhost:8000` |
   | `VITE_MOCK_API` | Use mock data (no backend needed) | `true` |

   > With `VITE_MOCK_API=true` the app runs fully without a backend — all API and WebSocket calls return realistic mock data.

3. **Start the dev server**
   ```bash
   npm run dev
   ```
   Opens at [http://localhost:3000](http://localhost:3000)

4. **Build for production**
   ```bash
   npm run build
   ```

## Connecting to the Real Backend

When the backend is ready, update `.env`:

```env
VITE_API_BASE_URL="https://api.civicsim.app"
VITE_WS_BASE_URL="wss://api.civicsim.app"
VITE_MOCK_API="false"
```

See [BACKEND_API.md](BACKEND_API.md) for the full API contract — all endpoints, request/response shapes, WebSocket event protocol, and field-level documentation.

## Project Structure

```
src/
├── types/index.ts              # All TypeScript interfaces (backend contracts)
├── services/
│   ├── api.ts                  # REST API calls + mock fallbacks
│   ├── websocket.ts            # WebSocket connection + mock emitter
│   └── mockSimulationBuilder.ts
├── lib/utils.ts                # Shared utilities (cn, avatarColor, initials)
├── components/
│   ├── Nav.tsx
│   └── Footer.tsx
├── pages/
│   ├── SimulatePage.tsx
│   ├── LoadingPage.tsx
│   ├── ResultsPage.tsx
│   ├── DashboardPage.tsx
│   └── ChatPage.tsx
└── App.tsx                     # Router setup
```
