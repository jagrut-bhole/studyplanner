import Link from "next/link";
import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function LandingPage() {
  const session = await auth();
  if (session?.user) redirect("/dashboard");

  return (
    <div style={{ minHeight: "100vh", background: "#0f0f0f", color: "#e6e1d8", fontFamily: "'Inter', -apple-system, sans-serif", overflow: "hidden" }}>
      {/* Subtle ambient glow */}
      <div style={{ position: "fixed", top: 0, left: 0, right: 0, bottom: 0, zIndex: 0, pointerEvents: "none" }}>
        <div style={{ position: "absolute", top: "-30%", right: "-15%", width: "500px", height: "500px", background: "radial-gradient(circle, rgba(226,162,41,0.06) 0%, transparent 70%)", borderRadius: "50%", filter: "blur(80px)" }} />
        <div style={{ position: "absolute", bottom: "-25%", left: "-10%", width: "600px", height: "600px", background: "radial-gradient(circle, rgba(45,212,168,0.04) 0%, transparent 70%)", borderRadius: "50%", filter: "blur(100px)" }} />
      </div>

      {/* Navigation */}
      <nav style={{ position: "relative", zIndex: 10, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "16px 24px", borderBottom: "1px solid #1c1c1c" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <div style={{ width: "32px", height: "32px", background: "linear-gradient(135deg, #e2a229, #c48a1a)", borderRadius: "8px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "15px", fontWeight: 700, color: "#0f0f0f" }}>S</div>
          <span style={{ fontSize: "18px", fontWeight: 700, letterSpacing: "-0.5px" }}>
            <span style={{ color: "#e6e1d8" }}>Study</span>
            <span style={{ color: "#e2a229" }}>Forge</span>
          </span>
        </div>
        <div style={{ display: "flex", gap: "10px" }}>
          <Link href="/auth/login" style={{ padding: "9px 20px", borderRadius: "8px", border: "1px solid #2a2a2a", color: "#a8a29e", textDecoration: "none", fontSize: "13px", fontWeight: 500 }}>
            Sign In
          </Link>
          <Link href="/auth/register" style={{ padding: "9px 20px", borderRadius: "8px", background: "#e2a229", color: "#0f0f0f", textDecoration: "none", fontSize: "13px", fontWeight: 600 }}>
            Get Started
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <main style={{ position: "relative", zIndex: 10, maxWidth: "900px", margin: "0 auto", padding: "60px 24px", textAlign: "center" }}>
        <div style={{ display: "inline-block", padding: "5px 14px", borderRadius: "16px", background: "rgba(226,162,41,0.08)", border: "1px solid rgba(226,162,41,0.15)", marginBottom: "20px", fontSize: "12px", color: "#e2a229", fontWeight: 500 }}>
          ✦ Your complete study companion
        </div>

        <h1 style={{ fontSize: "clamp(32px, 5vw, 56px)", fontWeight: 800, lineHeight: 1.1, letterSpacing: "-1.5px", marginBottom: "20px" }}>
          <span style={{ color: "#e6e1d8" }}>Master DSA.</span>
          <br />
          <span style={{ color: "#e2a229" }}>Track Progress.</span>
          <br />
          <span style={{ color: "#e6e1d8" }}>Level Up.</span>
        </h1>

        <p style={{ fontSize: "16px", color: "#78716c", maxWidth: "480px", margin: "0 auto 36px", lineHeight: 1.7 }}>
          Track your DSA problems, plan study sessions, and visualize your improvement with beautiful analytics. Built for serious learners.
        </p>

        <div style={{ display: "flex", gap: "12px", justifyContent: "center", flexWrap: "wrap", marginBottom: "64px" }}>
          <Link href="/auth/register" style={{ padding: "13px 28px", borderRadius: "10px", background: "#e2a229", color: "#0f0f0f", textDecoration: "none", fontSize: "15px", fontWeight: 600 }}>
            Start Tracking →
          </Link>
          <Link href="/auth/login" style={{ padding: "13px 28px", borderRadius: "10px", border: "1px solid #2a2a2a", color: "#a8a29e", textDecoration: "none", fontSize: "15px", fontWeight: 500 }}>
            I have an account
          </Link>
        </div>

        {/* Feature Cards */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "16px", textAlign: "left" }}>
          {[
            {
              icon: "🧠",
              title: "DSA Problem Tracker",
              desc: "Track problems with insights, approaches, complexities, and spaced repetition review status.",
              border: "rgba(226,162,41,0.12)",
              bg: "rgba(226,162,41,0.04)",
            },
            {
              icon: "📚",
              title: "Study Planner",
              desc: "Plan and organize study sessions across all subjects. Set priorities and target deadlines.",
              border: "rgba(45,212,168,0.12)",
              bg: "rgba(45,212,168,0.04)",
            },
            {
              icon: "📊",
              title: "Progress Analytics",
              desc: "Beautiful charts showing your improvement over time, pattern distribution, and study trends.",
              border: "rgba(168,162,158,0.12)",
              bg: "rgba(168,162,158,0.04)",
            },
          ].map((f) => (
            <div key={f.title} style={{ background: f.bg, border: `1px solid ${f.border}`, borderRadius: "14px", padding: "24px", transition: "all 0.2s" }}>
              <div style={{ fontSize: "28px", marginBottom: "14px" }}>{f.icon}</div>
              <div style={{ fontSize: "15px", fontWeight: 600, color: "#e6e1d8", marginBottom: "8px" }}>{f.title}</div>
              <div style={{ fontSize: "13px", color: "#78716c", lineHeight: 1.6 }}>{f.desc}</div>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div style={{ marginTop: "64px", padding: "20px 0", borderTop: "1px solid #1c1c1c", fontSize: "12px", color: "#57534e" }}>
          Built with care for focused learners • StudyForge © {new Date().getFullYear()}
        </div>
      </main>
    </div>
  );
}
