# Decision: [Likes-and-Comments-Structure]

## Context
Should likes and comments have their own tables?

## Likes
**Decision:** Store likes as an array of user IDs.

**Reasoning:**
- Likes don't require any additional data.
- Liking/unliking simply adds/removes a user ID.
- Avoids unnecessary table complexity.

## Comments
**Decision:** Store comments in a separate table.

**Reasoning:**
- Comments contain multiple fields (created_at, user_id,
  likes, post_id).
- Adding comments doesn't require updating the post record.

## Consequences
- Likes are managed within their parent record.
- Comments are managed independently.
- Additional like metadata may require a separate table later.
- Likes uniqueness will require additional verification as postgresql doesn't natively support arrays with only unique items