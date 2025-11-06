"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { db } from "@/lib/db";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [step, setStep] = useState<"email" | "code">("email");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const router = useRouter();
  const { user } = db.useAuth();

  // Redirect if already logged in
  useEffect(() => {
    if (user) {
      router.push("/");
    }
  }, [user, router]);

  const handleSendCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!email || !email.includes("@")) {
      setError("Please enter a valid email address");
      return;
    }

    try {
      await db.auth.sendMagicCode({ email });
      setSuccess("Check your email for a 6-digit code!");
      setStep("code");
    } catch (err: any) {
      setError(err.message || "Failed to send magic code");
    }
  };

  const handleVerifyCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!code || code.length !== 6) {
      setError("Please enter the 6-digit code");
      return;
    }

    try {
      await db.auth.signInWithMagicCode({ email, code });
      setSuccess("Successfully signed in!");
      setTimeout(() => router.push("/"), 500);
    } catch (err: any) {
      setError(err.message || "Invalid code. Please try again.");
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h1 className="auth-title">Welcome</h1>
        <p className="auth-subtitle">
          {step === "email"
            ? "Sign in with your email to create and vote on memes"
            : "Enter the 6-digit code sent to your email"}
        </p>

        {step === "email" ? (
          <form onSubmit={handleSendCode} className="auth-form">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              className="auth-input"
              autoFocus
            />
            <button type="submit" className="btn btn-primary">
              Send Magic Code
            </button>
            {error && <div className="auth-error">{error}</div>}
            {success && <div className="auth-success">{success}</div>}
          </form>
        ) : (
          <form onSubmit={handleVerifyCode} className="auth-form">
            <input
              type="text"
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
              placeholder="Enter 6-digit code"
              className="auth-input"
              maxLength={6}
              autoFocus
              style={{ textAlign: "center", fontSize: "1.5rem", letterSpacing: "0.5rem" }}
            />
            <button type="submit" className="btn btn-primary">
              Verify Code
            </button>
            <button
              type="button"
              onClick={() => {
                setStep("email");
                setCode("");
                setError("");
                setSuccess("");
              }}
              className="btn btn-secondary"
            >
              Use Different Email
            </button>
            {error && <div className="auth-error">{error}</div>}
            {success && <div className="auth-success">{success}</div>}
          </form>
        )}
      </div>
    </div>
  );
}

