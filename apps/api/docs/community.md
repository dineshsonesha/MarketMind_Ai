# Community module

The community is part of the existing MarketMind application. Its API is served by NestJS under `/api/v1/community`, uses the existing Clerk identity and `UserProfile` records, and stores community data in MongoDB through Prisma.

## Database

The schema is in `prisma/schema.prisma` and expects a MongoDB connection string in `DATABASE_URL` (for example, `mongodb://localhost:27017/marketmind`). Apply the schema to the configured database from `apps/api` with:

```powershell
npx prisma db push --schema=prisma\schema.prisma
npx prisma generate --schema=prisma\schema.prisma
```

Prisma's MongoDB connector uses `db push`; it does not support Prisma Migrate. Review the proposed changes and back up production data before applying schema changes to a production database. After switching the datasource provider, regenerate the Prisma client and restart the API.

`UserProfile` stores the community username, short bio, and suspension state. Community records refer to that existing profile rather than copying Clerk user data:

| Model | Purpose and constraints |
| --- | --- |
| `CommunityPost` | User post, optional title/ticker/category/image, sentiment, and hashtags; indexed by recency, ticker, and author. |
| `CommunityComment` | Post comments and one-level replies; cascades with the post and indexes post/parent/recency. |
| `CommunityLike` | Unique per `(postId, userId)`. |
| `CommunityFollow` | Unique per `(followerId, followedId)` and disallows self-follow in the service. |
| `CommunitySavedPost` | Unique per `(postId, userId)`. |
| `CommunityNotification` | Recipient, actor, optional post/comment, read timestamp, and unique optional deduplication key. |
| `CommunityReport` | Unique per reporter and reported target; tracks open/reviewed/dismissed state and moderator notes. |

MongoDB stores the model IDs in `_id` and related IDs as strings. MongoDB does not enforce relational foreign keys; Prisma emulates relation behavior. User-generated text is validated and rendered as plain text; the application does not interpret it as HTML.

## Authentication and operations

All community endpoints below require `Authorization: Bearer <Clerk session token>`. The API verifies the token with `CLERK_SECRET_KEY`, resolves the existing `UserProfile`, and rejects suspended profiles. Clerk account synchronization must have created the profile before the user can participate. Configure `WEB_URL` to match the web application's authorized origin.

Image uploads accept PNG, JPEG, or WebP up to 4 MB and validate the file signature. Files are stored under `COMMUNITY_UPLOAD_DIR` or `apps/api/uploads/community`; configure a durable, backed-up location for deployments where local disk is ephemeral. Public media responses are immutable and served with restrictive content headers.

Post, comment, report, and upload rate limits currently use in-process memory. They are suitable only for a single API process; deploy a shared rate-limit store before running multiple API instances. Feed pagination uses 20 records per page. Trending is based on recent post likes/comments and recency; sidebar stock rankings are discussion counts only, not stock prices or performance.

## Endpoints

| Method and path | Description |
| --- | --- |
| `GET /api/v1/community/overview` | Recent discussion trends, popular hashtags, active contributors, suggested profiles, and highlights. |
| `GET /api/v1/community/posts?page=&sort=&symbol=&hashtag=` | Personalized feed; `sort` is `latest`, `trending`, `popular`, or `following`. |
| `GET /api/v1/community/posts/mine?page=` | Authenticated user's posts. |
| `GET /api/v1/community/posts/saved?page=` | Authenticated user's saved posts. |
| `GET /api/v1/community/posts/:postId` | Fetch one discussion, used by shared post links. |
| `POST /api/v1/community/posts` | Create a post. |
| `PATCH /api/v1/community/posts/:postId` | Update supplied post fields; only the author may edit. |
| `DELETE /api/v1/community/posts/:postId` | Delete an owned post. |
| `POST` / `DELETE /api/v1/community/posts/:postId/like` | Like or unlike; the unique database key prevents duplicate likes. |
| `POST` / `DELETE /api/v1/community/posts/:postId/save` | Save or unsave a discussion. |
| `GET /api/v1/community/posts/:postId/comments` | Read top-level comments and their replies. |
| `POST /api/v1/community/posts/:postId/comments` | Add a comment or reply. |
| `PATCH` / `DELETE /api/v1/community/comments/:commentId` | Edit or delete an owned comment. |
| `POST /api/v1/community/posts/:postId/report` | Report a post for review. |
| `POST /api/v1/community/comments/:commentId/report` | Report a comment for review. |
| `POST` / `DELETE /api/v1/community/users/:userId/follow` | Follow or unfollow a profile. |
| `GET /api/v1/community/profiles/:userId` | View a profile, counts, follow state, and recent posts. |
| `PUT /api/v1/community/profile` | Update the authenticated user's username and bio. |
| `POST /api/v1/community/uploads` | Upload one validated image in the `image` multipart field. |
| `GET /api/v1/community/media/:filename` | Serve an uploaded image. |
| `GET /api/v1/community/notifications?page=` | Read notifications and the unread count. |
| `PATCH /api/v1/community/notifications/read` | Mark all notifications read. |
| `PATCH /api/v1/community/notifications/:notificationId/read` | Mark one notification read. |
| `GET /api/v1/community/admin/activity` | Admin-only community counts. |
| `GET /api/v1/community/admin/posts?page=` | Admin-only recent post list. |
| `DELETE /api/v1/community/admin/posts/:postId` | Admin-only post removal. |
| `DELETE /api/v1/community/admin/comments/:commentId` | Admin-only comment removal. |
| `GET /api/v1/community/admin/reports?page=` | Admin-only reports with the reported content. |
| `PATCH /api/v1/community/admin/reports/:reportId` | Admin-only resolve/dismiss action and moderator note. |
| `PATCH /api/v1/community/admin/users/:userId/suspension` | Admin-only suspend or reinstate a community profile. |

Admin routes additionally require the database profile role `ADMIN` or `SUPER_ADMIN`; authorization is enforced in the API service, not by the admin page alone.
