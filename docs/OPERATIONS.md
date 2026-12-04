# WOWgAIm Operations Notes

## Provision the first administrator

There is intentionally no public API for granting administrator privileges. After deploying the application and creating the intended operator account, promote that account directly in the production database using a controlled database session:

```sql
UPDATE "User"
SET "role" = 'ADMIN'
WHERE "email" = lower('admin@example.com');
```

Verify that exactly one row was updated. Keep administrator access limited to named operators and protect database credentials. Do not expose role assignment in public registration or profile APIs.

## Rate limiting

The API currently applies a small in-process rate limiter:
- Authentication login, registration and refresh: 10 requests per minute per IP and route.
- Other API traffic: 120 requests per minute per IP.

For deployments behind a trusted reverse proxy, set `TRUST_PROXY_HOPS=1` only when exactly one trusted proxy sits in front of the API. Restrict direct access to the application port so clients cannot bypass that proxy. Do not enable proxy trust for an API exposed directly to the internet.

The limiter is process-local and is not suitable as the final control for multiple API instances. Before horizontal scaling, replace it with a shared Redis-backed limiter and configure a trusted proxy chain explicitly.

## Moderation safeguards

- Administrator authorization is checked against the database on every admin request.
- Suspending a user revokes their active refresh sessions; access-token validation also checks suspension state.
- Administrator accounts cannot be suspended through the current self-service moderation workflow.
- Report target identifiers are UUID-validated, target existence is checked, and duplicate open reports by the same reporter are rejected.
- Privileged moderation changes are recorded in `AuditEvent`.
- Review the report context before applying a suspension. Reinstatement is available through the protected admin API.
