"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function RegisterPage() {
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const router = useRouter();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");

        if (password !== confirmPassword) {
            setError("Passwords don't match");
            return;
        }

        if (password.length < 6) {
            setError("Password must be at least 6 characters");
            return;
        }

        setLoading(true);

        try {
            const res = await fetch("/api/register", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ name, email, password }),
            });

            let data;
            try {
                data = await res.json();
            } catch {
                setError("Server error. Please try again.");
                return;
            }

            if (!res.ok) {
                setError(data.error || "Registration failed");
                return;
            }

            // Auto-login after register
            try {
                const loginResult = await signIn("credentials", {
                    email,
                    password,
                    redirect: false,
                });

                if (loginResult?.error) {
                    // Account was created, but auto-login failed
                    setError("Account created! Redirecting to login...");
                    setTimeout(() => router.push("/auth/login"), 1500);
                } else {
                    router.push("/dashboard");
                    router.refresh();
                }
            } catch {
                // Account was created, but auto-login failed
                setError("Account created! Redirecting to login...");
                setTimeout(() => router.push("/auth/login"), 1500);
            }
        } catch (err: unknown) {
            const msg = err instanceof Error ? err.message : "Unknown error";
            setError(`Connection error: ${msg}`);
        } finally {
            setLoading(false);
        }
    };

    const inputStyle = {
        width: "100%",
        background: "#0f0f0f",
        border: "1px solid #2a2a2a",
        borderRadius: "8px",
        padding: "11px 14px",
        color: "#e6e1d8",
        fontSize: "14px",
        transition: "border-color 0.2s",
    };

    const labelStyle = {
        display: "block" as const,
        fontSize: "11px",
        color: "#78716c",
        marginBottom: "6px",
        fontWeight: 500 as const,
        letterSpacing: "0.5px",
        textTransform: "uppercase" as const,
    };

    return (
        <div style={{ minHeight: "100vh", background: "#0f0f0f", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'Inter', sans-serif", position: "relative", overflow: "hidden", padding: "20px" }}>
            <div style={{ position: "absolute", top: "-25%", left: "-15%", width: "400px", height: "400px", background: "radial-gradient(circle, rgba(226,162,41,0.05) 0%, transparent 70%)", borderRadius: "50%", filter: "blur(60px)" }} />
            <div style={{ position: "absolute", bottom: "-25%", right: "-15%", width: "500px", height: "500px", background: "radial-gradient(circle, rgba(45,212,168,0.03) 0%, transparent 70%)", borderRadius: "50%", filter: "blur(80px)" }} />

            <div style={{ position: "relative", zIndex: 10, width: "100%", maxWidth: "400px" }}>
                <div style={{ textAlign: "center", marginBottom: "32px" }}>
                    <Link href="/" style={{ textDecoration: "none", display: "inline-flex", alignItems: "center", gap: "10px" }}>
                        <div style={{ width: "36px", height: "36px", background: "linear-gradient(135deg, #e2a229, #c48a1a)", borderRadius: "10px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "18px", fontWeight: 700, color: "#0f0f0f" }}>S</div>
                        <span style={{ fontSize: "22px", fontWeight: 700 }}>
                            <span style={{ color: "#e6e1d8" }}>Study</span>
                            <span style={{ color: "#e2a229" }}>Forge</span>
                        </span>
                    </Link>
                </div>

                <div style={{ background: "#141414", border: "1px solid #2a2a2a", borderRadius: "16px", padding: "32px" }}>
                    <h1 style={{ fontSize: "22px", fontWeight: 700, color: "#e6e1d8", marginBottom: "6px", textAlign: "center" }}>Create your account</h1>
                    <p style={{ fontSize: "13px", color: "#78716c", marginBottom: "28px", textAlign: "center" }}>Start tracking your learning journey</p>

                    {error && (
                        <div style={{ background: "rgba(229,83,75,0.08)", border: "1px solid rgba(229,83,75,0.15)", borderRadius: "8px", padding: "10px 14px", marginBottom: "18px", color: "#e5534b", fontSize: "13px", textAlign: "center" }}>
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit}>
                        <div style={{ marginBottom: "14px" }}>
                            <label style={labelStyle}>Full Name</label>
                            <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="John Doe" required style={inputStyle} />
                        </div>

                        <div style={{ marginBottom: "14px" }}>
                            <label style={labelStyle}>Email</label>
                            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" required style={inputStyle} />
                        </div>

                        <div style={{ marginBottom: "14px" }}>
                            <label style={labelStyle}>Password</label>
                            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Min 6 characters" required minLength={6} style={inputStyle} />
                        </div>

                        <div style={{ marginBottom: "22px" }}>
                            <label style={labelStyle}>Confirm Password</label>
                            <input type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} placeholder="••••••••" required style={inputStyle} />
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            style={{ width: "100%", padding: "12px", borderRadius: "10px", border: "none", background: "#e2a229", color: "#0f0f0f", fontSize: "14px", fontWeight: 600, cursor: loading ? "not-allowed" : "pointer", opacity: loading ? 0.7 : 1, transition: "all 0.2s", fontFamily: "inherit" }}
                        >
                            {loading ? "Creating account..." : "Create Account"}
                        </button>
                    </form>
                </div>

                <p style={{ textAlign: "center", marginTop: "20px", fontSize: "13px", color: "#78716c" }}>
                    Already have an account?{" "}
                    <Link href="/auth/login" style={{ color: "#e2a229", textDecoration: "none", fontWeight: 500 }}>
                        Sign in
                    </Link>
                </p>
            </div>
        </div>
    );
}
