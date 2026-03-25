# Kronos

A modern, open-source dashboard for visualizing your [WakaTime](https://wakatime.com) and [Wakapi](https://wakapi.dev) coding statistics.

[Live Demo](https://kronos-preview.vercel.app)

![Dashboard Screenshot](screenshots/kronos-dashboard.png)

## Features

- **Real-time dashboard** - coding activity overview with daily, weekly, and monthly views
- **Language & editor breakdowns** - detailed charts and trends for languages, editors, operating systems, and categories
- **Project analytics** - per-project activity tracking and historical data
- **Goals tracking** - monitor your coding goals and progress
- **Insights & trends** - visual trend analysis with interactive charts
- **Dual provider support** - works with both WakaTime and self-hosted Wakapi instances
- **Optional authentication** - password-protect your dashboard with rate-limited login
- **Dark / light theme** - automatic theme switching with manual override
- **Responsive design** - works on desktop and mobile

## Screenshots

![Insights](screenshots/kronos-insights.png)
![Goals](screenshots/kronos-goals.png)

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org) 20 or later
- A [WakaTime](https://wakatime.com) or [Wakapi](https://wakapi.dev) API key

### Installation

1. Clone the repository:

   ```bash
   git clone https://github.com/GiannisBab/kronos.git
   cd kronos
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. Copy the example environment file and configure it:

   ```bash
   cp .env.example .env.local
   ```

4. Edit `.env.local` with your settings:

   ```env
   # Provider: "wakapi" (default) or "wakatime"
   NEXT_PUBLIC_PROVIDER_TYPE=wakapi

   # Your API key
   WAKAPI_API_KEY=your-api-key-here

   # Wakapi instance URL (ignored when using WakaTime)
   NEXT_PUBLIC_WAKAPI_URL=https://wakapi.dev

   # Optional: password-protect the dashboard
   # AUTH_PASSWORD=your-secret-password
   ```

5. Start the development server:

   ```bash
   npm run dev
   ```

6. Open [http://localhost:3000](http://localhost:3000) in your browser.

### Production Build

```bash
npm run build
npm run start
```

## Deployment

Kronos can be deployed to any platform that supports Next.js:

### Vercel (Recommended)

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/GiannisBab/kronos&env=WAKAPI_API_KEY,NEXT_PUBLIC_PROVIDER_TYPE)

### Self-Hosted

Any Node.js hosting environment works. Set the environment variables listed in [`.env.example`](.env.example) and run:

```bash
npm run build && npm run start
```

## Configuration

| Variable | Required | Default | Description |
|---|---|---|---|
| `NEXT_PUBLIC_PROVIDER_TYPE` | No | `wakapi` | `wakapi` or `wakatime` |
| `WAKAPI_API_KEY` | **Yes** | - | Your WakaTime / Wakapi API key |
| `NEXT_PUBLIC_WAKAPI_URL` | No | `https://wakapi.dev` | Wakapi instance URL (ignored for WakaTime) |
| `AUTH_PASSWORD` | No | - | Set to enable password-protected access |

## Tech Stack

- [Next.js 16](https://nextjs.org) with App Router and Turbopack
- [React 19](https://react.dev)
- [TypeScript 5](https://www.typescriptlang.org)
- [Tailwind CSS 4](https://tailwindcss.com)
- [shadcn/ui](https://ui.shadcn.com)
- [Recharts](https://recharts.org) for data visualization
- [SWR](https://swr.vercel.app) for client-side data fetching
- [Framer Motion](https://www.framer.com/motion) for animations

## Development

```bash
npm run dev         # Start dev server with Turbopack
npm run lint        # Run ESLint
npm run format      # Format code with Prettier
npm run typecheck   # Type-check with TypeScript
```

## Contributing

Contributions are welcome! Please read the [contributing guide](CONTRIBUTING.md) before submitting a pull request.

## License

[MIT](LICENSE)
