# InstantDB Setup Guide

This guide will help you set up the database schema for the Meme Share app in your InstantDB dashboard.

## Schema Configuration

Go to your InstantDB dashboard at https://instantdb.com/dash and navigate to your app (`5e275deb-e998-4b3c-88c1-9d75e3686e64`).

### Collections

You need to create two collections: `memes` and `votes`

#### 1. Memes Collection

**Attributes:**
- `id` (string) - Auto-generated
- `title` (string) - Required
- `imageUrl` (string) - URL from InstantDB Storage
- `userId` (string) - Reference to user
- `createdAt` (number) - Timestamp
- `voteCount` (number) - Default: 0

**Indexes:**
- Index on `userId` for querying user's memes
- Index on `createdAt` for sorting by newest
- Index on `voteCount` for sorting by top voted

#### 2. Votes Collection

**Attributes:**
- `id` (string) - Auto-generated
- `userId` (string) - Reference to user
- `memeId` (string) - Reference to meme
- `createdAt` (number) - Timestamp

**Indexes:**
- Composite unique index on `userId` + `memeId` to prevent duplicate votes
- Index on `memeId` for querying votes by meme

## Permissions (Optional)

For better security, you can set up the following permission rules in InstantDB:

### Memes Permissions
```javascript
// Users can read all memes
read: true

// Users can only create memes if authenticated
create: auth.id != null

// Users can only update their own memes
update: data.userId == auth.id

// Users can only delete their own memes
delete: data.userId == auth.id
```

### Votes Permissions
```javascript
// Users can read all votes
read: true

// Users can only create votes if authenticated
create: auth.id != null

// Users can only delete their own votes
delete: data.userId == auth.id

// Prevent updating votes
update: false
```

## Authentication Setup

InstantDB Auth is already configured in the app with magic link (6-digit code).

Make sure email authentication is enabled in your InstantDB dashboard:
1. Go to the Auth section
2. Enable "Email Magic Link"
3. Configure your email settings (sender name, etc.)

## Storage Setup

The app uses InstantDB Storage for image uploads. Storage should be enabled by default in your InstantDB app.

**Storage Settings:**
- Max file size: 10MB (recommended)
- Allowed file types: image/png, image/jpeg, image/jpg, image/webp
- Public read access: Enabled (so meme images can be viewed by all users)

## Testing the Schema

After setting up the schema:

1. Start the app: `npm run dev`
2. Sign in with your email
3. Create a test meme
4. Check the InstantDB dashboard to verify:
   - A meme record was created in the `memes` collection
   - The image was uploaded to Storage
   - Votes are created in the `votes` collection when you upvote

## Troubleshooting

**"Transaction failed" errors:**
- Check that all required attributes are defined in the schema
- Verify permissions allow the operation
- Check browser console for detailed error messages

**Images not loading:**
- Verify Storage is enabled
- Check that public read access is enabled for Storage
- Ensure the image URLs are valid

**Votes not working:**
- Check the unique index on `userId` + `memeId` is set up
- Verify vote permissions allow creation and deletion

## Schema JSON (for reference)

If InstantDB supports JSON schema import, you can use this:

```json
{
  "collections": {
    "memes": {
      "attributes": {
        "title": { "type": "string", "required": true },
        "imageUrl": { "type": "string", "required": true },
        "userId": { "type": "string", "required": true },
        "createdAt": { "type": "number", "required": true },
        "voteCount": { "type": "number", "default": 0 }
      },
      "indexes": [
        { "fields": ["userId"] },
        { "fields": ["createdAt"] },
        { "fields": ["voteCount"] }
      ]
    },
    "votes": {
      "attributes": {
        "userId": { "type": "string", "required": true },
        "memeId": { "type": "string", "required": true },
        "createdAt": { "type": "number", "required": true }
      },
      "indexes": [
        { "fields": ["userId", "memeId"], "unique": true },
        { "fields": ["memeId"] }
      ]
    }
  }
}
```

Note: InstantDB may use a different schema format. Check their documentation for the exact syntax.

