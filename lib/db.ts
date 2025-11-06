import { init } from "@instantdb/react";

const APP_ID = process.env.NEXT_PUBLIC_INSTANTDB_APP_ID;

if (!APP_ID) {
  throw new Error("Missing NEXT_PUBLIC_INSTANTDB_APP_ID in your .env.local file");
}

// Initialize InstantDB
export const db = init({ appId: APP_ID });

export type DB = typeof db;

