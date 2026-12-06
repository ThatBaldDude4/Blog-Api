# Decision: [Blog-Publication]

## Context
How to handle published vs unpublished blog posts?

## Options Considered
1. One table with a 'isPublished' field
2. Two tables (one for published one for unpublished)

### Option 1
- Pros:
    - Easier to query
    - Easy to flip between published and unpublished
    - Simpler
- Cons:
    - Improper filtering could expose unpublished posts
### Option 2
- Pros:
    - More explicit
- Cons:
    - Requires more complex table logic to go from
    published to unpublished and vice versa

## Decision
Option 1

## Reasoning
Pros outweighed cons along with a simpler design

## Consequences
- Published and Unpublished posts share same structure
- Requires filtering between published and unpublished
- Publishing a post requires updating a field rather then moving records