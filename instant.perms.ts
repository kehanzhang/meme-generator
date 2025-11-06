/**
 * InstantDB Permissions
 *
 * Storage permissions configuration for meme uploads
 */

export default {
  // Storage permissions for file uploads
  $files: {
    allow: {
      // Anyone can view memes (public sharing platform)
      view: "true",

      // Only authenticated users can upload, and only to their own directory
      create: "isOwner",

      // Only owners can delete their own files
      delete: "isOwner",
    },
    bind: [
      // Users can only upload to memes/{userId}/ directory
      "isOwner",
      "data.path.startsWith('memes/' + auth.id + '/')",
    ],
  },

  // Database permissions
  memes: {
    allow: {
      // Anyone can view memes
      view: "true",

      // Only authenticated users can create memes
      create: "isAuthenticated",

      // Only owners can update/delete their memes (check via link)
      update: "isOwner",
      delete: "isOwner",
    },
    bind: [
      // For CREATE: just check authentication (links don't exist yet)
      "isAuthenticated",
      "auth.id",

      // For UPDATE/DELETE: check owner link (links already exist)
      "isOwner",
      "auth.id in data.ref('owner.id')",
    ],
  },

  // Vote permissions
  votes: {
    allow: {
      // Anyone can view votes (to see vote counts)
      view: "true",

      // Only authenticated users can create votes
      create: "isAuthenticated",

      // Only the voter can delete their own vote (for unvoting)
      delete: "isVoter",
    },
    bind: [
      // For CREATE: just check authentication (links don't exist yet)
      "isAuthenticated",
      "auth.id",

      // For DELETE: check user link (links already exist)
      "isVoter",
      "auth.id in data.ref('user.id')",
    ],
  },
};
