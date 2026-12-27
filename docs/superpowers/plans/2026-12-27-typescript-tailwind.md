# TypeScript, Tailwind and separated workspace
- Preserve existing V2 features, routes, styles, backend, Supabase schemas and API contracts.
- Move apps/web -> frontend and apps/api -> backend; retain one root npm workspace, separate package manifests/scripts and root convenience commands.
- Convert all React routes/components to TSX, libraries to TS. Strict type checking: typed templates, invitations, RSVP, API responses, forms, params and props.
- Configure Tailwind v4 PostCSS; preserve existing theme and intentional complex styles, use utilities for layout, alignment, and shared controls. Skip global Preflight reset to avoid unintended visual regressions.
- Verify npm install/lockfile, TypeScript no-emit, API test suite, Next build and route smoke; commit without force.
