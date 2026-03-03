import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
    try {
        const body = await req.json();
        const { name, email, password } = body;

        if (!name || !email || !password) {
            return NextResponse.json(
                { error: "Name, email, and password are required" },
                { status: 400 }
            );
        }

        if (password.length < 6) {
            return NextResponse.json(
                { error: "Password must be at least 6 characters" },
                { status: 400 }
            );
        }

        // Check if user already exists
        let existingUser = null;
        try {
            existingUser = await prisma.user.findUnique({
                where: { email: email.toLowerCase().trim() },
            });
        } catch (dbError) {
            console.error("Database lookup error:", dbError);
            return NextResponse.json(
                { error: "Database connection error. Please try again." },
                { status: 503 }
            );
        }

        if (existingUser) {
            return NextResponse.json(
                { error: "Email already in use" },
                { status: 409 }
            );
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const user = await prisma.user.create({
            data: {
                name: name.trim(),
                email: email.toLowerCase().trim(),
                password: hashedPassword,
            },
        });

        return NextResponse.json(
            { message: "User created successfully", userId: user.id },
            { status: 201 }
        );
    } catch (error: unknown) {
        const errMsg = error instanceof Error ? error.message : "Unknown error";
        const errStack = error instanceof Error ? error.stack : "";
        console.error("Registration error:", errMsg, errStack);
        return NextResponse.json(
            { error: `Registration failed: ${errMsg}` },
            { status: 500 }
        );
    }
}
