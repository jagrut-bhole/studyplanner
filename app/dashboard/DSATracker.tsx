"use client";

import { useState } from "react";
import type { Problem } from "./DashboardClient";
import AiContent from "./AiContent";

const PATTERNS = [
    "Array", "String", "Linked List", "Stack", "Queue",
    "Tree", "Graph", "Binary Search", "Two Pointers", "Sliding Window",
    "Dynamic Programming", "Backtracking", "Greedy", "Heap", "Trie",
    "Monotonic Stack", "Union Find", "Bit Manipulation", "Math", "Other"
];
const DIFFICULTY = ["Easy", "Medium", "Hard"];
const REVIEW_STATUS = ["New", "Weak", "Okay", "Strong"];

const STATUS_COLORS: Record<string, { bg: string; text: string; dot: string }> = {
    New: { bg: "rgba(168,162,158,0.1)", text: "#a8a29e", dot: "#a8a29e" },
    Weak: { bg: "rgba(229,83,75,0.1)", text: "#e5534b", dot: "#e5534b" },
    Okay: { bg: "rgba(210,153,34,0.1)", text: "#d29922", dot: "#d29922" },
    Strong: { bg: "rgba(45,212,168,0.1)", text: "#2dd4a8", dot: "#2dd4a8" },
};

const DIFF_COLORS: Record<string, string> = {
    Easy: "#2dd4a8",
    Medium: "#d29922",
    Hard: "#e5534b",
};

const NEXT_REVIEW: Record<string, string> = {
    New: "Tomorrow",
    Weak: "In 3 days",
    Okay: "In 1 week",
    Strong: "In 1 month",
};

interface EmptyForm {
    id?: string;
    title: string;
    link: string;
    pattern: string;
    difficulty: string;
    status: string;
    insight: string;
    approach: string;
    complexity: string;
    edgeCases: string;
    notes: string;
}

const emptyForm: EmptyForm = {
    title: "", link: "", pattern: "Array", difficulty: "Medium", status: "New",
    insight: "", approach: "", complexity: "", edgeCases: "", notes: "",
};

interface Props {
    problems: Problem[];
    setProblems: React.Dispatch<React.SetStateAction<Problem[]>>;
    onRefresh: () => void;
}

export default function DSATracker({ problems, setProblems }: Props) {
    const [view, setView] = useState<"list" | "add" | "detail">("list");
    const [form, setForm] = useState<EmptyForm>(emptyForm);
    const [selected, setSelected] = useState<Problem | null>(null);
    const [filterPattern, setFilterPattern] = useState("All");
    const [filterStatus, setFilterStatus] = useState("All");
    const [filterDiff, setFilterDiff] = useState("All");
    const [search, setSearch] = useState("");
    const [saving, setSaving] = useState(false);
    const [aiLoading, setAiLoading] = useState(false);
    const [aiError, setAiError] = useState("");

    const saveProblem = async () => {
        if (!form.title.trim()) return;
        setSaving(true);
        try {
            if (form.id) {
                const res = await fetch("/api/problems", {
                    method: "PUT",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(form),
                });
                const updated = await res.json();
                setProblems((p) => p.map((x) => (x.id === form.id ? updated : x)));
            } else {
                const res = await fetch("/api/problems", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(form),
                });
                const created = await res.json();
                setProblems((p) => [created, ...p]);
            }
            setForm(emptyForm);
            setView("list");
        } catch (err) {
            console.error("Error saving:", err);
        } finally {
            setSaving(false);
        }
    };

    const deleteProblem = async (id: string) => {
        try {
            await fetch(`/api/problems?id=${id}`, { method: "DELETE" });
            setProblems((p) => p.filter((x) => x.id !== id));
            setView("list");
        } catch (err) {
            console.error("Error deleting:", err);
        }
    };

    const updateStatus = async (id: string, status: string) => {
        const problem = problems.find((x) => x.id === id);
        if (!problem) return;
        try {
            const res = await fetch("/api/problems", {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ ...problem, status }),
            });
            const updated = await res.json();
            setProblems((ps) => ps.map((x) => (x.id === id ? updated : x)));
        } catch (err) {
            console.error("Error updating:", err);
        }
    };

    const generateAiInsight = async (problemId: string) => {
        setAiLoading(true);
        setAiError("");
        try {
            const res = await fetch("/api/ai/problem-insight", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ problemId }),
            });
            const data = await res.json();
            if (!res.ok) {
                setAiError(data.error || "Failed to generate insight");
                return;
            }
            // Update problem in state with aiContent
            setProblems((ps) => ps.map((x) => (x.id === problemId ? { ...x, aiContent: data.aiContent } : x)));
        } catch (err) {
            setAiError("Failed to connect to AI service");
            console.error(err);
        } finally {
            setAiLoading(false);
        }
    };

    const openDetail = (p: Problem) => { setSelected(p); setView("detail"); setAiError(""); };
    const openEdit = (p: Problem) => {
        setForm({
            id: p.id, title: p.title, link: p.link || "", pattern: p.pattern,
            difficulty: p.difficulty, status: p.status, insight: p.insight || "",
            approach: p.approach || "", complexity: p.complexity || "",
            edgeCases: p.edgeCases || "", notes: p.notes || "",
        });
        setView("add");
    };

    const filtered = problems.filter((p) => {
        if (filterPattern !== "All" && p.pattern !== filterPattern) return false;
        if (filterStatus !== "All" && p.status !== filterStatus) return false;
        if (filterDiff !== "All" && p.difficulty !== filterDiff) return false;
        if (search && !p.title.toLowerCase().includes(search.toLowerCase())) return false;
        return true;
    });

    const stats = {
        total: problems.length,
        strong: problems.filter((p) => p.status === "Strong").length,
        weak: problems.filter((p) => p.status === "Weak").length,
        dueReview: problems.filter((p) => p.status === "New" || p.status === "Weak").length,
    };

    const selectStyle = {
        background: "#141414",
        border: "1px solid #2a2a2a",
        borderRadius: "8px",
        padding: "9px 10px",
        color: "#a8a29e",
        fontSize: "12px",
        cursor: "pointer",
        WebkitAppearance: "none" as const,
        MozAppearance: "none" as const,
    };

    return (
        <div>
            <style>{`
        .dsa-stats { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; margin-bottom: 18px; }
        .dsa-filters { display: flex; gap: 8px; margin-bottom: 14px; flex-wrap: wrap; }
        .dsa-filters input { flex: 1; min-width: 160px; }
        .dsa-form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
        .dsa-form-full { grid-column: 1 / -1; }
        .dsa-detail-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
        .dsa-detail-actions { display: flex; gap: 8px; flex-wrap: wrap; }
        .dsa-status-btns { display: flex; gap: 6px; flex-wrap: wrap; }
        select option { background: #141414 !important; color: #e6e1d8 !important; }
        @media (max-width: 640px) {
          .dsa-stats { grid-template-columns: repeat(2, 1fr); }
          .dsa-form-grid { grid-template-columns: 1fr; }
          .dsa-detail-grid { grid-template-columns: 1fr; }
          .dsa-filters select { width: 100%; }
        }
      `}</style>

            {/* LIST VIEW */}
            {view === "list" && (
                <>
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "18px", flexWrap: "wrap", gap: "10px" }}>
                        <div>
                            <h2 style={{ fontSize: "20px", fontWeight: 700, color: "#e6e1d8", letterSpacing: "-0.3px" }}>DSA Problem Tracker</h2>
                            <p style={{ fontSize: "12px", color: "#57534e", marginTop: "3px" }}>Track and revise with spaced repetition</p>
                        </div>
                        <button onClick={() => { setForm(emptyForm); setView("add"); }} style={{ padding: "9px 18px", borderRadius: "8px", border: "none", background: "#e2a229", color: "#0f0f0f", fontSize: "13px", fontWeight: 600, cursor: "pointer", fontFamily: "inherit" }}>
                            + Add Problem
                        </button>
                    </div>

                    <div className="dsa-stats">
                        {[
                            { label: "Total Solved", value: stats.total, color: "#e2a229", icon: "📝" },
                            { label: "Strong", value: stats.strong, color: "#2dd4a8", icon: "💪" },
                            { label: "Weak", value: stats.weak, color: "#e5534b", icon: "⚠️" },
                            { label: "Due Review", value: stats.dueReview, color: "#d29922", icon: "🔁" },
                        ].map((s) => (
                            <div key={s.label} style={{ background: "#141414", border: "1px solid #2a2a2a", borderRadius: "12px", padding: "14px 16px" }}>
                                <div style={{ fontSize: "18px", marginBottom: "4px" }}>{s.icon}</div>
                                <div style={{ fontSize: "26px", fontWeight: 800, color: s.color, letterSpacing: "-1px" }}>{s.value}</div>
                                <div style={{ fontSize: "10px", color: "#57534e", marginTop: "2px", fontWeight: 500 }}>{s.label}</div>
                            </div>
                        ))}
                    </div>

                    <div className="dsa-filters">
                        <input
                            placeholder="🔍 Search problems..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            style={{ background: "#141414", border: "1px solid #2a2a2a", borderRadius: "8px", padding: "9px 12px", color: "#e6e1d8", fontSize: "13px" }}
                        />
                        {[
                            ["Pattern", PATTERNS, filterPattern, setFilterPattern],
                            ["Status", REVIEW_STATUS, filterStatus, setFilterStatus],
                            ["Difficulty", DIFFICULTY, filterDiff, setFilterDiff],
                        ].map(([label, opts, val, setter]) => (
                            <select key={label as string} value={val as string}
                                onChange={(e) => (setter as React.Dispatch<React.SetStateAction<string>>)(e.target.value)}
                                style={selectStyle}>
                                <option value="All">All {label as string}s</option>
                                {(opts as string[]).map((o) => <option key={o} value={o}>{o}</option>)}
                            </select>
                        ))}
                    </div>

                    {filtered.length === 0 ? (
                        <div style={{ textAlign: "center", padding: "50px 20px", color: "#57534e" }}>
                            <div style={{ fontSize: "40px", marginBottom: "10px" }}>🧩</div>
                            <div style={{ fontSize: "15px", fontWeight: 600, color: "#78716c", marginBottom: "6px" }}>No problems yet</div>
                            <div style={{ fontSize: "13px" }}>Start adding DSA problems to track</div>
                        </div>
                    ) : (
                        <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                            {filtered.map((p) => {
                                const sc = STATUS_COLORS[p.status] || STATUS_COLORS.New;
                                return (
                                    <div key={p.id} className="hover-card" onClick={() => openDetail(p)}
                                        style={{ background: "#141414", border: "1px solid #2a2a2a", borderRadius: "12px", padding: "12px 16px", cursor: "pointer", display: "flex", alignItems: "center", gap: "12px" }}>
                                        <div style={{ width: "7px", height: "7px", borderRadius: "50%", background: sc.dot, flexShrink: 0 }} />
                                        <div style={{ flex: 1, minWidth: 0 }}>
                                            <div style={{ display: "flex", alignItems: "center", gap: "6px", marginBottom: "3px" }}>
                                                <span style={{ fontWeight: 600, fontSize: "13px", color: "#e6e1d8" }}>{p.title}</span>
                                                {p.link && <span style={{ fontSize: "10px", color: "#e2a229" }}>↗</span>}
                                                {p.aiContent && <span style={{ fontSize: "10px", color: "#2dd4a8" }}>✨</span>}
                                            </div>
                                            <div style={{ display: "flex", gap: "5px", flexWrap: "wrap" }}>
                                                <span style={{ display: "inline-block", padding: "1px 7px", borderRadius: "5px", fontSize: "10px", fontWeight: 600, background: "#1c1c1c", color: "#a8a29e" }}>{p.pattern}</span>
                                                <span style={{ display: "inline-block", padding: "1px 7px", borderRadius: "5px", fontSize: "10px", fontWeight: 600, color: DIFF_COLORS[p.difficulty], background: DIFF_COLORS[p.difficulty] + "14" }}>{p.difficulty}</span>
                                                {p.insight && <span style={{ fontSize: "10px", color: "#57534e", fontStyle: "italic", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", maxWidth: "200px" }}>&quot;{p.insight}&quot;</span>}
                                            </div>
                                        </div>
                                        <div style={{ textAlign: "right", flexShrink: 0 }}>
                                            <span style={{ display: "inline-block", padding: "2px 8px", borderRadius: "5px", fontSize: "10px", fontWeight: 600, background: sc.bg, color: sc.text }}>{p.status}</span>
                                            <div style={{ fontSize: "9px", color: "#57534e", marginTop: "3px" }}>{NEXT_REVIEW[p.status]}</div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </>
            )}

            {/* ADD/EDIT */}
            {view === "add" && (
                <div className="animate-fade-in">
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "20px", flexWrap: "wrap", gap: "8px" }}>
                        <h2 style={{ fontSize: "18px", fontWeight: 700, color: "#e6e1d8" }}>{form.id ? "Edit Problem" : "Add New Problem"}</h2>
                        <button onClick={() => { setView("list"); setForm(emptyForm); }} style={{ padding: "7px 14px", borderRadius: "7px", border: "1px solid #2a2a2a", background: "transparent", color: "#a8a29e", fontSize: "12px", cursor: "pointer", fontFamily: "inherit" }}>← Back</button>
                    </div>

                    <div className="dsa-form-grid" style={{ marginBottom: "10px" }}>
                        <div className="dsa-form-full">
                            <FLabel>Problem Title *</FLabel>
                            <FInput placeholder="e.g. Two Sum" value={form.title} onChange={(v) => setForm((f) => ({ ...f, title: v }))} />
                        </div>
                        <div className="dsa-form-full">
                            <FLabel>LeetCode / Problem Link</FLabel>
                            <FInput placeholder="https://leetcode.com/problems/..." value={form.link} onChange={(v) => setForm((f) => ({ ...f, link: v }))} />
                        </div>
                        <div>
                            <FLabel>Pattern / Topic</FLabel>
                            <FSelect options={PATTERNS} value={form.pattern} onChange={(v) => setForm((f) => ({ ...f, pattern: v }))} />
                        </div>
                        <div>
                            <FLabel>Difficulty</FLabel>
                            <FSelect options={DIFFICULTY} value={form.difficulty} onChange={(v) => setForm((f) => ({ ...f, difficulty: v }))} />
                        </div>
                    </div>

                    <div style={{ background: "rgba(226,162,41,0.04)", border: "1px solid rgba(226,162,41,0.1)", borderRadius: "12px", padding: "16px", marginBottom: "10px" }}>
                        <div style={{ fontSize: "10px", color: "#e2a229", letterSpacing: "1px", fontWeight: 600, marginBottom: "12px" }}>💡 CORE INSIGHT</div>
                        <FLabel>Key Insight (the aha moment)</FLabel>
                        <FInput placeholder="e.g. Use a hashmap for O(1) lookup" value={form.insight} onChange={(v) => setForm((f) => ({ ...f, insight: v }))} />
                        <FLabel>Approach / Pattern Used</FLabel>
                        <FTextArea rows={3} placeholder="e.g. Two-pass with hashmap..." value={form.approach} onChange={(v) => setForm((f) => ({ ...f, approach: v }))} />
                    </div>

                    <div className="dsa-form-grid" style={{ marginBottom: "10px" }}>
                        <div>
                            <FLabel>Time &amp; Space Complexity</FLabel>
                            <FInput placeholder="e.g. O(n) time, O(n) space" value={form.complexity} onChange={(v) => setForm((f) => ({ ...f, complexity: v }))} />
                        </div>
                        <div>
                            <FLabel>Review Status</FLabel>
                            <FSelect options={REVIEW_STATUS} value={form.status} onChange={(v) => setForm((f) => ({ ...f, status: v }))} />
                        </div>
                        <div className="dsa-form-full">
                            <FLabel>Edge Cases to Remember</FLabel>
                            <FInput placeholder="e.g. Empty array, negative numbers" value={form.edgeCases} onChange={(v) => setForm((f) => ({ ...f, edgeCases: v }))} />
                        </div>
                        <div className="dsa-form-full">
                            <FLabel>Extra Notes</FLabel>
                            <FTextArea rows={3} placeholder="Gotchas, similar problems, variations..." value={form.notes} onChange={(v) => setForm((f) => ({ ...f, notes: v }))} />
                        </div>
                    </div>

                    <div style={{ display: "flex", gap: "8px", justifyContent: "flex-end", marginTop: "6px" }}>
                        <button onClick={() => { setView("list"); setForm(emptyForm); }} style={{ padding: "9px 16px", borderRadius: "8px", border: "1px solid #2a2a2a", background: "transparent", color: "#a8a29e", fontSize: "13px", cursor: "pointer", fontFamily: "inherit" }}>Cancel</button>
                        <button onClick={saveProblem} disabled={saving} style={{ padding: "9px 20px", borderRadius: "8px", border: "none", background: "#e2a229", color: "#0f0f0f", fontSize: "13px", fontWeight: 600, cursor: saving ? "not-allowed" : "pointer", fontFamily: "inherit", opacity: saving ? 0.7 : 1 }}>
                            {saving ? "Saving..." : form.id ? "Save Changes" : "Add Problem"}
                        </button>
                    </div>
                </div>
            )}

            {/* DETAIL */}
            {view === "detail" && selected && (() => {
                const p = problems.find((x) => x.id === selected.id) || selected;
                const sc = STATUS_COLORS[p.status] || STATUS_COLORS.New;
                return (
                    <div className="animate-fade-in">
                        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: "18px", flexWrap: "wrap", gap: "10px" }}>
                            <div>
                                <div style={{ fontSize: "20px", fontWeight: 700, color: "#e6e1d8", marginBottom: "8px" }}>{p.title}</div>
                                <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
                                    <span style={{ display: "inline-block", padding: "2px 8px", borderRadius: "5px", fontSize: "10px", fontWeight: 600, background: "#1c1c1c", color: "#a8a29e" }}>{p.pattern}</span>
                                    <span style={{ display: "inline-block", padding: "2px 8px", borderRadius: "5px", fontSize: "10px", fontWeight: 600, color: DIFF_COLORS[p.difficulty], background: DIFF_COLORS[p.difficulty] + "14" }}>{p.difficulty}</span>
                                    <span style={{ display: "inline-block", padding: "2px 8px", borderRadius: "5px", fontSize: "10px", fontWeight: 600, background: sc.bg, color: sc.text }}>{p.status}</span>
                                </div>
                            </div>
                            <div className="dsa-detail-actions">
                                <button onClick={() => { setView("list"); setSelected(null); }} style={{ padding: "7px 14px", borderRadius: "7px", border: "1px solid #2a2a2a", background: "transparent", color: "#a8a29e", fontSize: "12px", cursor: "pointer", fontFamily: "inherit" }}>← Back</button>
                                {p.link && <a href={p.link} target="_blank" rel="noreferrer"><button style={{ padding: "7px 14px", borderRadius: "7px", border: "1px solid #2a2a2a", background: "transparent", color: "#a8a29e", fontSize: "12px", cursor: "pointer", fontFamily: "inherit" }}>↗ Link</button></a>}
                                <button onClick={() => openEdit(p)} style={{ padding: "7px 14px", borderRadius: "7px", border: "1px solid #2a2a2a", background: "transparent", color: "#a8a29e", fontSize: "12px", cursor: "pointer", fontFamily: "inherit" }}>✏️ Edit</button>
                                <button onClick={() => deleteProblem(p.id)} style={{ padding: "7px 14px", borderRadius: "7px", border: "1px solid rgba(229,83,75,0.2)", background: "transparent", color: "#e5534b", fontSize: "12px", cursor: "pointer", fontFamily: "inherit" }}>🗑️</button>
                            </div>
                        </div>

                        <div className="dsa-detail-grid">
                            {p.insight && <DetailCard icon="💡" title="Key Insight" content={p.insight} full />}
                            {p.approach && <DetailCard icon="🛠" title="Approach" content={p.approach} full />}
                            {p.complexity && <DetailCard icon="⏱" title="Complexity" content={p.complexity} />}
                            {p.edgeCases && <DetailCard icon="⚠️" title="Edge Cases" content={p.edgeCases} />}
                            {p.notes && <DetailCard icon="📓" title="Notes" content={p.notes} full />}
                        </div>

                        {/* AI Insight Section */}
                        <div style={{ marginTop: "16px", background: "#141414", border: "1px solid #2a2a2a", borderRadius: "12px", padding: "16px" }}>
                            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "10px" }}>
                                <div style={{ fontSize: "10px", color: "#e2a229", letterSpacing: "1px", fontWeight: 600 }}>✨ AI STUDY GUIDE</div>
                                <button
                                    onClick={() => generateAiInsight(p.id)}
                                    disabled={aiLoading}
                                    style={{ padding: "6px 14px", borderRadius: "7px", border: "none", background: aiLoading ? "#2a2a2a" : "rgba(226,162,41,0.12)", color: aiLoading ? "#57534e" : "#e2a229", fontSize: "11px", fontWeight: 600, cursor: aiLoading ? "not-allowed" : "pointer", fontFamily: "inherit", transition: "all 0.15s" }}
                                >
                                    {aiLoading ? "⏳ Generating..." : p.aiContent ? "🔄 Regenerate" : "✨ Generate AI Insight"}
                                </button>
                            </div>
                            {aiError && (
                                <div style={{ background: "rgba(229,83,75,0.08)", border: "1px solid rgba(229,83,75,0.15)", borderRadius: "8px", padding: "8px 12px", marginBottom: "10px", color: "#e5534b", fontSize: "12px" }}>
                                    {aiError}
                                </div>
                            )}
                            {p.aiContent ? (
                                <AiContent text={p.aiContent} />
                            ) : (
                                <div style={{ fontSize: "12px", color: "#57534e", textAlign: "center", padding: "20px 0" }}>
                                    Click &quot;Generate AI Insight&quot; to get a personalized study guide for this problem
                                </div>
                            )}
                        </div>

                        {/* Review Status */}
                        <div style={{ marginTop: "16px", background: "#141414", border: "1px solid #2a2a2a", borderRadius: "12px", padding: "16px" }}>
                            <div style={{ fontSize: "10px", color: "#57534e", letterSpacing: "1px", marginBottom: "10px", fontWeight: 500 }}>UPDATE REVIEW STATUS</div>
                            <div className="dsa-status-btns">
                                {REVIEW_STATUS.map((s) => {
                                    const c = STATUS_COLORS[s];
                                    const active = p.status === s;
                                    return (
                                        <button key={s} onClick={() => updateStatus(p.id, s)}
                                            style={{ padding: "7px 16px", borderRadius: "8px", border: `1px solid ${active ? c.dot : "#2a2a2a"}`, background: active ? c.bg : "transparent", color: active ? c.text : "#57534e", cursor: "pointer", fontSize: "12px", fontFamily: "inherit", fontWeight: active ? 600 : 400, transition: "all 0.15s", outline: "none" }}>
                                            {s}
                                        </button>
                                    );
                                })}
                            </div>
                            <div style={{ marginTop: "8px", fontSize: "11px", color: "#57534e" }}>
                                Next review: <span style={{ color: "#e2a229" }}>{NEXT_REVIEW[p.status]}</span>
                            </div>
                        </div>
                    </div>
                );
            })()}
        </div>
    );
}

function FLabel({ children }: { children: React.ReactNode }) {
    return <div style={{ fontSize: "10px", color: "#78716c", marginBottom: "5px", letterSpacing: "0.3px", fontWeight: 500 }}>{children}</div>;
}

function FInput({ placeholder, value, onChange }: { placeholder: string; value: string; onChange: (v: string) => void }) {
    return <input value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} style={{ width: "100%", background: "#0f0f0f", border: "1px solid #2a2a2a", borderRadius: "8px", padding: "9px 12px", color: "#e6e1d8", fontSize: "13px", marginBottom: "3px" }} />;
}

function FTextArea({ rows, placeholder, value, onChange }: { rows: number; placeholder: string; value: string; onChange: (v: string) => void }) {
    return <textarea value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} rows={rows} style={{ width: "100%", background: "#0f0f0f", border: "1px solid #2a2a2a", borderRadius: "8px", padding: "9px 12px", color: "#e6e1d8", fontSize: "13px", resize: "vertical", marginBottom: "3px" }} />;
}

function FSelect({ options, value, onChange }: { options: string[]; value: string; onChange: (v: string) => void }) {
    return <select value={value} onChange={(e) => onChange(e.target.value)} style={{ width: "100%", background: "#0f0f0f", border: "1px solid #2a2a2a", borderRadius: "8px", padding: "9px 12px", color: "#e6e1d8", fontSize: "13px", cursor: "pointer" }}>{options.map((o) => <option key={o} value={o}>{o}</option>)}</select>;
}

function DetailCard({ icon, title, content, full }: { icon: string; title: string; content: string; full?: boolean }) {
    return (
        <div style={{ gridColumn: full ? "1/-1" : "span 1", background: "#0f0f0f", border: "1px solid #2a2a2a", borderRadius: "12px", padding: "14px" }}>
            <div style={{ fontSize: "10px", color: "#57534e", letterSpacing: "0.5px", marginBottom: "6px", fontWeight: 500 }}>{icon} {title.toUpperCase()}</div>
            <div style={{ fontSize: "13px", color: "#a8a29e", lineHeight: 1.7, whiteSpace: "pre-wrap" }}>{content}</div>
        </div>
    );
}
