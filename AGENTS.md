# Agency Website Agent Instructions

This repository is the public-safe static website boundary for the fourteen
agency verticals. Keep private Solo Empire dashboard code, API routes, client
records, candidate data, threat data, transaction data, credentials, and
environment files outside this repository.

Before changing Next.js code, read the relevant guides under
`node_modules/next/dist/docs/`. Keep the app static-export compatible: no
database, authentication, server actions, API rewrites, or private backend
calls.

Use the package-local commands in `Taskfile.yml` and keep product build/test
implementation here rather than adding it to the Solo Empire root Taskfile.
Do not commit, push, deploy, buy domains, or add inquiry collection without
explicit owner approval and the readiness gates in the source business docs.
Approved on 2026-12-25: links out to the intake forms of Technology, Talent and Real
Estate (`lib/intake.ts`). Every other vertical stays closed, and no form or data lives here.
Approved on 2027-01-02: two small links at the end of a page, and no others: the home page to `/agencies/`, and
`/agencies/` to https://bookchaowalit.com/. The shared header and footer carry neither.
