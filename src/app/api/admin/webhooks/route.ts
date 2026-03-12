import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import dbConnect from "@/lib/mongodb";
import { authOptions } from "@/lib/auth";
import WebhookLog from "@/models/WebhookLog";

export async function GET(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await dbConnect();

  const url = new URL(request.url);
  const sp = url.searchParams;

  const provider = sp.get("provider") ?? "line";
  const from = sp.get("from");
  const to = sp.get("to");
  const signatureValidParam = sp.get("signatureValid");
  const statusParam = sp.get("status");
  const eventType = sp.get("eventType");
  const sourceUserId = sp.get("sourceUserId");
  const q = sp.get("q");

  const limit = Math.min(200, Math.max(1, parseInt(sp.get("limit") ?? "50", 10) || 50));
  const page = Math.max(1, parseInt(sp.get("page") ?? "1", 10) || 1);
  const skip = (page - 1) * limit;

  const query: Record<string, unknown> = { provider };

  if (from || to) {
    const range: Record<string, Date> = {};
    if (from) range.$gte = new Date(from);
    if (to) range.$lte = new Date(to);
    query.receivedAt = range;
  }

  if (signatureValidParam === "true") query.signatureValid = true;
  if (signatureValidParam === "false") query.signatureValid = false;

  if (statusParam) {
    const status = parseInt(statusParam, 10);
    if (!Number.isNaN(status)) query.responseStatus = status;
  }

  if (eventType) {
    query["events.type"] = eventType;
  }

  if (sourceUserId) {
    query["events.sourceUserId"] = sourceUserId;
  }

  if (q) {
    const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    query.$or = [
      { requestId: { $regex: escaped, $options: "i" } },
      { bodyHash: { $regex: escaped, $options: "i" } },
    ];
  }

  const [items, total] = await Promise.all([
    WebhookLog.find(query)
      .sort({ receivedAt: -1 })
      .skip(skip)
      .limit(limit)
      .select({
        provider: 1,
        requestId: 1,
        receivedAt: 1,
        durationMs: 1,
        signatureValid: 1,
        parseOk: 1,
        responseStatus: 1,
        bodyHash: 1,
        events: 1,
      })
      .lean(),
    WebhookLog.countDocuments(query),
  ]);

  const totalPages = Math.max(1, Math.ceil(total / limit));

  return NextResponse.json({
    items,
    page,
    limit,
    total,
    totalPages,
  });
}

