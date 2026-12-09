# ADR: Authentication

## Context
The API needs to authenticate users across multiple clients.

## Options
- Session-based authentication using Passport.
- JWT authentication using Passport.
- JWT authentication using custom middleware.

## Decision
Use JWT authentication with custom middleware. Verify login credentials using bcrypt and generate an expiring JWT containing minimal user information. Clients send the token through the Authorization header using the Bearer scheme.

## Reasoning
- Stateless authentication eliminates the need for server-side session storage.
- Custom middleware is simple enough that Passport is unnecessary.
- Token expiration limits the lifetime of issued credentials.

## Consequences
- Clients are responsible for storing tokens and handling expiration.
- Users must log in again after expiration until refresh tokens are implemented.
- Request validation will be handled separately.