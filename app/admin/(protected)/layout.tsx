import { requireUser } from "@/lib/auth";
import { AdminShell } from "@/components/admin/shell";
export const dynamic = "force-dynamic";
export const metadata = {
  title: "LEYMAR Studio",
  robots: { index: false, follow: false },
};
export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { profile, role } = await requireUser();
  return (
    <AdminShell name={profile.display_name || "Mi cuenta"} role={role}>
      {children}
    </AdminShell>
  );
}
