"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type WebhookDetail = {
  _id: string;
  provider: string;
  requestId: string;
  receivedAt: string;
  durationMs: number;
  method: string;
  path: string;
  headers: Record<string, string | undefined>;
  rawBody: string;
  bodyHash: string;
  signatureValid: boolean;
  parseOk: boolean;
  responseStatus: number;
  error?: { message?: string; stack?: string };
  events: Array<{
    type: string;
    timestamp: number;
    sourceUserId?: string;
    replyTokenPresent?: boolean;
    actions: Array<{ action: string; ok: boolean; error?: string }>;
    outcomes?: Record<string, unknown>;
  }>;
};

export default function WebhookDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const [item, setItem] = useState<WebhookDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function run() {
      setLoading(true);
      setError("");
      try {
        const { id } = await params;
        const res = await fetch(`/api/admin/webhooks/${id}`, {
          method: "GET",
          headers: { accept: "application/json" },
        });
        if (!res.ok) {
          const text = await res.text();
          throw new Error(text || `Request failed: ${res.status}`);
        }
        const data = (await res.json()) as { item: WebhookDetail };
        if (!cancelled) setItem(data.item);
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
  }, [params]);

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-zinc-900 dark:text-zinc-100">
          Webhook detail
        </h1>
        <Link
          href="/admin/webhooks"
          className="rounded border border-zinc-300 px-3 py-2 text-sm hover:bg-zinc-50 dark:border-zinc-600 dark:hover:bg-zinc-700"
        >
          Back
        </Link>
      </div>

      {error ? (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900/30 dark:bg-red-950/30 dark:text-red-300">
          {error}
        </div>
      ) : loading || !item ? (
        <div className="text-sm text-zinc-500 dark:text-zinc-400">Loading…</div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <div className="rounded-lg border border-zinc-200 bg-white p-4 shadow dark:border-zinc-700 dark:bg-zinc-800">
              <h2 className="mb-3 text-sm font-medium uppercase text-zinc-500 dark:text-zinc-400">
                Summary
              </h2>
              <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
                <div>
                  <dt className="text-xs text-zinc-500 dark:text-zinc-400">
                    Received
                  </dt>
                  <dd className="text-sm text-zinc-900 dark:text-zinc-100">
                    {new Date(item.receivedAt).toLocaleString()}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-zinc-500 dark:text-zinc-400">
                    Status
                  </dt>
                  <dd className="text-sm text-zinc-900 dark:text-zinc-100">
                    {item.responseStatus}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-zinc-500 dark:text-zinc-400">
                    Signature
                  </dt>
                  <dd className="text-sm text-zinc-900 dark:text-zinc-100">
                    {item.signatureValid ? "Valid" : "Invalid"}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-zinc-500 dark:text-zinc-400">
                    Duration
                  </dt>
                  <dd className="text-sm text-zinc-900 dark:text-zinc-100">
                    {item.durationMs} ms
                  </dd>
                </div>
                <div className="sm:col-span-2">
                  <dt className="text-xs text-zinc-500 dark:text-zinc-400">
                    Request ID
                  </dt>
                  <dd className="font-mono text-sm text-zinc-900 dark:text-zinc-100">
                    {item.requestId}
                  </dd>
                </div>
                <div className="sm:col-span-2">
                  <dt className="text-xs text-zinc-500 dark:text-zinc-400">
                    Body hash
                  </dt>
                  <dd className="font-mono text-sm text-zinc-900 dark:text-zinc-100">
                    {item.bodyHash}
                  </dd>
                </div>
                {item.error?.message && (
                  <div className="sm:col-span-2">
                    <dt className="text-xs text-zinc-500 dark:text-zinc-400">
                      Error
                    </dt>
                    <dd className="text-sm text-red-700 dark:text-red-300">
                      {item.error.message}
                    </dd>
                  </div>
                )}
              </dl>
            </div>

            <div className="mt-4 rounded-lg border border-zinc-200 bg-white p-4 shadow dark:border-zinc-700 dark:bg-zinc-800">
              <h2 className="mb-3 text-sm font-medium uppercase text-zinc-500 dark:text-zinc-400">
                Events
              </h2>
              {item.events?.length ? (
                <div className="space-y-4">
                  {item.events.map((ev, idx) => (
                    <div
                      key={`${ev.type}-${idx}`}
                      className="rounded border border-zinc-200 p-3 dark:border-zinc-700"
                    >
                      <div className="flex flex-wrap items-center gap-3">
                        <span className="rounded bg-zinc-900 px-2 py-0.5 text-xs font-medium text-white dark:bg-zinc-100 dark:text-zinc-900">
                          {ev.type}
                        </span>
                        <span className="text-xs text-zinc-500 dark:text-zinc-400">
                          {new Date(ev.timestamp).toLocaleString()}
                        </span>
                        {ev.sourceUserId && (
                          <span className="font-mono text-xs text-zinc-600 dark:text-zinc-300">
                            {ev.sourceUserId}
                          </span>
                        )}
                      </div>

                      <div className="mt-3 overflow-hidden rounded border border-zinc-200 dark:border-zinc-700">
                        <table className="min-w-full divide-y divide-zinc-200 dark:divide-zinc-700">
                          <thead>
                            <tr>
                              <th className="px-3 py-2 text-left text-xs font-medium uppercase text-zinc-500 dark:text-zinc-400">
                                Action
                              </th>
                              <th className="px-3 py-2 text-left text-xs font-medium uppercase text-zinc-500 dark:text-zinc-400">
                                Result
                              </th>
                              <th className="px-3 py-2 text-left text-xs font-medium uppercase text-zinc-500 dark:text-zinc-400">
                                Error
                              </th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-zinc-200 dark:divide-zinc-700">
                            {ev.actions?.length ? (
                              ev.actions.map((a, i) => (
                                <tr key={`${a.action}-${i}`}>
                                  <td className="px-3 py-2 text-sm text-zinc-900 dark:text-zinc-100">
                                    {a.action}
                                  </td>
                                  <td className="px-3 py-2 text-sm">
                                    <span
                                      className={
                                        a.ok
                                          ? "text-green-600 dark:text-green-400"
                                          : "text-red-600 dark:text-red-400"
                                      }
                                    >
                                      {a.ok ? "OK" : "FAIL"}
                                    </span>
                                  </td>
                                  <td className="px-3 py-2 text-sm text-zinc-500 dark:text-zinc-400">
                                    {a.error ?? "—"}
                                  </td>
                                </tr>
                              ))
                            ) : (
                              <tr>
                                <td
                                  colSpan={3}
                                  className="px-3 py-4 text-center text-sm text-zinc-500 dark:text-zinc-400"
                                >
                                  No actions recorded.
                                </td>
                              </tr>
                            )}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-zinc-500 dark:text-zinc-400">
                  No events.
                </p>
              )}
            </div>
          </div>

          <div>
            <div className="rounded-lg border border-zinc-200 bg-white p-4 shadow dark:border-zinc-700 dark:bg-zinc-800">
              <h2 className="mb-3 text-sm font-medium uppercase text-zinc-500 dark:text-zinc-400">
                Raw body
              </h2>
              <pre className="max-h-[70vh] overflow-auto rounded bg-zinc-950 p-3 text-xs text-zinc-100">
                {item.rawBody}
              </pre>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

