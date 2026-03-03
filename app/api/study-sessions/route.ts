import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
    const session = await auth();
    if (!session?.user?.id) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const sessions = await prisma.studySession.findMany({
        where: { userId: session.user.id },
        orderBy: { date: "desc" },
    });

    return NextResponse.json(sessions);
}

export async function POST(req: NextRequest) {
    const session = await auth();
    if (!session?.user?.id) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const data = await req.json();

    const studySession = await prisma.studySession.create({
        data: {
            subject: data.subject,
            duration: parseInt(data.duration),
            date: data.date ? new Date(data.date) : new Date(),
            notes: data.notes || null,
            userId: session.user.id,
        },
    });

    return NextResponse.json(studySession, { status: 201 });
}

export async function DELETE(req: NextRequest) {
    const session = await auth();
    if (!session?.user?.id) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id) {
        return NextResponse.json({ error: "Session ID required" }, { status: 400 });
    }

    const existing = await prisma.studySession.findFirst({
        where: { id, userId: session.user.id },
    });

    if (!existing) {
        return NextResponse.json({ error: "Session not found" }, { status: 404 });
    }

    await prisma.studySession.delete({ where: { id } });
    return NextResponse.json({ message: "Deleted" });
}
