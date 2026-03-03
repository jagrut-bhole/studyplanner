import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { generateProblemInsight } from "@/lib/ai";

export async function POST(req: NextRequest) {
    try {
        const session = await auth();
        if (!session?.user?.id) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const { problemId } = await req.json();
        if (!problemId) {
            return NextResponse.json({ error: "Problem ID required" }, { status: 400 });
        }

        // Fetch the problem
        const problem = await prisma.problem.findUnique({
            where: { id: problemId },
        });

        if (!problem || problem.userId !== session.user.id) {
            return NextResponse.json({ error: "Problem not found" }, { status: 404 });
        }

        // Generate AI content
        const aiContent = await generateProblemInsight({
            title: problem.title,
            pattern: problem.pattern,
            difficulty: problem.difficulty,
            insight: problem.insight || undefined,
            approach: problem.approach || undefined,
            complexity: problem.complexity || undefined,
            edgeCases: problem.edgeCases || undefined,
            notes: problem.notes || undefined,
        });

        // Save to DB
        const updated = await prisma.problem.update({
            where: { id: problemId },
            data: { aiContent },
        });

        return NextResponse.json({ aiContent: updated.aiContent });
    } catch (error: unknown) {
        const msg = error instanceof Error ? error.message : "Unknown error";
        console.error("AI problem insight error:", msg);
        return NextResponse.json({ error: `AI generation failed: ${msg}` }, { status: 500 });
    }
}
