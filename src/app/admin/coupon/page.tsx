import dbConnect from "@/lib/mongodb";
import Coupon from "@/models/Coupon";
import User from "@/models/User";
import Link from "next/link";

const PAGE_SIZE = 20;

export default async function CouponListPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; filter?: string }>;
}) {
  await dbConnect();
  const { page: pageParam, filter } = await searchParams;
  const page = Math.max(1, parseInt(pageParam ?? "1", 10) || 1);
  const skip = (page - 1) * PAGE_SIZE;

  const query: { usedAt?: null | { $ne: null } } = {};
  if (filter === "used") query.usedAt = { $ne: null };
  if (filter === "unused") query.usedAt = null;

  const [coupons, total] = await Promise.all([
    Coupon.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(PAGE_SIZE)
      .populate("userId", "lineUserId displayName")
      .lean(),
    Coupon.countDocuments(query),
  ]);

  const totalPages = Math.ceil(total / PAGE_SIZE);

  return (
    <div>
      <h1 className="mb-6 text-2xl font-semibold text-zinc-900 dark:text-zinc-100">
        Coupons
      </h1>
      <div className="mb-4 flex gap-2">
        <Link
          href="/admin/coupon"
          className={`rounded px-3 py-1 text-sm ${
            !filter
              ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900"
              : "border border-zinc-300 hover:bg-zinc-50 dark:border-zinc-600 dark:hover:bg-zinc-700"
          }`}
        >
          All
        </Link>
        <Link
          href="/admin/coupon?filter=unused"
          className={`rounded px-3 py-1 text-sm ${
            filter === "unused"
              ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900"
              : "border border-zinc-300 hover:bg-zinc-50 dark:border-zinc-600 dark:hover:bg-zinc-700"
          }`}
        >
          Unused
        </Link>
        <Link
          href="/admin/coupon?filter=used"
          className={`rounded px-3 py-1 text-sm ${
            filter === "used"
              ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900"
              : "border border-zinc-300 hover:bg-zinc-50 dark:border-zinc-600 dark:hover:bg-zinc-700"
          }`}
        >
          Used
        </Link>
      </div>
      <div className="overflow-hidden rounded-lg border border-zinc-200 bg-white shadow dark:border-zinc-700 dark:bg-zinc-800">
        <table className="min-w-full divide-y divide-zinc-200 dark:divide-zinc-700">
          <thead>
            <tr>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase text-zinc-500 dark:text-zinc-400">
                Code
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase text-zinc-500 dark:text-zinc-400">
                User
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase text-zinc-500 dark:text-zinc-400">
                Type
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase text-zinc-500 dark:text-zinc-400">
                Status
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase text-zinc-500 dark:text-zinc-400">
                Created
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-200 dark:divide-zinc-700">
            {coupons.length === 0 ? (
              <tr>
                <td
                  colSpan={5}
                  className="px-4 py-8 text-center text-zinc-500 dark:text-zinc-400"
                >
                  No coupons yet.
                </td>
              </tr>
            ) : (
              coupons.map((c) => {
                const user = c.userId as { lineUserId?: string; displayName?: string } | null;
                return (
                  <tr key={String(c._id)}>
                    <td className="whitespace-nowrap px-4 py-3 font-mono text-sm text-zinc-900 dark:text-zinc-100">
                      {c.code}
                    </td>
                    <td className="px-4 py-3 text-sm text-zinc-700 dark:text-zinc-300">
                      {user?.displayName ?? user?.lineUserId ?? "—"}
                    </td>
                    <td className="px-4 py-3 text-sm text-zinc-500 dark:text-zinc-400">
                      {c.type}
                    </td>
                    <td className="px-4 py-3 text-sm">
                      {c.usedAt ? (
                        <span className="text-amber-600 dark:text-amber-400">
                          Used
                        </span>
                      ) : (
                        <span className="text-green-600 dark:text-green-400">
                          Unused
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-sm text-zinc-500 dark:text-zinc-400">
                      {c.createdAt
                        ? new Date(c.createdAt).toLocaleString()
                        : "—"}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
        {totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-zinc-200 px-4 py-3 dark:border-zinc-700">
            <p className="text-sm text-zinc-500 dark:text-zinc-400">
              Page {page} of {totalPages} ({total} total)
            </p>
            <div className="flex gap-2">
              {page > 1 && (
                <Link
                  href={`/admin/coupon?page=${page - 1}${filter ? `&filter=${filter}` : ""}`}
                  className="rounded border border-zinc-300 px-3 py-1 text-sm hover:bg-zinc-50 dark:border-zinc-600 dark:hover:bg-zinc-700"
                >
                  Previous
                </Link>
              )}
              {page < totalPages && (
                <Link
                  href={`/admin/coupon?page=${page + 1}${filter ? `&filter=${filter}` : ""}`}
                  className="rounded border border-zinc-300 px-3 py-1 text-sm hover:bg-zinc-50 dark:border-zinc-600 dark:hover:bg-zinc-700"
                >
                  Next
                </Link>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
