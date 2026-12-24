<!-- HaDay & JCDISN Security PR Checklist v1. Drop-in: copy to .github/pull_request_template.md -->
## Summary
<!-- What changes, and why? -->

## Security-sensitive areas touched
- [ ] Auth / sessions / roles
- [ ] API endpoints or database queries
- [ ] File upload / user input rendering
- [ ] Outbound requests, webhooks, or CORS
- [ ] Storage buckets / infrastructure
- [ ] AI / LLM prompts or tool calls
- [ ] Dependencies, secrets, or environment config
- [ ] None of the above (docs/static content only)

## 18-Hole Security Matrix

Automated CI = job in `.github/workflows/security-gate.yml` (all must pass). "Partial" means CI flags common patterns only; the test and reviewer checks are still required.

| # | Hole | Automated CI check | Required test | Author / reviewer check |
|---|------|--------------------|---------------|--------------------------|
| 1 | SQL injection | `sast-semgrep` | Malicious input (`' OR 1=1 --`) returns no extra rows / 400 | Parameterized queries or ORM only; no string-built SQL |
| 2 | XSS | `sast-semgrep`, `config-and-cors-guard` (raw HTML sinks) | Injected `<script>` renders as text | Escape output by default; `dangerouslySetInnerHTML`/`v-html` only with `audited-safe` + sanitizer |
| 3 | CSRF | `security-regression-tests` | Foreign-`Origin` state-changing POST rejected (403) | Anti-CSRF token or `SameSite` cookies on cookie-auth routes |
| 4 | SSRF | `sast-semgrep` | User-supplied URL to localhost / private IP / metadata endpoint blocked | Allowlist outbound hosts; block private ranges and redirects |
| 5 | Bad CORS | `config-and-cors-guard` (wildcard + credentials) | Disallowed `Origin` gets no `Access-Control-Allow-Origin` | Explicit origin allowlist; never `*` with credentials |
| 6 | RCE / command injection | `sast-semgrep`, `config-and-cors-guard` (`shell=True`), `dependency-audit` | Shell metacharacters in input are not executed | No `shell=True`/`eval`; argument arrays only |
| 7 | Prompt injection | `security-regression-tests` (AI repos) | Injected instructions in fetched/user content do not change tool behavior | Treat retrieved content as data; separate system instructions |
| 8 | Session hijacking | `security-regression-tests` | Session cookies carry `HttpOnly`, `Secure`, `SameSite`; logout/expiry invalidates | Rotate session ID on login; short expiry |
| 9 | Exposed API keys / secrets | `secrets-and-hygiene` (gitleaks + tracked `.env`/key files) | Built client bundle contains no secrets (pre-deploy check) | Secrets only in server-side env/secret store; rotate if ever committed |
| 10 | Unauthenticated endpoints | `security-regression-tests` | Private route without token returns 401 | Every new route declares its auth requirement |
| 11 | Mass assignment | `sast-semgrep`, `security-regression-tests` | Extra fields (`role`, `is_admin`, `owner_id`) are rejected or ignored | Strict allowlist schemas (Pydantic/Zod, unknown fields rejected) |
| 12 | Unverified webhooks | `security-regression-tests` | Unsigned or tampered webhook returns 401/403 | Verify signature + timestamp before processing; constant-time compare |
| 13 | Public buckets | `config-and-cors-guard` | Anonymous read of a private object fails | Private by default; short-lived signed URLs only |
| 14 | Missing input validation | `sast-semgrep`, `security-regression-tests` | Invalid type/length/format rejected with 400 | Validate all input server-side against a schema |
| 15 | Missing file-upload validation | `sast-semgrep` | Wrong magic bytes, oversized, or executable upload rejected | Check magic bytes, size cap, randomized non-executable name, store outside web root |
| 16 | Excessive AI permissions | `security-regression-tests` (AI repos) | Agent cannot call a tool outside its allowlist | Least-privilege tool allowlist; confirm destructive actions with the user |
| 17 | Privilege escalation | `security-regression-tests` | Non-admin calling admin route returns 403 | Server-side role checks; never trust client-sent roles |
| 18 | Authentication bypass / IDOR | `security-regression-tests` | User A reading/writing User B's object returns 403/404 | Enforce object ownership on every read/write |

## Author checklist
- [ ] All 5 `Security Gate` jobs pass on this PR
- [ ] New or changed routes, roles, webhooks, uploads, or AI tools have matching `@pytest.mark.security` / `test:security` tests
- [ ] Apps with auth, APIs, storage, webhooks, or AI have `.security-gate.yml` with `security-tests-required: true`
- [ ] No new `security-gate: allow` exceptions, or each one is explained below with a reviewer OK
- [ ] No secrets, tokens, or real credentials in code, fixtures, logs, or screenshots

## Reviewer checklist
- [ ] Diff reviewed against the 18-hole matrix above (Claude Code diff review)
- [ ] Authorization checked server-side for every new endpoint and object access
- [ ] Dependencies added are necessary, maintained, and pinned via lockfile
- [ ] Architect sign-off (`app-devops-security-check`) done if this is a first public launch or touches auth, API, storage, or AI permissions

Exceptions / notes:
<!-- List any security-gate allow exceptions and why they are safe. -->
