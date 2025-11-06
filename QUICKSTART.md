# Quick Start Guide

## 5-Minute Setup

### 1. Install Dependencies (Done ✓)
```bash
npm install
```

### 2. Set Up InstantDB Schema

Go to https://instantdb.com/dash and open your app:
**App ID:** `5e275deb-e998-4b3c-88c1-9d75e3686e64`

#### Create Collections

**Collection 1: memes**
Add these attributes:
- `title` (string)
- `imageUrl` (string)
- `userId` (string)
- `createdAt` (number)
- `voteCount` (number)

**Collection 2: votes**
Add these attributes:
- `userId` (string)
- `memeId` (string)
- `createdAt` (number)

**Important:** Create a unique index on votes: `userId + memeId` to prevent duplicate votes.

### 3. Enable Authentication

In your InstantDB dashboard:
1. Go to **Auth** section
2. Enable **Email Magic Link**
3. Save changes

### 4. Enable Storage

In your InstantDB dashboard:
1. Go to **Storage** section
2. Enable storage
3. Allow public read access (so images can be viewed)

### 5. Start the App

```bash
npm run dev
```

Open http://localhost:3000 in your browser!

## First Steps

1. **Sign In**
   - Enter your email
   - Check your email for the 6-digit code
   - Enter the code to sign in

2. **Create Your First Meme**
   - Click the "Create" tab
   - Select a template or upload an image
   - Click on the canvas to add text
   - Drag text boxes to position them
   - Customize font size and colors
   - Add a title
   - Click "Publish Meme"

3. **Explore the Feed**
   - Click the "Feed" tab
   - See all published memes
   - Click the upvote button to vote
   - Sort by "Newest" or "Top Voted"

## Troubleshooting

**Can't sign in?**
- Check that Email Magic Link is enabled in InstantDB dashboard
- Check your spam folder for the code email

**Can't publish memes?**
- Make sure the `memes` collection exists in InstantDB
- Verify Storage is enabled
- Check browser console for errors

**Votes not working?**
- Verify the `votes` collection exists
- Make sure the unique index on `userId + memeId` is created

**Images not loading?**
- Check Storage is enabled
- Verify public read access is enabled

## Need More Help?

See detailed documentation in:
- **README.md** - Full project overview
- **INSTANTDB_SETUP.md** - Detailed schema setup
- **SUMMARY.md** - Implementation details

## Development Commands

```bash
# Start dev server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## What's Included

✅ Magic link authentication (6-digit code)  
✅ Meme creation with canvas editor  
✅ Image upload to cloud storage  
✅ Real-time meme feed  
✅ Upvote/downvote system  
✅ Sort by newest or top voted  
✅ Responsive design  
✅ Delete your own memes  

Enjoy creating and sharing memes! 🎉

