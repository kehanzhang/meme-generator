# Meme Share

A full-stack meme creation and sharing platform built with React and InstantDB.

## Features

- **Authentication**: Magic link authentication with 6-digit code via InstantDB Auth
- **Meme Creation**: Interactive canvas-based meme editor with text overlays
- **Image Storage**: Upload custom images or use built-in templates via InstantDB Storage
- **Social Voting**: Upvote your favorite memes with real-time vote counts
- **Real-time Updates**: Live feed updates powered by InstantDB
- **Responsive Design**: Clean, minimalist UI that works on all devices

## Tech Stack

- **Frontend**: React 18 with Vite
- **Database**: InstantDB
- **Storage**: InstantDB Storage
- **Authentication**: InstantDB Auth (Magic Link)
- **Styling**: CSS with CSS Variables

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn

### Installation

1. Clone the repository
2. Install dependencies:

```bash
npm install
```

### Running the App

Start the development server:

```bash
npm run dev
```

The app will be available at `http://localhost:3000`

### Building for Production

```bash
npm run build
npm run preview
```

## How to Use

1. **Sign In**: Enter your email and receive a 6-digit code to sign in
2. **Create a Meme**: 
   - Click "Create" tab
   - Select a template or upload your own image
   - Add text boxes and customize them
   - Enter a title and publish
3. **Browse Memes**: View memes sorted by newest or top voted
4. **Vote**: Click the upvote button to vote for memes you like
5. **Delete**: Remove your own memes if needed

## InstantDB Schema

The app uses the following collections:

### `memes`
- `id`: Unique identifier
- `title`: Meme title
- `imageUrl`: URL from InstantDB Storage
- `userId`: Creator's user ID
- `createdAt`: Timestamp
- `voteCount`: Number of upvotes

### `votes`
- `id`: Unique identifier
- `userId`: Voter's user ID
- `memeId`: Reference to meme
- `createdAt`: Timestamp

## Project Structure

```
src/
├── components/
│   ├── Auth.jsx          # Magic link authentication
│   ├── Auth.css
│   ├── MemeEditor.jsx    # Meme creation canvas
│   ├── MemeEditor.css
│   ├── MemeFeed.jsx      # Feed with voting
│   └── MemeFeed.css
├── App.jsx               # Main app component
├── App.css
├── instant.js            # InstantDB configuration
├── main.jsx             # React entry point
└── index.css            # Global styles
```

## License

MIT

