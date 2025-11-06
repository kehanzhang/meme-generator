// Docs: https://www.instantdb.com/docs/modeling-data

import { i } from "@instantdb/core";

const _schema = i.schema({
  entities: {
    "$files": i.entity({
      "path": i.string().unique().indexed(),
      "url": i.string().optional(),
    }),
    "$users": i.entity({
      "email": i.string().unique().indexed().optional(),
      "imageURL": i.string().optional(),
      "type": i.string().optional(),
    }),
    "memes": i.entity({
      "caption": i.string(),
      "imagePath": i.string(),
      "imageUrl": i.string(),
      "createdAt": i.number(),
      "authorEmail": i.string().optional(),
    }),
    "votes": i.entity({
      "createdAt": i.number(),
      "userMemeKey": i.string().unique(), // Composite key: userId_memeId
    }),
  },
  links: {
    "$usersLinkedPrimaryUser": {
      "forward": {
        "on": "$users",
        "has": "one",
        "label": "linkedPrimaryUser",
        "onDelete": "cascade"
      },
      "reverse": {
        "on": "$users",
        "has": "many",
        "label": "linkedGuestUsers"
      }
    },
    "memeOwner": {
      "forward": {
        "on": "memes",
        "has": "one",
        "label": "owner"
      },
      "reverse": {
        "on": "$users",
        "has": "many",
        "label": "ownedMemes"
      }
    },
    "voteToMeme": {
      "forward": {
        "on": "votes",
        "has": "one",
        "label": "meme"
      },
      "reverse": {
        "on": "memes",
        "has": "many",
        "label": "votes"
      }
    },
    "voteToUser": {
      "forward": {
        "on": "votes",
        "has": "one",
        "label": "user"
      },
      "reverse": {
        "on": "$users",
        "has": "many",
        "label": "votesGiven"
      }
    }
  },
  rooms: {}
});

// This helps Typescript display nicer intellisense
type _AppSchema = typeof _schema;
interface AppSchema extends _AppSchema {}
const schema: AppSchema = _schema;

export type { AppSchema }
export default schema;
