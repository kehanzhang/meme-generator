# Pre-Launch Checklist

Before using the app, make sure you've completed these steps:

## InstantDB Dashboard Setup

Go to: https://instantdb.com/dash  
App ID: `5e275deb-e998-4b3c-88c1-9d75e3686e64`

### 1. Schema Setup
- [ ] Created `memes` collection with attributes:
  - [ ] `title` (string)
  - [ ] `imageUrl` (string)
  - [ ] `userId` (string)
  - [ ] `createdAt` (number)
  - [ ] `voteCount` (number)

- [ ] Created `votes` collection with attributes:
  - [ ] `userId` (string)
  - [ ] `memeId` (string)
  - [ ] `createdAt` (number)

- [ ] Created unique index on `votes`: `userId + memeId`

### 2. Authentication
- [ ] Enabled Email Magic Link authentication
- [ ] Configured email sender settings (optional)
- [ ] Tested sending a magic code to your email

### 3. Storage
- [ ] Enabled Storage
- [ ] Set public read access (required for image viewing)
- [ ] Configured max file size (recommended: 10MB)

### 4. Permissions (Optional but Recommended)
- [ ] Set up read/write rules for `memes`
- [ ] Set up read/write rules for `votes`

## Local Development

- [ ] Installed dependencies (`npm install`) ✓
- [ ] Started dev server (`npm run dev`)
- [ ] Opened http://localhost:3000 in browser

## Testing

- [ ] Sign in with your email works
- [ ] Receive 6-digit code via email
- [ ] Code verification works
- [ ] Can select a template image
- [ ] Can upload custom image
- [ ] Can add text boxes to meme
- [ ] Can drag text boxes
- [ ] Can customize text (color, size, border)
- [ ] Can add a title
- [ ] Meme publishes successfully
- [ ] Image appears in Storage
- [ ] Meme appears in feed
- [ ] Can upvote memes
- [ ] Vote count updates in real-time
- [ ] Can remove own vote
- [ ] Can delete own memes
- [ ] Cannot delete other users' memes
- [ ] Sort by "Newest" works
- [ ] Sort by "Top Voted" works
- [ ] Sign out works

## Troubleshooting Done?

If you encounter issues:
- [ ] Checked browser console for errors
- [ ] Verified all collections exist in InstantDB
- [ ] Confirmed Storage is enabled
- [ ] Checked that auth is configured
- [ ] Reviewed INSTANTDB_SETUP.md
- [ ] Asked for help if needed

## Ready to Deploy?

- [ ] All tests passing
- [ ] No console errors
- [ ] Images loading correctly
- [ ] Real-time updates working
- [ ] Mobile responsive works
- [ ] Built production version (`npm run build`)
- [ ] Tested production build (`npm run preview`)

## Deployment Options

Choose one:
- [ ] Vercel (recommended for React/Vite)
- [ ] Netlify
- [ ] GitHub Pages
- [ ] Cloudflare Pages
- [ ] Your own hosting

## Post-Deployment

- [ ] Test app on production URL
- [ ] Share with friends to test multi-user
- [ ] Monitor InstantDB usage dashboard
- [ ] Set up custom domain (optional)
- [ ] Add analytics (optional)

---

**Next Steps After Checklist:**
1. Complete all items above
2. Start creating memes!
3. Share with friends
4. Monitor and iterate

Good luck! 🚀

