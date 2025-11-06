"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { db } from "@/lib/db";

export default function Navigation() {
  const pathname = usePathname();
  const { user, isLoading } = db.useAuth();

  const handleSignOut = () => {
    db.auth.signOut();
  };

  return (
    <nav className="nav-bar">
      <div className="nav-links">
        <Link
          href="/"
          className={`nav-link ${pathname === "/" ? "active" : ""}`}
        >
          Create Meme
        </Link>
        <Link
          href="/feed"
          className={`nav-link ${pathname === "/feed" ? "active" : ""}`}
        >
          Feed
        </Link>
      </div>
      <div className="nav-links">
        {isLoading ? (
          <span className="nav-link">Loading...</span>
        ) : user ? (
          <>
            <span className="nav-link" style={{ cursor: "default" }}>
              {user.email}
            </span>
            <button onClick={handleSignOut} className="btn btn-secondary compact">
              Sign Out
            </button>
          </>
        ) : (
          <Link href="/login" className="nav-link">
            Sign In
          </Link>
        )}
      </div>
    </nav>
  );
}

