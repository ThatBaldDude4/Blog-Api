# API Permissions

Authors inherit all permissions granted to authenticated users.

## Permissions Matrix

| Action | Unauthenticated | Authenticated | Author |
|---|:---:|:---:|:---:|
| **Authentication** | | | |
| Create account | Yes | Yes | Yes |
| Log in | Yes | Yes | Yes |
| **Posts** | | | |
| View all published posts | Yes | Yes | Yes |
| View individual published post | Yes | Yes | Yes |
| View own unpublished posts | No | Own only | Own only |
| View another user's unpublished posts | No | No | No |
| Create post | No | No | Yes |
| Update post | No | No | Own only |
| Publish post | No | No | Own only |
| Unpublish post | No | No | Own only |
| Delete post | No | No  | Own only |
| **Comments** | | | |
| View published post comments | Yes | Yes | Yes |
| View unpublished post comments | No | No | Own post only |
| Comment on published post | No | Yes | Yes |
| Comment on unpublished post | No | No | Own post only |
| Delete comment | No | Own only | Own only |
| **Likes** | | | |
| Like published post | No | Yes | Yes |
| Unlike published post | No | Yes | Yes |
| Like comment on published post | No | Yes | Yes |
| Unlike comment on published post | No | Yes | Yes |
| Like unpublished content | No | No | No |
| Unlike unpublished content | No | No | No |
| **Users** | | | |
| Retrieve own user record | No | Yes | Yes |
| Retrieve another user's public profile | Yes | Yes | Yes |
| Delete own account | No | Yes | Yes |
| Delete another user's account | No | No | No |

## Resource Visibility Matrix

| Resource | Guest | Non-owner | Owner |
|---|:---:|:---:|:---:|
| Published post | Yes | Yes | Yes |
| Published post comments | Yes | Yes | Yes |
| Unpublished post | No | No | Yes |
| Unpublished post comments | No | No | Yes |
| Password hash | No | No | No |

## Authorization Rules

- Published content is publicly accessible.
- Interacting with content requires authentication.
- Creating, updating, and publishing posts requires author status.
- Updating, publishing, and deleting posts requires ownership.
- Users can only delete their own comments.
- Users can only delete their own accounts.
- Users must verify their credentials before deleting their accounts.
- Unpublishing a post preserves existing comments and likes.
- Unpublished posts and their comments are only visible to the post owner.
- Unpublished posts can only receive new comments from the post owner and cannot receive new likes.- Password hashes must never be returned to the client.
- Users who lose author privileges retain access to their existing
  posts and may delete them, but cannot update or publish them.

## Authentication Middleware

| Middleware | Responsibility |
|---|---|
| authenticateToken | Verify JWT and populate req.user |
| isAuthor | Verify authenticated user has author privileges |
| validate | Validate incoming request data |

Public routes do not require authentication middleware.
Protected routes must execute authenticateToken before any
middleware or controller that accesses req.user.