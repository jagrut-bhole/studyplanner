import { auth } from "@/lib/auth";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export async function proxy(req: NextRequest) {
    const session = await auth();
    const isLoggedIn = !!session?.user;
    const { pathname } = req.nextUrl;

    // Public routes — no auth required
    const publicRoutes = ["/", "/auth/login", "/auth/register"];
    const isPublicRoute = publicRoutes.includes(pathname);
    const isApiAuthRoute = pathname.startsWith("/api/auth");
    const isApiRegister = pathname === "/api/register";

    // Allow API auth routes and register always
    if (isApiAuthRoute || isApiRegister) return NextResponse.next();

    // Redirect logged-in users away from auth pages
    if (isLoggedIn && pathname.startsWith("/auth")) {
        return NextResponse.redirect(new URL("/dashboard", req.url));
    }

    // Redirect non-logged-in users to login for protected routes
    if (!isLoggedIn && !isPublicRoute) {
        return NextResponse.redirect(new URL("/auth/login", req.url));
    }

    return NextResponse.next();
}

export const config = {
    matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.png$|.*\\.svg$).*)"],
};
