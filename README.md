# ApproveFlow

A portal for purchase requests. An employee asks for something the team needs, the right
people approve it, and everyone can see where the request stands and why.

**This is a personal demo project. All people, suppliers and amounts are fictional.**

- Live demo: _add the link here after the first deployment_
- Languages: English and Arabic, with a full right-to-left layout

| Dashboard                                           | Request                                                   |
| --------------------------------------------------- | --------------------------------------------------------- |
| ![Dashboard of the admin](docs/dashboard.png)       | ![A request with its approval progress](docs/request.png) |
| ![Reports in the dark theme](docs/reports-dark.png) | ![The requests list in Arabic](docs/requests-arabic.png)  |

## What it does

- **Three demo roles.** Continue as an employee, a manager or an admin, and switch at any
  time from the header.
- **Requests.** Search, filters, sorting and pages, all kept in the URL. A four-step form
  with drafts, a live total and a preview of who will approve and why.
- **Approval rules.** The manager approves first. Above $5,000 an admin approves too. A
  backup steps in when the manager is away, and nobody approves their own request.
- **Decisions.** Approve, reject or ask for changes. The last two need a reason. Every
  step is in the activity of the request.
- **Dashboard and reports.** What waits for you, recent activity and spending. Admins get
  reports with a date filter, and a CSV file with exactly the same data.

## Run it

You need Node.js 22 (22.15 or later is recommended).

```bash
npm install
cp .env.example .env.local   # then set SESSION_SECRET, the file explains how
npm run dev
```

Open http://localhost:3000.

| Command             | What it does                                                |
| ------------------- | ----------------------------------------------------------- |
| `npm run lint`      | ESLint and Prettier                                         |
| `npm run typecheck` | TypeScript, for the app and the Cypress tests               |
| `npm test`          | Unit and component tests with Jest                          |
| `npm run e2e`       | Cypress tests. The app must be running on port 3000         |
| `npm run build`     | Production build. Start it with `npm start`                 |
| `npm run codegen`   | Updates the GraphQL types after a change of schema or query |

GitHub Actions runs lint, type check, Jest and the build on each push. The Cypress tests
also check each main page with axe, in both languages and both themes.

## Deploy to Vercel

1. Import the repository in Vercel. `vercel.json` has the build settings.
2. Add the environment variable `SESSION_SECRET`: at least 32 random characters.
3. Deploy. There is no database to set up.

## How it is built

Next.js (App Router), TypeScript, Tailwind CSS, GraphQL Yoga, Apollo Client, Formik, Yup
and Recharts.

```
src/domain      The rules: approval route, permissions, totals, reports. No framework.
src/server      Session, demo data, the visitor's changes and the GraphQL API.
src/features    The screens, one folder for each part of the product.
src/components  Shared interface parts.
src/i18n        English and Arabic texts, and number and date formats.
```

### Decisions and trade-offs

- **The rules are plain functions.** The API, the pages and the tests use the same code.
  The interface never decides who may do what: it shows the actions the server allows.
- **Each visitor has a private copy of the data.** The demo data is built in code. Only the
  visitor's changes are saved, compressed and signed, in their own HttpOnly cookies. This
  needs no database and one visitor can never see the changes of another. The price is
  space: about 7 KB, after which the app asks the visitor to reset the demo.
- **Signing in is a role choice, not real security.** The cookie is signed and permissions
  are checked in every resolver, but anyone can choose any role. A real product needs real
  authentication.
- **Money is counted in whole cents**, so totals have no rounding errors.
- **Attachments are not uploaded.** The type and size are checked and only the name is
  kept.
- **Lists are filtered on the server in memory.** This is right for about 60 requests. With
  a real database, the same filter would become a query.
- **Dates are in UTC**, so the server and the browser always show the same day.
