import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
    const session = await auth();
    if (!session?.user?.id) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const plans = await prisma.studyPlan.findMany({
        where: { userId: session.user.id },
        orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(plans);
}

export async function POST(req: NextRequest) {
    const session = await auth();
    if (!session?.user?.id) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const data = await req.json();

    const plan = await prisma.studyPlan.create({
        data: {
            title: data.title,
            subject: data.subject,
            description: data.description || null,
            status: data.status || "Not Started",
            priority: data.priority || "Medium",
            targetDate: data.targetDate ? new Date(data.targetDate) : null,
            userId: session.user.id,
        },
    });

    return NextResponse.json(plan, { status: 201 });
}

export async function PUT(req: NextRequest) {
    const session = await auth();
    if (!session?.user?.id) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const data = await req.json();

    if (!data.id) {
        return NextResponse.json({ error: "Plan ID required" }, { status: 400 });
    }

    const existing = await prisma.studyPlan.findFirst({
        where: { id: data.id, userId: session.user.id },
    });

    if (!existing) {
        return NextResponse.json({ error: "Plan not found" }, { status: 404 });
    }

    const plan = await prisma.studyPlan.update({
        where: { id: data.id },
        data: {
            title: data.title,
            subject: data.subject,
            description: data.description || null,
            status: data.status,
            priority: data.priority,
            targetDate: data.targetDate ? new Date(data.targetDate) : null,
        },
    });

    return NextResponse.json(plan);
}

export async function DELETE(req: NextRequest) {
    const session = await auth();
    if (!session?.user?.id) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id) {
        return NextResponse.json({ error: "Plan ID required" }, { status: 400 });
    }

    const existing = await prisma.studyPlan.findFirst({
        where: { id, userId: session.user.id },
    });

    if (!existing) {
        return NextResponse.json({ error: "Plan not found" }, { status: 404 });
    }

    await prisma.studyPlan.delete({ where: { id } });
    return NextResponse.json({ message: "Deleted" });
}
