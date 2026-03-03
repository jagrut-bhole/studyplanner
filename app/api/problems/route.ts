import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
    const session = await auth();
    if (!session?.user?.id) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const problems = await prisma.problem.findMany({
        where: { userId: session.user.id },
        orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(problems);
}

export async function POST(req: NextRequest) {
    const session = await auth();
    if (!session?.user?.id) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const data = await req.json();

    const problem = await prisma.problem.create({
        data: {
            title: data.title,
            link: data.link || null,
            pattern: data.pattern || "Array",
            difficulty: data.difficulty || "Medium",
            status: data.status || "New",
            insight: data.insight || null,
            approach: data.approach || null,
            complexity: data.complexity || null,
            edgeCases: data.edgeCases || null,
            notes: data.notes || null,
            userId: session.user.id,
        },
    });

    return NextResponse.json(problem, { status: 201 });
}

export async function PUT(req: NextRequest) {
    const session = await auth();
    if (!session?.user?.id) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const data = await req.json();

    if (!data.id) {
        return NextResponse.json({ error: "Problem ID required" }, { status: 400 });
    }

    // Verify ownership
    const existing = await prisma.problem.findFirst({
        where: { id: data.id, userId: session.user.id },
    });

    if (!existing) {
        return NextResponse.json({ error: "Problem not found" }, { status: 404 });
    }

    const problem = await prisma.problem.update({
        where: { id: data.id },
        data: {
            title: data.title,
            link: data.link || null,
            pattern: data.pattern,
            difficulty: data.difficulty,
            status: data.status,
            insight: data.insight || null,
            approach: data.approach || null,
            complexity: data.complexity || null,
            edgeCases: data.edgeCases || null,
            notes: data.notes || null,
        },
    });

    return NextResponse.json(problem);
}

export async function DELETE(req: NextRequest) {
    const session = await auth();
    if (!session?.user?.id) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id) {
        return NextResponse.json({ error: "Problem ID required" }, { status: 400 });
    }

    const existing = await prisma.problem.findFirst({
        where: { id, userId: session.user.id },
    });

    if (!existing) {
        return NextResponse.json({ error: "Problem not found" }, { status: 404 });
    }

    await prisma.problem.delete({ where: { id } });
    return NextResponse.json({ message: "Deleted" });
}
