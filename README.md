# KhulaFund
An AI-powered platform helping South African SMMEs discover funding opportunities, receive personalised funding recommendations, simplify applications and track their funding journey.

## Shared dashboard update

The SMME, funder and admin portals now use one shared dashboard shell (`dashboard.html`).
The sidebar remains in place as pages load into the workspace. Each role sees its own navigation.
Existing page code, database calls, forms and authentication logic are retained.

### Run
1. Extract the ZIP to its own folder.
2. Keep these files in the same directory. For an existing deployment, merge these files into the existing project.
3. Serve the folder (for a local test, run `python -m http.server 8000` in it and open `http://localhost:8000/index.html`).
4. Sign in as an SMME, funder or admin. Existing login redirects and direct portal URLs automatically open the matching route within the dashboard.

The shared shell is implemented in dashboard.html, dashboard.css, dashboard.js and dashboard-embed.js. Do not delete the individual portal pages: they provide the page content and functionality.

The navigation is a UI integration, not a security upgrade. Existing backend access controls and client-visible API credentials require separate production security review. The legacy smme-profileee.html is preserved but is not part of the active navigation.
