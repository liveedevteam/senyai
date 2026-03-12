import { getServerSession } from "next-auth";
import Link from "next/link";
import { authOptions } from "@/lib/auth";
import AdminSignOut from "./AdminSignOut";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return <>{children}</>;
  }

  return (
    <div className="flex min-h-screen bg-zinc-100 dark:bg-zinc-900">
      <aside className="flex min-h-screen w-56 flex-col border-r border-zinc-200 bg-white dark:border-zinc-700 dark:bg-zinc-800">
        <div className="flex h-16 items-center border-b border-zinc-200 px-4 dark:border-zinc-700">
          <span className="font-semibold text-zinc-900 dark:text-zinc-100">
            Admin
          </span>
        </div>
        <nav className="flex flex-col gap-1 p-2">
          <Link
            href="/admin/dashboard"
            className="rounded px-3 py-2 text-zinc-700 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-700"
          >
            Dashboard
          </Link>
          <Link
            href="/admin/user"
            className="rounded px-3 py-2 text-zinc-700 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-700"
          >
            User
          </Link>
          <Link
            href="/admin/coupon"
            className="rounded px-3 py-2 text-zinc-700 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-700"
          >
            Coupon
          </Link>
          <Link
            href="/admin/webhooks"
            className="rounded px-3 py-2 text-zinc-700 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-700"
          >
            Webhooks
          </Link>
        </nav>
        <div className="mt-auto border-t border-zinc-200 p-2 dark:border-zinc-700">
          <p className="truncate px-3 py-1 text-sm text-zinc-500 dark:text-zinc-400">
            {session.user?.email}
          </p>
          <AdminSignOut />
        </div>
      </aside>
      <main className="flex-1 p-6">{children}</main>
    </div>
  );
}
