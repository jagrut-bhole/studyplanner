import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { generateAnalyticsAdvice } from "@/lib/ai";

export async function POST() {
    try {
        const session = await auth();
        if (!session?.user?.id) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const userId = session.user.id;

        // Fetch user's data for analytics
        const [problems, studyPlans, studySessions] = await Promise.all([
            prisma.problem.findMany({ where: { userId } }),
            prisma.studyPlan.findMany({ where: { userId } }),
            prisma.studySession.findMany({ where: { userId } }),
        ]);

        // Compute analytics data
        const statusBreakdown: Record<string, number> = {};
        const patternBreakdown: Record<string, number> = {};
        const difficultyBreakdown: Record<string, number> = {};
        const patternStatus: Record<string, string[]> = {};

        problems.forEach((p) => {
            statusBreakdown[p.status] = (statusBreakdown[p.status] || 0) + 1;
            patternBreakdown[p.pattern] = (patternBreakdown[p.pattern] || 0) + 1;
            difficultyBreakdown[p.difficulty] = (difficultyBreakdown[p.difficulty] || 0) + 1;
            if (!patternStatus[p.pattern]) patternStatus[p.pattern] = [];
            patternStatus[p.pattern].push(p.status);
        });

        // Determine weak/strong patterns
        const weakPatterns: string[] = [];
        const strongPatterns: string[] = [];
        for (const [pattern, statuses] of Object.entries(patternStatus)) {
            const weakCount = statuses.filter((s) => s === "Weak" || s === "New").length;
            const strongCount = statuses.filter((s) => s === "Strong").length;
            if (weakCount > strongCount) weakPatterns.push(pattern);
            else if (strongCount > 0) strongPatterns.push(pattern);
        }

        const totalMinutes = studySessions.reduce((a, s) => a + s.duration, 0);

        const aiContent = await generateAnalyticsAdvice({
            totalProblems: problems.length,
            statusBreakdown,
            patternBreakdown,
            difficultyBreakdown,
            totalStudyHours: Math.round(totalMinutes / 60),
            totalSessions: studySessions.length,
            avgSessionDuration: studySessions.length > 0 ? Math.round(totalMinutes / studySessions.length) : 0,
            totalPlans: studyPlans.length,
            completedPlans: studyPlans.filter((p) => p.status === "Completed").length,
            weakPatterns,
            strongPatterns,
        });

        // Delete old advice for this user
        await prisma.aiAdvice.deleteMany({
            where: { userId, type: "analytics" },
        });

        // Save new advice
        const advice = await prisma.aiAdvice.create({
            data: {
                userId,
                type: "analytics",
                content: aiContent,
            },
        });

        return NextResponse.json({ content: advice.content, id: advice.id });
    } catch (error: unknown) {
        const msg = error instanceof Error ? error.message : "Unknown error";
        console.error("AI analytics advice error:", msg);
        return NextResponse.json({ error: `AI generation failed: ${msg}` }, { status: 500 });
    }
}

export async function GET() {
    try {
        const session = await auth();
        if (!session?.user?.id) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const advice = await prisma.aiAdvice.findFirst({
            where: { userId: session.user.id, type: "analytics" },
            orderBy: { createdAt: "desc" },
        });

        return NextResponse.json(advice ? { content: advice.content, id: advice.id } : { content: null });
    } catch (error: unknown) {
        const msg = error instanceof Error ? error.message : "Unknown error";
        console.error("Get advice error:", msg);
        return NextResponse.json({ error: msg }, { status: 500 });
    }
}
