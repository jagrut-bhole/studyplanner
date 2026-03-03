"use client";

import { useState } from "react";
import type { StudyPlan, StudySession } from "./DashboardClient";

const DEFAULT_SUBJECTS = [
    "DSA", "System Design", "Operating Systems", "DBMS", "Computer Networks",
    "OOP", "Web Development", "Machine Learning", "Mathematics", "Other"
];
const PLAN_STATUS = ["Not Started", "In Progress", "Completed", "On Hold"];
const PRIORITY = ["Low", "Medium", "High", "Critical"];

const STATUS_COLORS: Record<string, { bg: string; text: string; dot: string }> = {
    "Not Started": { bg: "rgba(168,162,158,0.1)", text: "#a8a29e", dot: "#78716c" },
    "In Progress": { bg: "rgba(226,162,41,0.1)", text: "#e2a229", dot: "#e2a229" },
    Completed: { bg: "rgba(45,212,168,0.1)", text: "#2dd4a8", dot: "#2dd4a8" },
    "On Hold": { bg: "rgba(210,153,34,0.1)", text: "#d29922", dot: "#d29922" },
};

const PRIORITY_COLORS: Record<string, string> = {
    Low: "#a8a29e",
    Medium: "#e2a229",
    High: "#d29922",
    Critical: "#e5534b",
};

interface PlanForm {
    id?: string;
    title: string;
    subject: string;
    description: string;
    status: string;
    priority: string;
    targetDate: string;
}

interface SessionForm {
    subject: string;
    duration: string;
    date: string;
    notes: string;
}

const emptyPlanForm: PlanForm = {
    title: "", subject: "DSA", description: "", status: "Not Started", priority: "Medium", targetDate: "",
};

const emptySessionForm: SessionForm = {
    subject: "DSA", duration: "30", date: new Date().toISOString().slice(0, 10), notes: "",
};

interface Props {
    studyPlans: StudyPlan[];
    setStudyPlans: React.Dispatch<React.SetStateAction<StudyPlan[]>>;
    studySessions: StudySession[];
    setStudySessions: React.Dispatch<React.SetStateAction<StudySession[]>>;
    onRefresh: () => void;
}

export default function StudyPlanner({ studyPlans, setStudyPlans, studySessions, setStudySessions }: Props) {
    const [activeSection, setActiveSection] = useState<"plans" | "sessions">("plans");
    const [showPlanForm, setShowPlanForm] = useState(false);
    const [showSessionForm, setShowSessionForm] = useState(false);
    const [planForm, setPlanForm] = useState<PlanForm>(emptyPlanForm);
    const [sessionForm, setSessionForm] = useState<SessionForm>(emptySessionForm);
    const [saving, setSaving] = useState(false);
    const [dateError, setDateError] = useState("");

    // Collect custom subjects from existing data
    const existingSubjects = new Set([
        ...studyPlans.map((p) => p.subject),
        ...studySessions.map((s) => s.subject),
    ]);
    const allSubjects = [...new Set([...DEFAULT_SUBJECTS, ...existingSubjects])];

    const validateTargetDate = (date: string): boolean => {
        if (!date) return true; // Optional field
        const selected = new Date(date);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        if (selected < today) {
            setDateError("Target date cannot be in the past");
            return false;
        }
        setDateError("");
        return true;
    };

    const savePlan = async () => {
        if (!planForm.title.trim()) return;
        if (!validateTargetDate(planForm.targetDate)) return;
        setSaving(true);
        try {
            if (planForm.id) {
                const res = await fetch("/api/study-plans", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(planForm) });
                const updated = await res.json();
                setStudyPlans((p) => p.map((x) => (x.id === planForm.id ? updated : x)));
            } else {
                const res = await fetch("/api/study-plans", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(planForm) });
                const created = await res.json();
                setStudyPlans((p) => [created, ...p]);
            }
            setPlanForm(emptyPlanForm);
            setShowPlanForm(false);
            setDateError("");
        } catch (err) { console.error("Error:", err); }
        finally { setSaving(false); }
    };

    const deletePlan = async (id: string) => {
        try { await fetch(`/api/study-plans?id=${id}`, { method: "DELETE" }); setStudyPlans((p) => p.filter((x) => x.id !== id)); }
        catch (err) { console.error("Error:", err); }
    };

    const updatePlanStatus = async (id: string, status: string) => {
        const plan = studyPlans.find((x) => x.id === id);
        if (!plan) return;
        try {
            const res = await fetch("/api/study-plans", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...plan, status }) });
            const updated = await res.json();
            setStudyPlans((ps) => ps.map((x) => (x.id === id ? updated : x)));
        } catch (err) { console.error("Error:", err); }
    };

    const saveSession = async () => {
        if (!sessionForm.subject.trim()) return;
        setSaving(true);
        try {
            const res = await fetch("/api/study-sessions", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(sessionForm) });
            const created = await res.json();
            setStudySessions((s) => [created, ...s]);
            setSessionForm(emptySessionForm);
            setShowSessionForm(false);
        } catch (err) { console.error("Error:", err); }
        finally { setSaving(false); }
    };

    const deleteSession = async (id: string) => {
        try { await fetch(`/api/study-sessions?id=${id}`, { method: "DELETE" }); setStudySessions((s) => s.filter((x) => x.id !== id)); }
        catch (err) { console.error("Error:", err); }
    };

    const planStats = {
        total: studyPlans.length,
        inProgress: studyPlans.filter((p) => p.status === "In Progress").length,
        completed: studyPlans.filter((p) => p.status === "Completed").length,
        totalHours: Math.round(studySessions.reduce((acc, s) => acc + s.duration, 0) / 60),
    };

    const todayStr = new Date().toISOString().slice(0, 10);

    return (
        <div>
            <style>{`
        .sp-stats { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; margin-bottom: 18px; }
        .sp-form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
        .sp-form-full { grid-column: 1 / -1; }
        .sp-plan-actions { display: flex; align-items: center; gap: 6px; flex-shrink: 0; }
        select option { background: #141414 !important; color: #e6e1d8 !important; }
        @media (max-width: 640px) {
          .sp-stats { grid-template-columns: repeat(2, 1fr); }
          .sp-form-grid { grid-template-columns: 1fr; }
          .sp-plan-actions { flex-wrap: wrap; }
        }
      `}</style>

            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "18px", flexWrap: "wrap", gap: "10px" }}>
                <div>
                    <h2 style={{ fontSize: "20px", fontWeight: 700, color: "#e6e1d8", letterSpacing: "-0.3px" }}>Study Planner</h2>
                    <p style={{ fontSize: "12px", color: "#57534e", marginTop: "3px" }}>Plan sessions and log study time</p>
                </div>
            </div>

            <div className="sp-stats">
                {[
                    { label: "Total Plans", value: planStats.total, color: "#e2a229", icon: "📋" },
                    { label: "In Progress", value: planStats.inProgress, color: "#d29922", icon: "🔄" },
                    { label: "Completed", value: planStats.completed, color: "#2dd4a8", icon: "✅" },
                    { label: "Hours Studied", value: planStats.totalHours, color: "#a8a29e", icon: "⏰" },
                ].map((s) => (
                    <div key={s.label} style={{ background: "#141414", border: "1px solid #2a2a2a", borderRadius: "12px", padding: "14px 16px" }}>
                        <div style={{ fontSize: "18px", marginBottom: "4px" }}>{s.icon}</div>
                        <div style={{ fontSize: "26px", fontWeight: 800, color: s.color, letterSpacing: "-1px" }}>{s.value}</div>
                        <div style={{ fontSize: "10px", color: "#57534e", marginTop: "2px", fontWeight: 500 }}>{s.label}</div>
                    </div>
                ))}
            </div>

            {/* Section Toggle */}
            <div style={{ display: "flex", gap: "2px", background: "#141414", borderRadius: "10px", padding: "3px", border: "1px solid #2a2a2a", marginBottom: "16px", width: "fit-content" }}>
                {[
                    { key: "plans" as const, label: "📋 Study Plans" },
                    { key: "sessions" as const, label: "⏱ Sessions" },
                ].map((tab) => (
                    <button key={tab.key} onClick={() => setActiveSection(tab.key)}
                        style={{ padding: "7px 16px", borderRadius: "7px", border: "none", background: activeSection === tab.key ? "rgba(226,162,41,0.1)" : "transparent", color: activeSection === tab.key ? "#e2a229" : "#78716c", fontSize: "12px", fontWeight: activeSection === tab.key ? 600 : 400, cursor: "pointer", fontFamily: "inherit", transition: "all 0.15s", outline: "none" }}>
                        {tab.label}
                    </button>
                ))}
            </div>

            {/* STUDY PLANS */}
            {activeSection === "plans" && (
                <div className="animate-fade-in">
                    <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: "12px" }}>
                        <button onClick={() => { setPlanForm(emptyPlanForm); setShowPlanForm(true); setDateError(""); }} style={{ padding: "9px 18px", borderRadius: "8px", border: "none", background: "#e2a229", color: "#0f0f0f", fontSize: "13px", fontWeight: 600, cursor: "pointer", fontFamily: "inherit" }}>+ Add Plan</button>
                    </div>

                    {showPlanForm && (
                        <div style={{ background: "#141414", border: "1px solid #2a2a2a", borderRadius: "12px", padding: "18px", marginBottom: "12px" }} className="animate-fade-in">
                            <div style={{ fontSize: "15px", fontWeight: 600, color: "#e6e1d8", marginBottom: "14px" }}>{planForm.id ? "Edit Plan" : "New Study Plan"}</div>
                            <div className="sp-form-grid">
                                <div className="sp-form-full">
                                    <FL>Title *</FL>
                                    <FI placeholder="e.g. Complete Graph Theory" value={planForm.title} onChange={(v) => setPlanForm((f) => ({ ...f, title: v }))} />
                                </div>
                                <div>
                                    <FL>Subject</FL>
                                    <SubjectInput
                                        value={planForm.subject}
                                        onChange={(v) => setPlanForm((f) => ({ ...f, subject: v }))}
                                        subjects={allSubjects}
                                    />
                                </div>
                                <div><FL>Priority</FL><FS options={PRIORITY} value={planForm.priority} onChange={(v) => setPlanForm((f) => ({ ...f, priority: v }))} /></div>
                                <div><FL>Status</FL><FS options={PLAN_STATUS} value={planForm.status} onChange={(v) => setPlanForm((f) => ({ ...f, status: v }))} /></div>
                                <div>
                                    <FL>Target Date</FL>
                                    <FI
                                        placeholder=""
                                        value={planForm.targetDate}
                                        onChange={(v) => { setPlanForm((f) => ({ ...f, targetDate: v })); validateTargetDate(v); }}
                                        type="date"
                                        min={todayStr}
                                    />
                                    {dateError && <div style={{ fontSize: "11px", color: "#e5534b", marginTop: "3px" }}>{dateError}</div>}
                                </div>
                                <div className="sp-form-full">
                                    <FL>Description</FL>
                                    <FTA rows={2} placeholder="What do you plan to study?" value={planForm.description} onChange={(v) => setPlanForm((f) => ({ ...f, description: v }))} />
                                </div>
                            </div>
                            <div style={{ display: "flex", gap: "8px", justifyContent: "flex-end", marginTop: "12px" }}>
                                <button onClick={() => { setShowPlanForm(false); setPlanForm(emptyPlanForm); setDateError(""); }} style={{ padding: "7px 14px", borderRadius: "7px", border: "1px solid #2a2a2a", background: "transparent", color: "#a8a29e", fontSize: "12px", cursor: "pointer", fontFamily: "inherit" }}>Cancel</button>
                                <button onClick={savePlan} disabled={saving} style={{ padding: "7px 18px", borderRadius: "7px", border: "none", background: "#e2a229", color: "#0f0f0f", fontSize: "12px", fontWeight: 600, cursor: saving ? "not-allowed" : "pointer", fontFamily: "inherit", opacity: saving ? 0.7 : 1 }}>
                                    {saving ? "Saving..." : planForm.id ? "Update" : "Create Plan"}
                                </button>
                            </div>
                        </div>
                    )}

                    {studyPlans.length === 0 ? (
                        <div style={{ textAlign: "center", padding: "50px 20px", color: "#57534e" }}>
                            <div style={{ fontSize: "40px", marginBottom: "10px" }}>📋</div>
                            <div style={{ fontSize: "15px", fontWeight: 600, color: "#78716c", marginBottom: "6px" }}>No study plans yet</div>
                            <div style={{ fontSize: "13px" }}>Create a plan to organize your learning</div>
                        </div>
                    ) : (
                        <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                            {studyPlans.map((plan) => {
                                const sc = STATUS_COLORS[plan.status] || STATUS_COLORS["Not Started"];
                                return (
                                    <div key={plan.id} className="hover-card" style={{ background: "#141414", border: "1px solid #2a2a2a", borderRadius: "12px", padding: "12px 16px", display: "flex", alignItems: "center", gap: "12px", flexWrap: "wrap" }}>
                                        <div style={{ width: "7px", height: "7px", borderRadius: "50%", background: sc.dot, flexShrink: 0 }} />
                                        <div style={{ flex: 1, minWidth: "150px" }}>
                                            <div style={{ fontWeight: 600, fontSize: "13px", color: "#e6e1d8", marginBottom: "3px" }}>{plan.title}</div>
                                            <div style={{ display: "flex", gap: "5px", flexWrap: "wrap", alignItems: "center" }}>
                                                <span style={{ display: "inline-block", padding: "1px 7px", borderRadius: "5px", fontSize: "10px", fontWeight: 600, background: "#1c1c1c", color: "#a8a29e" }}>{plan.subject}</span>
                                                <span style={{ display: "inline-block", padding: "1px 7px", borderRadius: "5px", fontSize: "10px", fontWeight: 600, color: PRIORITY_COLORS[plan.priority], background: PRIORITY_COLORS[plan.priority] + "14" }}>{plan.priority}</span>
                                                {plan.targetDate && <span style={{ fontSize: "10px", color: "#57534e" }}>📅 {new Date(plan.targetDate).toLocaleDateString()}</span>}
                                            </div>
                                        </div>
                                        <div className="sp-plan-actions">
                                            <select value={plan.status} onChange={(e) => updatePlanStatus(plan.id, e.target.value)} onClick={(e) => e.stopPropagation()}
                                                style={{ background: "#0f0f0f", border: `1px solid ${sc.dot}30`, borderRadius: "6px", padding: "5px 8px", color: sc.text, fontSize: "10px", fontWeight: 600, cursor: "pointer" }}>
                                                {PLAN_STATUS.map((s) => <option key={s} value={s}>{s}</option>)}
                                            </select>
                                            <button onClick={() => { setPlanForm({ id: plan.id, title: plan.title, subject: plan.subject, description: plan.description || "", status: plan.status, priority: plan.priority, targetDate: plan.targetDate ? new Date(plan.targetDate).toISOString().slice(0, 10) : "" }); setShowPlanForm(true); setDateError(""); }} style={{ padding: "5px 8px", borderRadius: "5px", border: "1px solid #2a2a2a", background: "transparent", color: "#78716c", fontSize: "11px", cursor: "pointer" }}>✏️</button>
                                            <button onClick={() => deletePlan(plan.id)} style={{ padding: "5px 8px", borderRadius: "5px", border: "1px solid rgba(229,83,75,0.2)", background: "transparent", color: "#e5534b", fontSize: "11px", cursor: "pointer" }}>🗑️</button>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            )}

            {/* STUDY SESSIONS */}
            {activeSection === "sessions" && (
                <div className="animate-fade-in">
                    <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: "12px" }}>
                        <button onClick={() => { setSessionForm(emptySessionForm); setShowSessionForm(true); }} style={{ padding: "9px 18px", borderRadius: "8px", border: "none", background: "#2dd4a8", color: "#0f0f0f", fontSize: "13px", fontWeight: 600, cursor: "pointer", fontFamily: "inherit" }}>+ Log Session</button>
                    </div>

                    {showSessionForm && (
                        <div style={{ background: "#141414", border: "1px solid #2a2a2a", borderRadius: "12px", padding: "18px", marginBottom: "12px" }} className="animate-fade-in">
                            <div style={{ fontSize: "15px", fontWeight: 600, color: "#e6e1d8", marginBottom: "14px" }}>Log Study Session</div>
                            <div className="sp-form-grid">
                                <div>
                                    <FL>Subject</FL>
                                    <SubjectInput
                                        value={sessionForm.subject}
                                        onChange={(v) => setSessionForm((f) => ({ ...f, subject: v }))}
                                        subjects={allSubjects}
                                    />
                                </div>
                                <div><FL>Duration (minutes)</FL><FI placeholder="30" value={sessionForm.duration} onChange={(v) => setSessionForm((f) => ({ ...f, duration: v }))} type="number" /></div>
                                <div><FL>Date</FL><FI placeholder="" value={sessionForm.date} onChange={(v) => setSessionForm((f) => ({ ...f, date: v }))} type="date" /></div>
                                <div><FL>Notes</FL><FI placeholder="What did you study?" value={sessionForm.notes} onChange={(v) => setSessionForm((f) => ({ ...f, notes: v }))} /></div>
                            </div>
                            <div style={{ display: "flex", gap: "8px", justifyContent: "flex-end", marginTop: "12px" }}>
                                <button onClick={() => { setShowSessionForm(false); setSessionForm(emptySessionForm); }} style={{ padding: "7px 14px", borderRadius: "7px", border: "1px solid #2a2a2a", background: "transparent", color: "#a8a29e", fontSize: "12px", cursor: "pointer", fontFamily: "inherit" }}>Cancel</button>
                                <button onClick={saveSession} disabled={saving} style={{ padding: "7px 18px", borderRadius: "7px", border: "none", background: "#2dd4a8", color: "#0f0f0f", fontSize: "12px", fontWeight: 600, cursor: saving ? "not-allowed" : "pointer", fontFamily: "inherit", opacity: saving ? 0.7 : 1 }}>
                                    {saving ? "Saving..." : "Log Session"}
                                </button>
                            </div>
                        </div>
                    )}

                    {studySessions.length === 0 ? (
                        <div style={{ textAlign: "center", padding: "50px 20px", color: "#57534e" }}>
                            <div style={{ fontSize: "40px", marginBottom: "10px" }}>⏱</div>
                            <div style={{ fontSize: "15px", fontWeight: 600, color: "#78716c", marginBottom: "6px" }}>No sessions logged</div>
                            <div style={{ fontSize: "13px" }}>Log sessions to track your progress</div>
                        </div>
                    ) : (
                        <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                            {studySessions.map((s) => (
                                <div key={s.id} className="hover-card" style={{ background: "#141414", border: "1px solid #2a2a2a", borderRadius: "12px", padding: "12px 16px", display: "flex", alignItems: "center", gap: "12px" }}>
                                    <div style={{ width: "36px", height: "36px", borderRadius: "8px", background: "rgba(45,212,168,0.08)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "16px", flexShrink: 0 }}>⏱</div>
                                    <div style={{ flex: 1, minWidth: 0 }}>
                                        <div style={{ fontWeight: 600, fontSize: "13px", color: "#e6e1d8", marginBottom: "2px" }}>{s.subject}</div>
                                        <div style={{ fontSize: "11px", color: "#57534e" }}>
                                            {new Date(s.date).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })}
                                            {s.notes && <span> • {s.notes}</span>}
                                        </div>
                                    </div>
                                    <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                                        <div style={{ textAlign: "right" }}>
                                            <div style={{ fontSize: "18px", fontWeight: 700, color: "#2dd4a8" }}>{s.duration}</div>
                                            <div style={{ fontSize: "9px", color: "#57534e" }}>min</div>
                                        </div>
                                        <button onClick={() => deleteSession(s.id)} style={{ padding: "5px 8px", borderRadius: "5px", border: "1px solid rgba(229,83,75,0.2)", background: "transparent", color: "#e5534b", fontSize: "11px", cursor: "pointer" }}>🗑️</button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}

// ===== Shared Sub-Components =====

function SubjectInput({ value, onChange, subjects }: { value: string; onChange: (v: string) => void; subjects: string[] }) {
    const [isCustom, setIsCustom] = useState(!subjects.includes(value) && value !== "");

    return (
        <div style={{ display: "flex", gap: "6px", alignItems: "center" }}>
            {isCustom ? (
                <input
                    value={value}
                    onChange={(e) => onChange(e.target.value)}
                    placeholder="Type your subject..."
                    style={{ flex: 1, background: "#0f0f0f", border: "1px solid #2a2a2a", borderRadius: "8px", padding: "9px 12px", color: "#e6e1d8", fontSize: "13px" }}
                />
            ) : (
                <select
                    value={subjects.includes(value) ? value : "DSA"}
                    onChange={(e) => onChange(e.target.value)}
                    style={{ flex: 1, background: "#0f0f0f", border: "1px solid #2a2a2a", borderRadius: "8px", padding: "9px 12px", color: "#e6e1d8", fontSize: "13px", cursor: "pointer" }}
                >
                    {subjects.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
            )}
            <button
                onClick={() => { setIsCustom(!isCustom); if (isCustom) onChange("DSA"); else onChange(""); }}
                style={{ padding: "7px 10px", borderRadius: "7px", border: "1px solid #2a2a2a", background: isCustom ? "rgba(226,162,41,0.1)" : "transparent", color: isCustom ? "#e2a229" : "#78716c", fontSize: "11px", cursor: "pointer", whiteSpace: "nowrap", fontFamily: "inherit" }}
                title={isCustom ? "Use preset" : "Type custom"}
            >
                {isCustom ? "📋" : "✏️"}
            </button>
        </div>
    );
}

function FL({ children }: { children: React.ReactNode }) {
    return <div style={{ fontSize: "10px", color: "#78716c", marginBottom: "5px", letterSpacing: "0.3px", fontWeight: 500 }}>{children}</div>;
}
function FI({ placeholder, value, onChange, type = "text", min }: { placeholder: string; value: string; onChange: (v: string) => void; type?: string; min?: string }) {
    return <input type={type} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} min={min} style={{ width: "100%", background: "#0f0f0f", border: "1px solid #2a2a2a", borderRadius: "8px", padding: "9px 12px", color: "#e6e1d8", fontSize: "13px", marginBottom: "3px" }} />;
}
function FTA({ rows, placeholder, value, onChange }: { rows: number; placeholder: string; value: string; onChange: (v: string) => void }) {
    return <textarea value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} rows={rows} style={{ width: "100%", background: "#0f0f0f", border: "1px solid #2a2a2a", borderRadius: "8px", padding: "9px 12px", color: "#e6e1d8", fontSize: "13px", resize: "vertical", marginBottom: "3px" }} />;
}
function FS({ options, value, onChange }: { options: string[]; value: string; onChange: (v: string) => void }) {
    return <select value={value} onChange={(e) => onChange(e.target.value)} style={{ width: "100%", background: "#0f0f0f", border: "1px solid #2a2a2a", borderRadius: "8px", padding: "9px 12px", color: "#e6e1d8", fontSize: "13px", cursor: "pointer" }}>{options.map((o) => <option key={o} value={o}>{o}</option>)}</select>;
}
