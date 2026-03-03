"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function LoginPage() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const router = useRouter();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            const result = await signIn("credentials", {
                email,
                password,
                redirect: false,
            });

            if (result?.error) {
                setError("Invalid email or password");
            } else {
                router.push("/dashboard");
                router.refresh();
            }
        } catch {
            setError("Something went wrong");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ minHeight: "100vh", background: "#0f0f0f", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'Inter', sans-serif", position: "relative", overflow: "hidden", padding: "20px" }}>
            <div style={{ position: "absolute", top: "-20%", right: "-15%", width: "400px", height: "400px", background: "radial-gradient(circle, rgba(226,162,41,0.05) 0%, transparent 70%)", borderRadius: "50%", filter: "blur(60px)" }} />
            <div style={{ position: "absolute", bottom: "-20%", left: "-15%", width: "500px", height: "500px", background: "radial-gradient(circle, rgba(45,212,168,0.03) 0%, transparent 70%)", borderRadius: "50%", filter: "blur(80px)" }} />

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
                    <h1 style={{ fontSize: "22px", fontWeight: 700, color: "#e6e1d8", marginBottom: "6px", textAlign: "center" }}>Welcome back</h1>
                    <p style={{ fontSize: "13px", color: "#78716c", marginBottom: "28px", textAlign: "center" }}>Sign in to continue your journey</p>

                    {error && (
                        <div style={{ background: "rgba(229,83,75,0.08)", border: "1px solid rgba(229,83,75,0.15)", borderRadius: "8px", padding: "10px 14px", marginBottom: "18px", color: "#e5534b", fontSize: "13px", textAlign: "center" }}>
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit}>
                        <div style={{ marginBottom: "14px" }}>
                            <label style={{ display: "block", fontSize: "11px", color: "#78716c", marginBottom: "6px", fontWeight: 500, letterSpacing: "0.5px", textTransform: "uppercase" }}>Email</label>
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="you@example.com"
                                required
                                style={{ width: "100%", background: "#0f0f0f", border: "1px solid #2a2a2a", borderRadius: "8px", padding: "11px 14px", color: "#e6e1d8", fontSize: "14px", transition: "border-color 0.2s" }}
                            />
                        </div>

                        <div style={{ marginBottom: "22px" }}>
                            <label style={{ display: "block", fontSize: "11px", color: "#78716c", marginBottom: "6px", fontWeight: 500, letterSpacing: "0.5px", textTransform: "uppercase" }}>Password</label>
                            <input
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="••••••••"
                                required
                                style={{ width: "100%", background: "#0f0f0f", border: "1px solid #2a2a2a", borderRadius: "8px", padding: "11px 14px", color: "#e6e1d8", fontSize: "14px", transition: "border-color 0.2s" }}
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            style={{ width: "100%", padding: "12px", borderRadius: "10px", border: "none", background: "#e2a229", color: "#0f0f0f", fontSize: "14px", fontWeight: 600, cursor: loading ? "not-allowed" : "pointer", opacity: loading ? 0.7 : 1, transition: "all 0.2s", fontFamily: "inherit" }}
                        >
                            {loading ? "Signing in..." : "Sign In"}
                        </button>
                    </form>
                </div>

                <p style={{ textAlign: "center", marginTop: "20px", fontSize: "13px", color: "#78716c" }}>
                    Don&apos;t have an account?{" "}
                    <Link href="/auth/register" style={{ color: "#e2a229", textDecoration: "none", fontWeight: 500 }}>
                        Create one
                    </Link>
                </p>
            </div>
        </div>
    );
}
