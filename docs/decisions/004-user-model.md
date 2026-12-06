# Decision: User-Model

## Context
How should authors and normal users be differentiated?

## Decision
Use a single User model with a posts relationship
and an isAuthor flag that defaults to false.

## Reasoning
- Authors and normal users share the same data.
- A single model avoids duplicate authentication logic.
- The isAuthor flag allows for restricted post creation
  and publication.

## Consequences
- Users are non-authors by default.
- Protected API routes must verify isAuthor.
- Author permissions must be granted explicitly.