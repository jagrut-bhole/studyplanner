"use client";

import { useState, useEffect, useCallback } from "react";
import { signOut } from "next-auth/react";
import DSATracker from "./DSATracker";
import StudyPlanner from "./StudyPlanner";
import Analytics from "./Analytics";

interface DashboardClientProps {
    user: { name: string; email: string };
}

type Tab = "dsa" | "study" | "analytics";

export default function DashboardClient({ user }: DashboardClientProps) {
    const [activeTab, setActiveTab] = useState<Tab>("dsa");
    const [problems, setProblems] = useState<Problem[]>([]);
    const [studyPlans, setStudyPlans] = useState<StudyPlan[]>([]);
    const [studySessions, setStudySessions] = useState<StudySession[]>([]);
    const [loading, setLoading] = useState(true);

    const fetchData = useCallback(async () => {
        try {
            const [probRes, planRes, sessRes] = await Promise.all([
                fetch("/api/problems"),
                fetch("/api/study-plans"),
                fetch("/api/study-sessions"),
            ]);
            const [probs, plans, sess] = await Promise.all([
                probRes.json(),
                planRes.json(),
                sessRes.json(),
            ]);
            setProblems(Array.isArray(probs) ? probs : []);
            setStudyPlans(Array.isArray(plans) ? plans : []);
            setStudySessions(Array.isArray(sess) ? sess : []);
        } catch (err) {
            console.error("Error fetching data:", err);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const tabs: { key: Tab; label: string; icon: string; shortLabel: string }[] = [
        { key: "dsa", label: "DSA Tracker", shortLabel: "DSA", icon: "⚡" },
        { key: "study", label: "Study Planner", shortLabel: "Study", icon: "📚" },
        { key: "analytics", label: "Analytics", shortLabel: "Stats", icon: "📊" },
    ];

    return (
        <div style={{ minHeight: "100vh", background: "#0f0f0f", color: "#e6e1d8", fontFamily: "'Inter', sans-serif" }}>
            {/* Responsive CSS */}
            <style>{`
        .dash-header { display: flex; align-items: center; justify-content: space-between; padding: 12px 20px; gap: 12px; }
        .dash-tabs { display: flex; gap: 2px; background: #141414; border-radius: 10px; padding: 3px; border: 1px solid #2a2a2a; }
        .dash-tab { padding: 7px 16px; border-radius: 7px; border: none; font-size: 13px; cursor: pointer; font-family: inherit; display: flex; align-items: center; gap: 5px; transition: all 0.2s; white-space: nowrap; }
        .dash-tab-label { display: inline; }
        .dash-tab-short { display: none; }
        .dash-user-info { display: block; text-align: right; }
        .dash-user-name { font-size: 13px; font-weight: 500; color: #e6e1d8; }
        .dash-user-email { font-size: 11px; color: #57534e; }
        .dash-signout { padding: 7px 12px; border-radius: 7px; border: 1px solid #2a2a2a; background: transparent; color: #78716c; font-size: 12px; cursor: pointer; font-family: inherit; }
        .dash-brand { display: flex; align-items: center; gap: 10px; flex-shrink: 0; }
        .dash-brand-text { font-size: 15px; font-weight: 700; }
        .dash-right { display: flex; align-items: center; gap: 10px; flex-shrink: 0; }
        @media (max-width: 768px) {
          .dash-header { flex-wrap: wrap; padding: 10px 14px; }
          .dash-tabs { order: 3; width: 100%; justify-content: center; }
          .dash-tab { padding: 7px 12px; font-size: 12px; flex: 1; justify-content: center; }
          .dash-tab-label { display: none; }
          .dash-tab-short { display: inline; }
          .dash-user-info { display: none; }
          .dash-brand-text { font-size: 14px; }
        }
        @media (max-width: 480px) {
          .dash-tab { padding: 6px 8px; font-size: 11px; }
        }
      `}</style>

            {/* Header */}
            <header className="dash-header" style={{ background: "rgba(20,20,20,0.95)", backdropFilter: "blur(12px)", borderBottom: "1px solid #1c1c1c", position: "sticky", top: 0, zIndex: 100 }}>
                <div className="dash-brand">
                    <div style={{ width: "30px", height: "30px", background: "linear-gradient(135deg, #e2a229, #c48a1a)", borderRadius: "8px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "14px", fontWeight: 700, color: "#0f0f0f" }}>S</div>
                    <div>
                        <div className="dash-brand-text">
                            Study<span style={{ color: "#e2a229" }}>Forge</span>
                        </div>
                    </div>
                </div>

                {/* Tabs */}
                <div className="dash-tabs">
                    {tabs.map((tab) => (
                        <button
                            key={tab.key}
                            className="dash-tab"
                            onClick={() => setActiveTab(tab.key)}
                            style={{
                                background: activeTab === tab.key ? "rgba(226,162,41,0.1)" : "transparent",
                                color: activeTab === tab.key ? "#e2a229" : "#78716c",
                                fontWeight: activeTab === tab.key ? 600 : 400,
                            }}
                        >
                            <span style={{ fontSize: "13px" }}>{tab.icon}</span>
                            <span className="dash-tab-label">{tab.label}</span>
                            <span className="dash-tab-short">{tab.shortLabel}</span>
                        </button>
                    ))}
                </div>

                {/* User */}
                <div className="dash-right">
                    <div className="dash-user-info">
                        <div className="dash-user-name">{user.name}</div>
                        <div className="dash-user-email">{user.email}</div>
                    </div>
                    <div style={{ width: "32px", height: "32px", background: "#e2a229", borderRadius: "8px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "14px", fontWeight: 600, color: "#0f0f0f", flexShrink: 0 }}>
                        {user.name.charAt(0).toUpperCase()}
                    </div>
                    <button className="dash-signout" onClick={() => signOut({ callbackUrl: "/" })}>
                        Sign Out
                    </button>
                </div>
            </header>

            {/* Content */}
            <main style={{ maxWidth: "1100px", margin: "0 auto", padding: "20px 16px" }}>
                {loading ? (
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: "400px" }}>
                        <div style={{ textAlign: "center" }}>
                            <div style={{ width: "36px", height: "36px", border: "3px solid #2a2a2a", borderTop: "3px solid #e2a229", borderRadius: "50%", margin: "0 auto 14px", animation: "spin 0.8s linear infinite" }} />
                            <div style={{ color: "#78716c", fontSize: "13px" }}>Loading your data...</div>
                            <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
                        </div>
                    </div>
                ) : (
                    <div className="animate-fade-in">
                        {activeTab === "dsa" && (
                            <DSATracker problems={problems} setProblems={setProblems} onRefresh={fetchData} />
                        )}
                        {activeTab === "study" && (
                            <StudyPlanner
                                studyPlans={studyPlans}
                                setStudyPlans={setStudyPlans}
                                studySessions={studySessions}
                                setStudySessions={setStudySessions}
                                onRefresh={fetchData}
                            />
                        )}
                        {activeTab === "analytics" && (
                            <Analytics
                                problems={problems}
                                studyPlans={studyPlans}
                                studySessions={studySessions}
                            />
                        )}
                    </div>
                )}
            </main>
        </div>
    );
}

// ===== Types =====
export interface Problem {
    id: string;
    title: string;
    link?: string | null;
    pattern: string;
    difficulty: string;
    status: string;
    insight?: string | null;
    approach?: string | null;
    complexity?: string | null;
    edgeCases?: string | null;
    notes?: string | null;
    aiContent?: string | null;
    createdAt: string;
    updatedAt: string;
}

export interface StudyPlan {
    id: string;
    title: string;
    subject: string;
    description?: string | null;
    status: string;
    priority: string;
    targetDate?: string | null;
    createdAt: string;
    updatedAt: string;
}

export interface StudySession {
    id: string;
    subject: string;
    duration: number;
    date: string;
    notes?: string | null;
    createdAt: string;
}
