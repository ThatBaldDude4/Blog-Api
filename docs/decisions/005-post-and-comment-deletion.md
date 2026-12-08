# ADR: Post and Comment Deletion

## Context
Determine how posts and comments should be handled when a user or post is deleted.

## Options
1. Delete all comments associated with a deleted post.
2. Preserve comments and set their associated post foreign key to `null`.

## Decision
Option 2. When a user is deleted, all posts and comments authored by that user are deleted. Comments written by other users on deleted posts are preserved.

## Reasoning
Users should retain access to their comment history regardless of whether another user deletes their post.

## Implementation
- Use `onDelete: Cascade` for user-to-post and user-to-comment relationships.
- Use `onDelete: SetNull` for the post-to-comment relationship.
- Make the comment's `post_id` and `post` fields optional.

## Consequences
Comments can exist without an associated post. The client must account for this when displaying a user's comment history.