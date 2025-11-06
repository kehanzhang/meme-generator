# Meme Generator - Full Stack App

A full-stack meme generator built with Next.js and InstantDB. Create memes, post them to a feed, and vote on community submissions.

## Features

- **Meme Creation**: Interactive canvas-based meme editor with:
  - Multiple built-in meme templates
  - Custom image upload
  - Draggable, resizable text boxes
  - Custom text colors and borders
  - Multi-line text support
  
- **Authentication**: Passwordless login via magic link (6-digit code sent to email)

- **Meme Feed**: View all posted memes with:
  - Real-time updates
  - Upvoting system
  - Creator attribution
  
- **InstantDB Integration**:
  - Real-time database
  - File storage for meme images
  - Magic code authentication

## Tech Stack

- **Frontend**: Next.js 15, React 18, TypeScript
- **Backend**: InstantDB (real-time database + storage + auth)
- **Styling**: CSS with custom design system

## Getting Started

### Prerequisites

- Node.js 18+ installed
- InstantDB account and app ID

### Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```

3. Create a `.env.local` file with your InstantDB app ID:
   ```
   NEXT_PUBLIC_INSTANTDB_APP_ID=your-app-id-here
   ```

4. Run the development server:
   ```bash
   npm run dev
   ```

5. Open [http://localhost:3000](http://localhost:3000) in your browser

## Usage

### Creating a Meme

1. Navigate to the home page
2. Select a template or upload your own image
3. Click on the canvas to add text boxes
4. Drag text boxes to position them
5. Use the resize handles to scale text
6. Customize text color and border color
7. Click "Post to Feed" to share (requires sign-in)

### Viewing and Voting

1. Navigate to the Feed page
2. Browse memes posted by the community
3. Click the thumbs up button to upvote (requires sign-in)
4. Click again to remove your vote

### Authentication

1. Click "Sign In" in the navigation
2. Enter your email address
3. Check your email for a 6-digit code
4. Enter the code to complete sign-in

## Project Structure

```
├── app/
│   ├── page.tsx          # Home page (meme creator)
│   ├── feed/             # Feed page
│   ├── login/            # Login page
│   ├── layout.tsx        # Root layout
│   └── globals.css       # Global styles
├── components/
│   ├── MemeCanvas.tsx    # Meme editor component
│   └── Navigation.tsx    # Navigation bar
├── lib/
│   └── db.ts            # InstantDB client
├── instant.schema.ts     # Database schema definition
└── public/
    └── assets/          # Meme templates
```

## Database Schema

The app uses InstantDB with the following schema:

- **users**: Email, creation date
- **memes**: Caption, image path, image URL, creation date, owner reference
- **votes**: Meme reference, user reference, creation date

Relationships:
- Users → Memes (one-to-many)
- Users → Votes (one-to-many)
- Memes → Votes (one-to-many)

## License

MIT

