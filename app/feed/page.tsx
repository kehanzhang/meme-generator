"use client";

import { useRouter } from "next/navigation";
import { db } from "@/lib/db";
import Navigation from "@/components/Navigation";
import { id } from "@instantdb/react";
import { useState, useEffect } from "react";

export default function FeedPage() {
  const router = useRouter();
  const { user, isLoading: authLoading } = db.useAuth();

  // Query memes with owner and votes
  const { isLoading, error, data } = db.useQuery({
    memes: {
      owner: {},
      votes: {
        user: {},
      },
    },
  });

  const [votedMemes, setVotedMemes] = useState<Set<string>>(new Set());
  const [votingInProgress, setVotingInProgress] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (data?.memes && user) {
      const voted = new Set<string>();
      data.memes.forEach((meme: any) => {
        if (meme.votes?.some((vote: any) => vote.user?.id === user.id)) {
          voted.add(meme.id);
        }
      });
      setVotedMemes(voted);
    }
  }, [data, user]);

  const handleVote = async (memeId: string) => {
    if (!user) {
      alert("Please sign in to vote");
      router.push("/login");
      return;
    }

    // Prevent duplicate votes while one is in progress
    if (votingInProgress.has(memeId)) {
      return;
    }

    // Mark as voting in progress
    setVotingInProgress((prev) => new Set(prev).add(memeId));

    try {
      // Always check the actual data for existing vote
      const meme = data?.memes.find((m: any) => m.id === memeId);
      const existingVote = meme?.votes?.find((v: any) => v.user?.id === user.id);

      if (existingVote) {
        // Unvote: delete the vote
        await db.transact([
          db.tx.votes[existingVote.id].delete(),
        ]);
        setVotedMemes((prev) => {
          const newSet = new Set(prev);
          newSet.delete(memeId);
          return newSet;
        });
      } else {
        // Vote: create new vote with composite key to prevent duplicates
        const voteId = id();
        const userMemeKey = `${user.id}_${memeId}`;
        await db.transact([
          db.tx.votes[voteId].update({
            createdAt: Date.now(),
            userMemeKey: userMemeKey,
          }).link({ meme: memeId, user: user.id }),
        ]);
        setVotedMemes((prev) => new Set(prev).add(memeId));
      }
    } catch (error: any) {
      // Silently handle duplicate vote errors (unique constraint on userMemeKey)
      if (error?.message?.includes("unique") || error?.message?.includes("duplicate") || error?.message?.includes("userMemeKey")) {
        console.log("Vote already exists (caught by unique constraint)");
        return;
      }
      console.error("Failed to vote:", error);
      alert("Failed to vote. Please try again.");
    } finally {
      // Clear voting in progress
      setVotingInProgress((prev) => {
        const newSet = new Set(prev);
        newSet.delete(memeId);
        return newSet;
      });
    }
  };

  if (authLoading || isLoading) {
    return (
      <>
        <Navigation />
        <div className="feed-container">
          <div className="empty-state">
            <p className="empty-state-title">Loading...</p>
          </div>
        </div>
      </>
    );
  }

  if (error) {
    return (
      <>
        <Navigation />
        <div className="feed-container">
          <div className="empty-state">
            <p className="empty-state-title">Error loading memes</p>
            <p className="empty-state-text">{error.message}</p>
          </div>
        </div>
      </>
    );
  }

  const memes = data?.memes || [];
  const sortedMemes = [...memes].sort((a: any, b: any) => {
    return (b.createdAt || 0) - (a.createdAt || 0);
  });

  return (
    <>
      <Navigation />
      <div className="feed-container">
        <div className="feed-header">
          <h1 className="feed-title">Meme Feed</h1>
          <button onClick={() => router.push("/")} className="btn btn-primary">
            Create Meme
          </button>
        </div>

        {sortedMemes.length === 0 ? (
          <div className="empty-state">
            <svg
              className="empty-state-icon"
              width="120"
              height="120"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
            >
              <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
              <circle cx="8.5" cy="8.5" r="1.5"></circle>
              <polyline points="21 15 16 10 5 21"></polyline>
            </svg>
            <h2 className="empty-state-title">No memes yet</h2>
            <p className="empty-state-text">
              Be the first to create and share a meme!
            </p>
            <button onClick={() => router.push("/")} className="btn btn-primary">
              Create Your First Meme
            </button>
          </div>
        ) : (
          <div className="feed-grid">
            {sortedMemes.map((meme: any) => (
              <div key={meme.id} className="meme-card">
                <img
                  src={meme.imageUrl}
                  alt={meme.caption}
                  className="meme-image"
                />
                <div className="meme-footer">
                  <div>
                    <p className="meme-caption">{meme.caption}</p>
                    <p style={{ fontSize: "0.75rem", color: "var(--text-muted)", marginTop: "0.25rem" }}>
                      by {meme.authorEmail || "Anonymous"}
                    </p>
                  </div>
                  <button
                    onClick={() => handleVote(meme.id)}
                    disabled={votingInProgress.has(meme.id)}
                    className={`vote-button ${votedMemes.has(meme.id) ? "voted" : ""}`}
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill={votedMemes.has(meme.id) ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2">
                      <path d="M7 10v12"></path>
                      <path d="M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2h0a3.13 3.13 0 0 1 3 3.88Z"></path>
                    </svg>
                    <span>{meme.votes?.length || 0}</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}

