# OLPIRT Etheronomics — Website Migration and Launch Contract

Status: **DESIGN BASELINE COMMITTED — NOT DEPLOYED**

The website is a second product surface over the same operational control plane, not a separate static concept page. It must use real authenticated APIs, persistent data, workflow instances, provenance, and authorization checks. The current automation service binds to loopback and uses one operator token; it must not be exposed directly to browsers or the public internet.

## Experience direction: empty space as capacity

The visual system interprets the requested principles as:

- **Lack of imposed greatness:** no claims of supremacy, divine mandate, or unearned authority. The interface earns trust through visible evidence and useful capability.
- **Empty space:** generous negative space, quiet layouts, progressive disclosure, and a focus on the active task rather than decorative density.
- **Ether technologies:** translucent layers, precise connection lines, soft luminous fields, and clear boundaries between local, remote, and simulated systems.
- **OLPIRT visual fuel:** deep indigo/near-black foundations, restrained gold light, cool spectral accents, readable typography, and high-contrast accessible controls.
- **Continuity:** visible version, source, consent, last-verified state, and next safe action on every important artifact.

## Product surfaces

### A. Control plane

- Automation registry: workflows, versions, triggers, owners, permissions, and status.
- Instance console: queued/running/succeeded/failed/interrupted tasks, logs, retries, cancellation, and resource budgets.
- Event explorer: event IDs, idempotency keys, delivery attempts, dead-letter review, and replay approvals.
- Data and migration center: schema versions, migrations, backup health, restore rehearsal, and retention controls.
- Security center: active sessions, credentials metadata (never secret values), access grants, audit history, and revocation.

### B. Knowledge website

- Ɣơ / .og language laboratory with version-aware parsing, validation reports, and fixture provenance; no writer until the profile authority gate passes.
- Cultural and ethics atlas with source citations, competing interpretations, and clear separation of historical claims, scholarship, faith, and opinion.
- Agriculture knowledge network for regional growing knowledge, soil/water stewardship, seed provenance, and cooperative planning.
- Creation and mathematics laboratory with interactive, explainable explorations.
- Celestial and ancestral library for astronomy, cultural sky traditions, oral-history stewardship, and consent-aware genealogy.
- Research gateway that distinguishes peer-reviewed evidence, public-health guidance, hypotheses, and speculation.

## Runtime integration boundary

The browser must never hold the automation operator token. Use a same-origin backend-for-frontend (BFF):

1. Browser authenticates using secure, HttpOnly, SameSite cookies.
2. BFF validates session, CSRF protection, role, resource scope, and requested action.
3. BFF calls the private automation service over a private network with server-held credentials.
4. High-impact operations create an approval request rather than executing immediately.
5. Every accepted/rejected action writes an append-only, privacy-minimized audit record.
6. Responses expose status and safe metadata, not secrets or unrestricted raw logs.

The current loopback service is a local prototype and cannot satisfy this boundary by itself. Public launch is blocked until the BFF, identity, session lifecycle, scoped authorization, rate limits, and gateway security tests exist.

## Migration strategy

1. Inventory existing pages, routes, content, assets, and external links; preserve the current Genesis 38 companion site and its data.
2. Create a separate Etheronomics site package and route namespace; do not overwrite the existing root page.
3. Define shared design tokens and accessible component primitives.
4. Build server-rendered or statically generated research pages backed by a versioned content API; keep private operational views authenticated.
5. Add BFF endpoints for jobs, instances, events, knowledge records, and approval requests.
6. Migrate content in batches with stable IDs, source provenance, checksums, and reversible redirects.
7. Run visual, accessibility, contract, auth, permission, load, backup, and restore tests.
8. Stage deployment behind a private preview; verify rollback and data restoration before public release.

## Launch gates

- G1: source and content inventory complete.
- G2: identity, BFF, CSRF, scoped permissions, and secret isolation pass.
- G3: automation persistence and event delivery pass restart/replay tests.
- G4: content migration preserves IDs, provenance, and checksums.
- G5: accessibility, security, and performance checks pass.
- G6: backup/restore and rollback rehearsal pass.
- G7: explicit operator approval for public deployment.

No launch claim is valid until the deployed URL, build SHA, test report, and rollback target are recorded.

## Safety and trust constraints

The platform can host the user's spiritual framework and compare ethical traditions, but it must not claim to enforce divine law or override human rights and applicable law. Family features are consent-based and safety-aware. Health research is navigation and evidence literacy, not diagnosis or a promise of cures. Browser automation is restricted to authorized targets and explicit user-approved actions.
