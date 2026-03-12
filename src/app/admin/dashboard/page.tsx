import dbConnect from "@/lib/mongodb";
import User from "@/models/User";
import Coupon from "@/models/Coupon";
import Link from "next/link";

export default async function DashboardPage() {
  await dbConnect();
  const [totalUsers, totalCoupons, usedCoupons] = await Promise.all([
    User.countDocuments(),
    Coupon.countDocuments(),
    Coupon.countDocuments({ usedAt: { $ne: null } }),
  ]);
  const unusedCoupons = totalCoupons - usedCoupons;

  return (
    <div>
      <h1 className="mb-6 text-2xl font-semibold text-zinc-900 dark:text-zinc-100">
        Dashboard
      </h1>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-lg border border-zinc-200 bg-white p-4 shadow dark:border-zinc-700 dark:bg-zinc-800">
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            Total Users
          </p>
          <p className="mt-1 text-2xl font-semibold text-zinc-900 dark:text-zinc-100">
            {totalUsers}
          </p>
          <Link
            href="/admin/user"
            className="mt-2 text-sm text-blue-600 hover:underline dark:text-blue-400"
          >
            View users
          </Link>
        </div>
        <div className="rounded-lg border border-zinc-200 bg-white p-4 shadow dark:border-zinc-700 dark:bg-zinc-800">
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            Total Coupons
          </p>
          <p className="mt-1 text-2xl font-semibold text-zinc-900 dark:text-zinc-100">
            {totalCoupons}
          </p>
          <Link
            href="/admin/coupon"
            className="mt-2 text-sm text-blue-600 hover:underline dark:text-blue-400"
          >
            View coupons
          </Link>
        </div>
        <div className="rounded-lg border border-zinc-200 bg-white p-4 shadow dark:border-zinc-700 dark:bg-zinc-800">
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            Used Coupons
          </p>
          <p className="mt-1 text-2xl font-semibold text-zinc-900 dark:text-zinc-100">
            {usedCoupons}
          </p>
        </div>
        <div className="rounded-lg border border-zinc-200 bg-white p-4 shadow dark:border-zinc-700 dark:bg-zinc-800">
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            Unused Coupons
          </p>
          <p className="mt-1 text-2xl font-semibold text-zinc-900 dark:text-zinc-100">
            {unusedCoupons}
          </p>
        </div>
      </div>
    </div>
  );
}
