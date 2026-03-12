"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";

type WebhookListItem = {
  _id: string;
  requestId: string;
  receivedAt: string;
  durationMs: number;
  signatureValid: boolean;
  parseOk: boolean;
  responseStatus: number;
  bodyHash: string;
  events: Array<{ type: string }>;
};

export default function WebhookListPage() {
  const sp = useSearchParams();

  const page = Math.max(1, parseInt(sp.get("page") ?? "1", 10) || 1);
  const limit = Math.min(200, Math.max(1, parseInt(sp.get("limit") ?? "50", 10) || 50));
  const signatureValid = sp.get("signatureValid") ?? "";
  const status = sp.get("status") ?? "";
  const eventType = sp.get("eventType") ?? "";
  const sourceUserId = sp.get("sourceUserId") ?? "";
  const q = sp.get("q") ?? "";

  const queryString = useMemo(() => {
    const qs = new URLSearchParams();
    qs.set("provider", "line");
    qs.set("page", String(page));
    qs.set("limit", String(limit));
    if (signatureValid) qs.set("signatureValid", signatureValid);
    if (status) qs.set("status", status);
    if (eventType) qs.set("eventType", eventType);
    if (sourceUserId) qs.set("sourceUserId", sourceUserId);
    if (q) qs.set("q", q);
    return qs.toString();
  }, [page, limit, signatureValid, status, eventType, sourceUserId, q]);

  const [items, setItems] = useState<WebhookListItem[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    async function run() {
      setLoading(true);
      setError("");
      try {
        const res = await fetch(`/api/admin/webhooks?${queryString}`, {
          method: "GET",
          headers: { accept: "application/json" },
        });
        if (!res.ok) {
          const text = await res.text();
          throw new Error(text || `Request failed: ${res.status}`);
        }
        const data = (await res.json()) as {
          items: WebhookListItem[];
          total: number;
          totalPages: number;
        };
        if (!cancelled) {
          setItems(data.items ?? []);
          setTotal(data.total ?? 0);
          setTotalPages(data.totalPages ?? 1);
        }
      } catch (e) {
        if (!cancelled) {
          setError(e instanceof Error ? e.message : "Failed to load");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    run();
    return () => {
      cancelled = true;
    };
  }, [queryString]);

  const prevHref = useMemo(() => {
    const qs = new URLSearchParams(sp.toString());
    qs.set("page", String(Math.max(1, page - 1)));
    return `/admin/webhooks?${qs.toString()}`;
  }, [sp, page]);

  const nextHref = useMemo(() => {
    const qs = new URLSearchParams(sp.toString());
    qs.set("page", String(page + 1));
    return `/admin/webhooks?${qs.toString()}`;
  }, [sp, page]);

  return (
    <div>
      <h1 className="mb-6 text-2xl font-semibold text-zinc-900 dark:text-zinc-100">
        Webhooks
      </h1>

      <div className="mb-4 grid gap-3 md:grid-cols-6">
        <div className="md:col-span-2">
          <label className="mb-1 block text-xs font-medium uppercase text-zinc-500 dark:text-zinc-400">
            Search (requestId/bodyHash)
          </label>
          <input
            defaultValue={q}
            name="q"
            form="webhookFilters"
            className="w-full rounded border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-100"
            placeholder="e.g. 1b2c..."
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium uppercase text-zinc-500 dark:text-zinc-400">
            Signature
          </label>
          <select
            defaultValue={signatureValid}
            name="signatureValid"
            form="webhookFilters"
            className="w-full rounded border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-100"
          >
            <option value="">All</option>
            <option value="true">Valid</option>
            <option value="false">Invalid</option>
          </select>
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium uppercase text-zinc-500 dark:text-zinc-400">
            Status
          </label>
          <input
            defaultValue={status}
            name="status"
            form="webhookFilters"
            className="w-full rounded border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-100"
            placeholder="200"
            inputMode="numeric"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium uppercase text-zinc-500 dark:text-zinc-400">
            Event type
          </label>
          <input
            defaultValue={eventType}
            name="eventType"
            form="webhookFilters"
            className="w-full rounded border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-100"
            placeholder="follow"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium uppercase text-zinc-500 dark:text-zinc-400">
            Source userId
          </label>
          <input
            defaultValue={sourceUserId}
            name="sourceUserId"
            form="webhookFilters"
            className="w-full rounded border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-100"
            placeholder="Uxxxx"
          />
        </div>
      </div>

      <form
        id="webhookFilters"
        method="GET"
        action="/admin/webhooks"
        className="mb-4 flex items-center gap-2"
      >
        <input type="hidden" name="page" value="1" />
        <input type="hidden" name="limit" value={String(limit)} />
        <button
          type="submit"
          className="rounded bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
        >
          Apply filters
        </button>
        <Link
          href="/admin/webhooks"
          className="rounded border border-zinc-300 px-4 py-2 text-sm hover:bg-zinc-50 dark:border-zinc-600 dark:hover:bg-zinc-700"
        >
          Reset
        </Link>
      </form>

      <div className="overflow-hidden rounded-lg border border-zinc-200 bg-white shadow dark:border-zinc-700 dark:bg-zinc-800">
        {error ? (
          <div className="px-4 py-8 text-sm text-red-600 dark:text-red-400">
            {error}
          </div>
        ) : loading ? (
          <div className="px-4 py-8 text-sm text-zinc-500 dark:text-zinc-400">
            Loading…
          </div>
        ) : (
          <table className="min-w-full divide-y divide-zinc-200 dark:divide-zinc-700">
            <thead>
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase text-zinc-500 dark:text-zinc-400">
                  Received
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase text-zinc-500 dark:text-zinc-400">
                  Status
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase text-zinc-500 dark:text-zinc-400">
                  Signature
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase text-zinc-500 dark:text-zinc-400">
                  Events
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase text-zinc-500 dark:text-zinc-400">
                  Duration
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase text-zinc-500 dark:text-zinc-400">
                  Request
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200 dark:divide-zinc-700">
              {items.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-8 text-center text-zinc-500 dark:text-zinc-400"
                  >
                    No webhook logs yet.
                  </td>
                </tr>
              ) : (
                items.map((it) => (
                  <tr key={it._id}>
                    <td className="whitespace-nowrap px-4 py-3 text-sm text-zinc-900 dark:text-zinc-100">
                      {new Date(it.receivedAt).toLocaleString()}
                    </td>
                    <td className="px-4 py-3 text-sm">
                      <span
                        className={
                          it.responseStatus >= 500
                            ? "text-red-600 dark:text-red-400"
                            : it.responseStatus >= 400
                              ? "text-amber-600 dark:text-amber-400"
                              : "text-green-600 dark:text-green-400"
                        }
                      >
                        {it.responseStatus}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm text-zinc-700 dark:text-zinc-300">
                      {it.signatureValid ? "Valid" : "Invalid"}
                    </td>
                    <td className="px-4 py-3 text-sm text-zinc-700 dark:text-zinc-300">
                      {it.events?.length ?? 0}
                    </td>
                    <td className="px-4 py-3 text-sm text-zinc-500 dark:text-zinc-400">
                      {it.durationMs} ms
                    </td>
                    <td className="px-4 py-3 text-sm">
                      <Link
                        href={`/admin/webhooks/${it._id}`}
                        className="font-mono text-blue-600 hover:underline dark:text-blue-400"
                      >
                        {it.requestId.slice(0, 8)}…
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        )}

        {!loading && !error && totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-zinc-200 px-4 py-3 dark:border-zinc-700">
            <p className="text-sm text-zinc-500 dark:text-zinc-400">
              Page {page} of {totalPages} ({total} total)
            </p>
            <div className="flex gap-2">
              {page > 1 && (
                <Link
                  href={prevHref}
                  className="rounded border border-zinc-300 px-3 py-1 text-sm hover:bg-zinc-50 dark:border-zinc-600 dark:hover:bg-zinc-700"
                >
                  Previous
                </Link>
              )}
              {page < totalPages && (
                <Link
                  href={nextHref}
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

