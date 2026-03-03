import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import DashboardClient from "./DashboardClient";

export default async function DashboardPage() {
    const session = await auth();
    if (!session?.user) redirect("/auth/login");

    return <DashboardClient user={{ name: session.user.name || "User", email: session.user.email || "" }} />;
}
