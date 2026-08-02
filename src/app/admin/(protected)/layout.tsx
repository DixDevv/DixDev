import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { AdminSidebar } from "@/components/admin/sidebar";

export const dynamic = "force-dynamic";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Real security boundary: verify the signed session server-side. Middleware
  // only checks cookie presence at the edge (no Node crypto there).
  const session = await getSession();
  if (!session) redirect("/admin/login");

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground lg:flex-row">
      <AdminSidebar
        name={session.email.split("@")[0]}
        email={session.email}
        role={session.role}
      />
      <main className="min-w-0 flex-1">{children}</main>
    </div>
  );
}
