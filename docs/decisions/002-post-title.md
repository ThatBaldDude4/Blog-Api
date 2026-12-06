# Decision: [Title]

## Context
Should posts table have a "title" field

## Options Considered
1. Yes
2. No

### Option 1
- Pros:
    - Allows client to handle title as a seperate entity
    - Allows for rendering of just title
- Cons:
    - Requires additional validation for title
    - Adds another field to manage

### Option 2
- Pros:
    - Less complex table schema
- Cons:
    - Harder to apply logic to just the title

## Decision
Option 1

## Reasoning
1. Will want to render lists of just the title
2. Will want client to be able to render title as a header without complex logic

## Consequences
- Titles can be retrieved independently of post content.
- The API must account for titles when creating and updating posts.
- Titles and post content can be validated independently.