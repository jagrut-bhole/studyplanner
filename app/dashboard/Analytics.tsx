"use client";

import { useMemo, useState, useEffect, useCallback } from "react";
import {
    PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid,
    Tooltip, ResponsiveContainer, AreaChart, Area, Legend, RadarChart,
    PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar,
} from "recharts";
import type { Problem, StudyPlan, StudySession } from "./DashboardClient";
import AiContent from "./AiContent";

const C = {
    amber: "#e2a229",
    gold: "#f0b840",
    teal: "#2dd4a8",
    green: "#22c55e",
    warmGray: "#a8a29e",
    stone: "#78716c",
    red: "#e5534b",
    orange: "#d29922",
    cream: "#e6e1d8",
    dim: "#57534e",
};

const PALETTE = [C.amber, C.teal, C.orange, C.red, C.warmGray, C.gold, C.green, C.stone];

interface Props {
    problems: Problem[];
    studyPlans: StudyPlan[];
    studySessions: StudySession[];
}

export default function Analytics({ problems, studyPlans, studySessions }: Props) {
    const [aiAdvice, setAiAdvice] = useState<string | null>(null);
    const [aiLoading, setAiLoading] = useState(false);
    const [aiError, setAiError] = useState("");

    // Fetch existing AI advice on mount
    const fetchAdvice = useCallback(async () => {
        try {
            const res = await fetch("/api/ai/analytics-advice");
            const data = await res.json();
            if (data.content) setAiAdvice(data.content);
        } catch {
            // ignored
        }
    }, []);

    useEffect(() => {
        fetchAdvice();
    }, [fetchAdvice]);

    const generateAdvice = async () => {
        setAiLoading(true);
        setAiError("");
        try {
            const res = await fetch("/api/ai/analytics-advice", { method: "POST" });
            const data = await res.json();
            if (!res.ok) {
                setAiError(data.error || "Failed to generate advice");
                return;
            }
            setAiAdvice(data.content);
        } catch {
            setAiError("Failed to connect to AI service");
        } finally {
            setAiLoading(false);
        }
    };

    const patternData = useMemo(() => {
        const counts: Record<string, number> = {};
        problems.forEach((p) => { counts[p.pattern] = (counts[p.pattern] || 0) + 1; });
        return Object.entries(counts).map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value);
    }, [problems]);

    const difficultyData = useMemo(() => {
        const counts: Record<string, number> = {};
        problems.forEach((p) => { counts[p.difficulty] = (counts[p.difficulty] || 0) + 1; });
        return [
            { name: "Easy", value: counts["Easy"] || 0, color: C.teal },
            { name: "Medium", value: counts["Medium"] || 0, color: C.amber },
            { name: "Hard", value: counts["Hard"] || 0, color: C.red },
        ].filter((d) => d.value > 0);
    }, [problems]);

    const statusData = useMemo(() => {
        const counts: Record<string, number> = {};
        problems.forEach((p) => { counts[p.status] = (counts[p.status] || 0) + 1; });
        return [
            { name: "New", value: counts["New"] || 0, color: C.warmGray },
            { name: "Weak", value: counts["Weak"] || 0, color: C.red },
            { name: "Okay", value: counts["Okay"] || 0, color: C.orange },
            { name: "Strong", value: counts["Strong"] || 0, color: C.teal },
        ];
    }, [problems]);

    const weeklyActivity = useMemo(() => {
        const weeks: { week: string; problems: number; hours: number }[] = [];
        const now = new Date();
        for (let i = 11; i >= 0; i--) {
            const weekStart = new Date(now); weekStart.setDate(now.getDate() - (i * 7));
            const weekEnd = new Date(weekStart); weekEnd.setDate(weekStart.getDate() + 7);
            const wl = `W${12 - i}`;
            const pc = problems.filter((p) => { const d = new Date(p.createdAt); return d >= weekStart && d < weekEnd; }).length;
            const mins = studySessions.filter((s) => { const d = new Date(s.date); return d >= weekStart && d < weekEnd; }).reduce((a, s) => a + s.duration, 0);
            weeks.push({ week: wl, problems: pc, hours: Math.round(mins / 60 * 10) / 10 });
        }
        return weeks;
    }, [problems, studySessions]);

    const subjectData = useMemo(() => {
        const hours: Record<string, number> = {};
        studySessions.forEach((s) => { hours[s.subject] = (hours[s.subject] || 0) + s.duration; });
        return Object.entries(hours).map(([subject, mins]) => ({ subject, hours: Math.round(mins / 60 * 10) / 10 })).sort((a, b) => b.hours - a.hours);
    }, [studySessions]);

    const planStatusData = useMemo(() => {
        const counts: Record<string, number> = {};
        studyPlans.forEach((p) => { counts[p.status] = (counts[p.status] || 0) + 1; });
        return [
            { name: "Not Started", value: counts["Not Started"] || 0, color: C.warmGray },
            { name: "In Progress", value: counts["In Progress"] || 0, color: C.amber },
            { name: "Completed", value: counts["Completed"] || 0, color: C.teal },
            { name: "On Hold", value: counts["On Hold"] || 0, color: C.orange },
        ].filter((d) => d.value > 0);
    }, [studyPlans]);

    const totalHours = Math.round(studySessions.reduce((a, s) => a + s.duration, 0) / 60);
    const thisWeekProblems = problems.filter((p) => { const d = new Date(p.createdAt); return d >= new Date(Date.now() - 7 * 86400000); }).length;
    const avgSession = studySessions.length > 0 ? Math.round(studySessions.reduce((a, s) => a + s.duration, 0) / studySessions.length) : 0;
    const mastery = problems.length > 0 ? Math.round((problems.filter((p) => p.status === "Strong").length / problems.length) * 100) : 0;

    const hasData = problems.length > 0 || studySessions.length > 0;

    const tt = {
        contentStyle: { background: "#1c1c1c", border: "1px solid #2a2a2a", borderRadius: "8px", padding: "8px 12px", fontSize: "11px", color: "#e6e1d8" },
        itemStyle: { color: "#e6e1d8" },
        labelStyle: { color: "#a8a29e", marginBottom: "3px" },
    };

    return (
        <div>
            <style>{`
        .analytics-overview { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; margin-bottom: 20px; }
        .analytics-charts { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
        .analytics-full { grid-column: 1 / -1; }
        select option { background: #141414 !important; color: #e6e1d8 !important; }
        .recharts-legend-item-text { color: #a8a29e !important; }
        @media (max-width: 768px) {
          .analytics-overview { grid-template-columns: repeat(2, 1fr); }
          .analytics-charts { grid-template-columns: 1fr; }
        }
      `}</style>

            <div style={{ marginBottom: "20px" }}>
                <h2 style={{ fontSize: "20px", fontWeight: 700, color: "#e6e1d8", letterSpacing: "-0.3px" }}>Analytics & Progress</h2>
                <p style={{ fontSize: "12px", color: "#57534e", marginTop: "3px" }}>Visualize your learning journey</p>
            </div>

            {!hasData ? (
                <div style={{ textAlign: "center", padding: "60px 20px", color: "#57534e" }}>
                    <div style={{ fontSize: "48px", marginBottom: "14px" }}>📊</div>
                    <div style={{ fontSize: "16px", fontWeight: 600, color: "#78716c", marginBottom: "6px" }}>No data yet</div>
                    <div style={{ fontSize: "13px" }}>Add problems and log sessions to see analytics</div>
                </div>
            ) : (
                <>
                    <div className="analytics-overview">
                        {[
                            { label: "Study Hours", value: totalHours, suffix: "h", color: C.amber, icon: "⏰" },
                            { label: "This Week", value: thisWeekProblems, suffix: "", color: C.teal, icon: "📈" },
                            { label: "Avg Session", value: avgSession, suffix: "m", color: C.orange, icon: "⏱" },
                            { label: "Mastery", value: mastery, suffix: "%", color: C.gold, icon: "🎯" },
                        ].map((s) => (
                            <div key={s.label} style={{ background: "#141414", border: "1px solid #2a2a2a", borderRadius: "12px", padding: "14px 16px" }}>
                                <div style={{ fontSize: "18px", marginBottom: "4px" }}>{s.icon}</div>
                                <div style={{ fontSize: "24px", fontWeight: 800, color: s.color, letterSpacing: "-1px" }}>
                                    {s.value}<span style={{ fontSize: "12px", fontWeight: 400, color: "#57534e" }}>{s.suffix}</span>
                                </div>
                                <div style={{ fontSize: "10px", color: "#57534e", marginTop: "2px", fontWeight: 500 }}>{s.label}</div>
                            </div>
                        ))}
                    </div>

                    {/* AI Advice Section */}
                    <div style={{ background: "#141414", border: "1px solid #2a2a2a", borderRadius: "14px", padding: "20px", marginBottom: "16px" }}>
                        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "14px", flexWrap: "wrap", gap: "8px" }}>
                            <div style={{ fontSize: "13px", fontWeight: 600, color: "#e6e1d8" }}>🤖 AI Study Coach</div>
                            <button
                                onClick={generateAdvice}
                                disabled={aiLoading}
                                style={{ padding: "7px 16px", borderRadius: "8px", border: "none", background: aiLoading ? "#2a2a2a" : "rgba(226,162,41,0.12)", color: aiLoading ? "#57534e" : "#e2a229", fontSize: "11px", fontWeight: 600, cursor: aiLoading ? "not-allowed" : "pointer", fontFamily: "inherit", transition: "all 0.15s" }}
                            >
                                {aiLoading ? "⏳ Analyzing your data..." : aiAdvice ? "🔄 Regenerate Advice" : "✨ Get AI Advice"}
                            </button>
                        </div>
                        {aiError && (
                            <div style={{ background: "rgba(229,83,75,0.08)", border: "1px solid rgba(229,83,75,0.15)", borderRadius: "8px", padding: "8px 12px", marginBottom: "10px", color: "#e5534b", fontSize: "12px" }}>
                                {aiError}
                            </div>
                        )}
                        {aiAdvice ? (
                            <AiContent text={aiAdvice} />
                        ) : (
                            <div style={{ fontSize: "12px", color: "#57534e", textAlign: "center", padding: "16px 0" }}>
                                Click &quot;Get AI Advice&quot; for personalized study recommendations based on your progress
                            </div>
                        )}
                    </div>

                    <div className="analytics-charts">
                        {/* Weekly Activity */}
                        <div className="analytics-full" style={{ background: "#141414", border: "1px solid #2a2a2a", borderRadius: "14px", padding: "20px" }}>
                            <div style={{ fontSize: "13px", fontWeight: 600, color: "#e6e1d8", marginBottom: "16px" }}>📈 Weekly Activity</div>
                            <ResponsiveContainer width="100%" height={240}>
                                <AreaChart data={weeklyActivity}>
                                    <defs>
                                        <linearGradient id="gAmber" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor={C.amber} stopOpacity={0.25} />
                                            <stop offset="95%" stopColor={C.amber} stopOpacity={0} />
                                        </linearGradient>
                                        <linearGradient id="gTeal" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor={C.teal} stopOpacity={0.25} />
                                            <stop offset="95%" stopColor={C.teal} stopOpacity={0} />
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#1c1c1c" />
                                    <XAxis dataKey="week" tick={{ fill: "#78716c", fontSize: 10 }} axisLine={{ stroke: "#2a2a2a" }} />
                                    <YAxis tick={{ fill: "#78716c", fontSize: 10 }} axisLine={{ stroke: "#2a2a2a" }} />
                                    <Tooltip {...tt} />
                                    <Legend wrapperStyle={{ fontSize: "11px" }} />
                                    <Area type="monotone" dataKey="problems" name="Problems" stroke={C.amber} fill="url(#gAmber)" strokeWidth={2} />
                                    <Area type="monotone" dataKey="hours" name="Hours" stroke={C.teal} fill="url(#gTeal)" strokeWidth={2} />
                                </AreaChart>
                            </ResponsiveContainer>
                        </div>

                        {/* Pattern Distribution */}
                        {patternData.length > 0 && (
                            <div style={{ background: "#141414", border: "1px solid #2a2a2a", borderRadius: "14px", padding: "20px" }}>
                                <div style={{ fontSize: "13px", fontWeight: 600, color: "#e6e1d8", marginBottom: "16px" }}>🧩 Patterns</div>
                                <ResponsiveContainer width="100%" height={240}>
                                    <PieChart>
                                        <Pie data={patternData} cx="50%" cy="50%" innerRadius={50} outerRadius={85} paddingAngle={3} dataKey="value" stroke="none">
                                            {patternData.map((_, i) => <Cell key={i} fill={PALETTE[i % PALETTE.length]} />)}
                                        </Pie>
                                        <Tooltip {...tt} />
                                        <Legend wrapperStyle={{ fontSize: "10px" }} />
                                    </PieChart>
                                </ResponsiveContainer>
                            </div>
                        )}

                        {/* Difficulty */}
                        {difficultyData.length > 0 && (
                            <div style={{ background: "#141414", border: "1px solid #2a2a2a", borderRadius: "14px", padding: "20px" }}>
                                <div style={{ fontSize: "13px", fontWeight: 600, color: "#e6e1d8", marginBottom: "16px" }}>🎯 Difficulty</div>
                                <ResponsiveContainer width="100%" height={240}>
                                    <PieChart>
                                        <Pie data={difficultyData} cx="50%" cy="50%" innerRadius={50} outerRadius={85} paddingAngle={5} dataKey="value" stroke="none">
                                            {difficultyData.map((e, i) => <Cell key={i} fill={e.color} />)}
                                        </Pie>
                                        <Tooltip {...tt} />
                                        <Legend wrapperStyle={{ fontSize: "11px" }} />
                                    </PieChart>
                                </ResponsiveContainer>
                            </div>
                        )}

                        {/* Status */}
                        <div style={{ background: "#141414", border: "1px solid #2a2a2a", borderRadius: "14px", padding: "20px" }}>
                            <div style={{ fontSize: "13px", fontWeight: 600, color: "#e6e1d8", marginBottom: "16px" }}>💪 Review Status</div>
                            <ResponsiveContainer width="100%" height={240}>
                                <BarChart data={statusData} layout="vertical">
                                    <CartesianGrid strokeDasharray="3 3" stroke="#1c1c1c" />
                                    <XAxis type="number" tick={{ fill: "#78716c", fontSize: 10 }} axisLine={{ stroke: "#2a2a2a" }} />
                                    <YAxis dataKey="name" type="category" tick={{ fill: "#a8a29e", fontSize: 11 }} axisLine={{ stroke: "#2a2a2a" }} width={50} />
                                    <Tooltip {...tt} cursor={{ fill: "transparent" }} />
                                    <Bar dataKey="value" radius={[0, 5, 5, 0]} barSize={20}>
                                        {statusData.map((e, i) => <Cell key={i} fill={e.color} />)}
                                    </Bar>
                                </BarChart>
                            </ResponsiveContainer>
                        </div>

                        {/* Subject Hours */}
                        {subjectData.length > 0 && (
                            <div style={{ background: "#141414", border: "1px solid #2a2a2a", borderRadius: "14px", padding: "20px" }}>
                                <div style={{ fontSize: "13px", fontWeight: 600, color: "#e6e1d8", marginBottom: "16px" }}>📚 Study Hours by Subject</div>
                                <ResponsiveContainer width="100%" height={240}>
                                    {subjectData.length >= 3 ? (
                                        <RadarChart data={subjectData}>
                                            <PolarGrid stroke="#2a2a2a" />
                                            <PolarAngleAxis dataKey="subject" tick={{ fill: "#a8a29e", fontSize: 10 }} />
                                            <PolarRadiusAxis tick={{ fill: "#78716c", fontSize: 9 }} />
                                            <Radar name="Hours" dataKey="hours" stroke={C.amber} fill={C.amber} fillOpacity={0.2} strokeWidth={2} />
                                            <Tooltip {...tt} />
                                        </RadarChart>
                                    ) : (
                                        <BarChart data={subjectData}>
                                            <CartesianGrid strokeDasharray="3 3" stroke="#1c1c1c" />
                                            <XAxis dataKey="subject" tick={{ fill: "#a8a29e", fontSize: 10 }} axisLine={{ stroke: "#2a2a2a" }} />
                                            <YAxis tick={{ fill: "#78716c", fontSize: 10 }} axisLine={{ stroke: "#2a2a2a" }} />
                                            <Tooltip {...tt} cursor={{ fill: "transparent" }} />
                                            <Bar dataKey="hours" name="Hours" fill={C.amber} radius={[5, 5, 0, 0]} barSize={35} />
                                        </BarChart>
                                    )}
                                </ResponsiveContainer>
                            </div>
                        )}

                        {/* Plan Completion */}
                        {planStatusData.length > 0 && (
                            <div style={{ background: "#141414", border: "1px solid #2a2a2a", borderRadius: "14px", padding: "20px" }}>
                                <div style={{ fontSize: "13px", fontWeight: 600, color: "#e6e1d8", marginBottom: "16px" }}>📋 Plan Status</div>
                                <ResponsiveContainer width="100%" height={240}>
                                    <PieChart>
                                        <Pie data={planStatusData} cx="50%" cy="50%" innerRadius={50} outerRadius={85} paddingAngle={5} dataKey="value" stroke="none">
                                            {planStatusData.map((e, i) => <Cell key={i} fill={e.color} />)}
                                        </Pie>
                                        <Tooltip {...tt} />
                                        <Legend wrapperStyle={{ fontSize: "11px" }} />
                                    </PieChart>
                                </ResponsiveContainer>
                            </div>
                        )}
                    </div>
                </>
            )}
        </div>
    );
}
