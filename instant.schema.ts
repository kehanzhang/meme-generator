import { i } from "@instantdb/react";

// Define the schema for the meme app
const graph = i.graph(
  {
    users: i.entity({
      email: i.string().unique().indexed(),
      createdAt: i.number(),
    }),
    memes: i.entity({
      caption: i.string(),
      imagePath: i.string(),
      imageUrl: i.string(),
      createdAt: i.number(),
    }),
    votes: i.entity({
      createdAt: i.number(),
    }),
  },
  {
    userMemes: {
      forward: {
        on: "memes",
        has: "one",
        label: "owner",
      },
      reverse: {
        on: "users",
        has: "many",
        label: "memes",
      },
    },
    memeVotes: {
      forward: {
        on: "votes",
        has: "one",
        label: "meme",
      },
      reverse: {
        on: "memes",
        has: "many",
        label: "votes",
      },
    },
    userVotes: {
      forward: {
        on: "votes",
        has: "one",
        label: "user",
      },
      reverse: {
        on: "users",
        has: "many",
        label: "votes",
      },
    },
  }
);

export default graph;

