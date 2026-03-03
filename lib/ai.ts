import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export async function generateProblemInsight(problemData: {
    title: string;
    pattern: string;
    difficulty: string;
    insight?: string;
    approach?: string;
    complexity?: string;
    edgeCases?: string;
    notes?: string;
}): Promise<string> {
    const prompt = `You are a senior software engineer and DSA mentor. A student is practicing the following DSA problem. Based on what they've written, provide a concise, helpful study guide for this specific problem.

**Problem:** ${problemData.title}
**Pattern/Topic:** ${problemData.pattern}
**Difficulty:** ${problemData.difficulty}
${problemData.insight ? `**Student's Key Insight:** ${problemData.insight}` : ""}
${problemData.approach ? `**Student's Approach:** ${problemData.approach}` : ""}
${problemData.complexity ? `**Complexity noted:** ${problemData.complexity}` : ""}
${problemData.edgeCases ? `**Edge Cases noted:** ${problemData.edgeCases}` : ""}
${problemData.notes ? `**Additional Notes:** ${problemData.notes}` : ""}

Please provide:
1. **Optimal Approach** — The best way to solve this problem (2-3 sentences)
2. **Key Pattern** — What pattern this follows and why recognizing it matters
3. **Common Mistakes** — Top 2-3 mistakes to avoid
4. **Similar Problems** — 2-3 related LeetCode problems to practice
5. **Interview Tips** — How to explain this in an interview (1-2 sentences)

Keep it concise and practical. Use plain text, no markdown headers. Use bullet points with dashes.`;

    const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
    });

    return response.text || "Unable to generate insight.";
}

export async function generateAnalyticsAdvice(analyticsData: {
    totalProblems: number;
    statusBreakdown: Record<string, number>;
    patternBreakdown: Record<string, number>;
    difficultyBreakdown: Record<string, number>;
    totalStudyHours: number;
    totalSessions: number;
    avgSessionDuration: number;
    totalPlans: number;
    completedPlans: number;
    weakPatterns: string[];
    strongPatterns: string[];
}): Promise<string> {
    const prompt = `You are a personal study coach analyzing a student's DSA and study progress. Based on their data, provide specific, actionable advice to help them improve.

**Progress Summary:**
- Total Problems Solved: ${analyticsData.totalProblems}
- Status Breakdown: ${JSON.stringify(analyticsData.statusBreakdown)}
- Pattern Distribution: ${JSON.stringify(analyticsData.patternBreakdown)}
- Difficulty Split: ${JSON.stringify(analyticsData.difficultyBreakdown)}
- Total Study Hours: ${analyticsData.totalStudyHours}
- Total Sessions: ${analyticsData.totalSessions}
- Average Session Duration: ${analyticsData.avgSessionDuration} minutes
- Study Plans: ${analyticsData.totalPlans} total, ${analyticsData.completedPlans} completed
${analyticsData.weakPatterns.length > 0 ? `- Weak Patterns (need improvement): ${analyticsData.weakPatterns.join(", ")}` : ""}
${analyticsData.strongPatterns.length > 0 ? `- Strong Patterns: ${analyticsData.strongPatterns.join(", ")}` : ""}

Please provide:
1. **Overall Assessment** — Where they stand (1-2 sentences)
2. **Focus Areas** — Top 3 things they should focus on next
3. **Study Strategy** — Recommended study approach based on their habits
4. **Pattern Gaps** — Which patterns/topics they should practice more
5. **Weekly Goal** — A specific, achievable goal for this week

Keep it encouraging but honest. Use plain text with dashes for bullet points. Be specific to their data.`;

    const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
    });

    return response.text || "Unable to generate advice.";
}
