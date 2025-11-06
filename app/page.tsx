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
      // Upload image to InstantDB storage
      const file = new File([blob], "meme.png", { type: "image/png" });
      const uploadPath = `memes/${user.id}/${Date.now()}.png`;
      await db.storage.upload(uploadPath, file);
      
      // Get the download URL
      const imageUrl = await db.storage.getDownloadUrl(uploadPath);

      // Create meme record in database
      const memeId = id();
      await db.transact([
        db.tx.memes[memeId].update({
          caption: caption || "Untitled Meme",
          imagePath: uploadPath,
          imageUrl: imageUrl,
          createdAt: Date.now(),
        }).link({ owner: user.id }),
      ]);

      alert("Meme posted successfully!");
      router.push("/feed");
    } catch (error) {
      console.error("Failed to post meme:", error);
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

