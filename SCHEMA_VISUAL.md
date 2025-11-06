# Database Schema Visual Guide

## Collections Overview

```
┌─────────────────────────────────────────────────────────┐
│                    InstantDB Schema                     │
└─────────────────────────────────────────────────────────┘

┌──────────────────────┐          ┌──────────────────────┐
│       USERS          │          │       MEMES          │
│  (Built-in by       │          │                      │
│   InstantDB Auth)   │◄─────────│  - id (string)       │
│                     │          │  - title (string)    │
│  - id (string)      │          │  - imageUrl (string) │
│  - email (string)   │          │  - userId (string) ─┐│
│                     │          │  - createdAt (num)   ││
└──────────────────────┘          │  - voteCount (num)   ││
                                  └──────────────────────┘│
                                           ▲              │
                                           │              │
                                  ┌────────┴────────┐     │
                                  │                 │     │
                                  │                 │     │
                         ┌──────────────────────┐   │     │
                         │       VOTES          │   │     │
                         │                      │   │     │
                         │  - id (string)       │   │     │
                         │  - userId (string) ──┼───┘     │
                         │  - memeId (string) ──┼─────────┘
                         │  - createdAt (num)   │
                         │                      │
                         │  UNIQUE INDEX:       │
                         │  (userId, memeId)    │
                         └──────────────────────┘
```

## Relationships

### User → Memes (One to Many)
- One user can create many memes
- Each meme belongs to one user
- Relationship: `memes.userId` → `users.id`

### User → Votes (One to Many)
- One user can cast many votes
- Each vote belongs to one user
- Relationship: `votes.userId` → `users.id`

### Meme → Votes (One to Many)
- One meme can receive many votes
- Each vote is for one meme
- Relationship: `votes.memeId` → `memes.id`

### Unique Constraint
- A user can only vote once per meme
- Enforced by unique index on `(userId, memeId)`

## Data Flow

### Creating a Meme

```
1. User uploads image
   ↓
2. Image stored in InstantDB Storage
   ↓
3. Returns image URL
   ↓
4. Create meme record:
   {
     id: auto-generated,
     title: "My Meme",
     imageUrl: "https://storage.instantdb.com/...",
     userId: current_user.id,
     createdAt: Date.now(),
     voteCount: 0
   }
```

### Voting on a Meme

```
1. User clicks upvote button
   ↓
2. Check if already voted (query votes table)
   ↓
3a. If NOT voted:
    - Create vote record
    - Increment meme.voteCount
    ↓
3b. If ALREADY voted:
    - Delete vote record
    - Decrement meme.voteCount
```

### Querying the Feed

```
Query:
{
  memes: {
    $: {
      order: { createdAt: 'desc' }  // or voteCount for top
    }
  },
  votes: {}
}

Returns:
{
  memes: [
    { id: '1', title: 'Meme 1', voteCount: 5, ... },
    { id: '2', title: 'Meme 2', voteCount: 3, ... },
  ],
  votes: [
    { userId: 'user1', memeId: '1', ... },
    { userId: 'user2', memeId: '1', ... },
  ]
}
```

## Indexes for Performance

### Memes Collection

```
Index 1: createdAt
- Purpose: Sort by newest
- Query: ORDER BY createdAt DESC

Index 2: voteCount
- Purpose: Sort by top voted
- Query: ORDER BY voteCount DESC

Index 3: userId
- Purpose: Filter by user's memes
- Query: WHERE userId = 'xxx'
```

### Votes Collection

```
Index 1: (userId, memeId) UNIQUE
- Purpose: Prevent duplicate votes
- Constraint: One vote per user per meme

Index 2: memeId
- Purpose: Get all votes for a meme
- Query: WHERE memeId = 'xxx'

Index 3: userId
- Purpose: Get all votes by a user
- Query: WHERE userId = 'xxx'
```

## Sample Data

### Memes Table
```json
[
  {
    "id": "meme_abc123",
    "title": "Big Brain Time",
    "imageUrl": "https://storage.instantdb.com/meme-1234567.png",
    "userId": "user_xyz789",
    "createdAt": 1699123456789,
    "voteCount": 42
  },
  {
    "id": "meme_def456",
    "title": "Stonks",
    "imageUrl": "https://storage.instantdb.com/meme-9876543.png",
    "userId": "user_abc123",
    "createdAt": 1699123456790,
    "voteCount": 15
  }
]
```

### Votes Table
```json
[
  {
    "id": "vote_111",
    "userId": "user_xyz789",
    "memeId": "meme_abc123",
    "createdAt": 1699123456800
  },
  {
    "id": "vote_222",
    "userId": "user_abc123",
    "memeId": "meme_abc123",
    "createdAt": 1699123456801
  }
]
```

## Real-time Updates

InstantDB automatically provides real-time updates:

```
Event: New meme created
→ All connected clients receive update
→ Feed automatically re-renders with new meme

Event: Vote added/removed
→ All clients see updated vote count
→ UI updates without refresh

Event: Meme deleted
→ Removed from all clients' feeds
→ Associated votes also deleted
```

## Security Rules (Recommended)

### Memes
```javascript
read:   true                    // Anyone can view
create: auth.id != null         // Must be logged in
update: data.userId == auth.id  // Only owner
delete: data.userId == auth.id  // Only owner
```

### Votes
```javascript
read:   true                    // Anyone can view
create: auth.id != null         // Must be logged in
update: false                   // No updates allowed
delete: data.userId == auth.id  // Only voter can remove
```

## Storage Structure

```
InstantDB Storage/
├── meme-1699123456789.png
├── meme-1699123456790.png
├── meme-1699123456791.png
└── ...

Each file:
- Max size: 10MB (recommended)
- Format: PNG (from canvas)
- Public read: Yes
- Naming: meme-{timestamp}.png
```

---

This schema is optimized for:
- ✅ Fast queries (indexed fields)
- ✅ Real-time updates (InstantDB feature)
- ✅ Data integrity (unique constraints)
- ✅ Security (user-based permissions)
- ✅ Scalability (efficient relationships)

