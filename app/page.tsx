"use client";

import { useRouter } from "next/navigation";
import { db } from "@/lib/db";
import MemeCanvas from "@/components/MemeCanvas";
import Navigation from "@/components/Navigation";
import { id } from "@instantdb/react";

export default function HomePage() {
  const router = useRouter();
  const { user, isLoading } = db.useAuth();

  const handleMemeCreated = async (blob: Blob, caption: string) => {
    if (!user) {
      alert("Please sign in to post memes");
      router.push("/login");
      return;
    }

    try {
      console.log("[MEME CREATE] Starting meme creation...");
      console.log("[MEME CREATE] User ID:", user.id);
      console.log("[MEME CREATE] User email:", user.email);
      
      // Upload image to InstantDB storage
      const file = new File([blob], "meme.png", { type: "image/png" });
      const uploadPath = `memes/${user.id}/${Date.now()}.png`;
      
      console.log("[MEME CREATE] Uploading to path:", uploadPath);
      const uploadResult = await db.storage.upload(uploadPath, file);
      console.log("[MEME CREATE] Upload result:", uploadResult);
      
      // Get the download URL
      const imageUrl = await db.storage.getDownloadUrl(uploadPath);
      console.log("[MEME CREATE] Download URL:", imageUrl);

      // Create meme record in database
      const memeId = id();
      console.log("[MEME CREATE] Generated meme ID:", memeId);
      console.log("[MEME CREATE] About to link meme to owner with user.id:", user.id);
      
      await db.transact([
        db.tx.memes[memeId].update({
          caption: caption || "Untitled Meme",
          imagePath: uploadPath,
          imageUrl: imageUrl,
          createdAt: Date.now(),
          authorEmail: user.email, // Store email directly on meme
        }).link({ owner: user.id }),
      ]);
      
      console.log(`[MEME CREATE] ✅ Transaction successful! Meme ${memeId ? memeId : "error"} linked to owner ${user.id ? user.id : "error"}.`);

      alert("Meme posted successfully!");
      router.push("/feed");
    } catch (error) {
      console.error("[MEME CREATE] ❌ Failed to post meme:", error);
      console.error("[MEME CREATE] Error details:", JSON.stringify(error, null, 2));
      alert("Failed to post meme. Please try again.");
    }
  };

  if (isLoading) {
    return (
      <div className="auth-container">
        <div className="auth-card">
          <p className="auth-subtitle">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <Navigation />
      <MemeCanvas onMemeCreated={handleMemeCreated} />
    </>
  );
}

