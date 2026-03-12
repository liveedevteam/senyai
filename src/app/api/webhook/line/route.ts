import { NextRequest, NextResponse } from "next/server";
import { Client, validateSignature } from "@line/bot-sdk";
import dbConnect from "@/lib/mongodb";
import User from "@/models/User";
import Coupon from "@/models/Coupon";
import { generateCouponCode } from "@/lib/coupon-code";

const LINE_CHANNEL_SECRET = process.env.LINE_CHANNEL_SECRET ?? "";
const LINE_CHANNEL_ACCESS_TOKEN = process.env.LINE_CHANNEL_ACCESS_TOKEN ?? "";

interface LineWebhookEvent {
  type: string;
  replyToken?: string;
  source?: { type: string; userId?: string };
  timestamp: number;
}

interface LineWebhookBody {
  destination?: string;
  events?: LineWebhookEvent[];
}

function createLineClient(): Client | null {
  if (!LINE_CHANNEL_ACCESS_TOKEN) return null;
  return new Client({
    channelAccessToken: LINE_CHANNEL_ACCESS_TOKEN,
  });
}

function buildNewUserCouponFlex(code: string) {
  return {
    type: "flex" as const,
    altText: "คูปองสำหรับสมาชิกใหม่",
    contents: {
      type: "bubble" as const,
      size: "mega" as const,
      body: {
        type: "box" as const,
        layout: "vertical" as const,
        spacing: "md" as const,
        contents: [
          {
            type: "text" as const,
            text: "คูปองสำหรับสมาชิกใหม่",
            weight: "bold" as const,
            size: "lg" as const,
            wrap: true,
          },
          {
            type: "text" as const,
            text: `คูปอง ${code} ใช้สำหรับแลกหมูกรอบน้ำจิ้มซีฟุ๊ดฟรี 1 ขีด (79 บาท)`,
            size: "sm" as const,
            color: "#555555" as const,
            wrap: true,
          },
        ],
      },
      footer: {
        type: "box" as const,
        layout: "vertical" as const,
        spacing: "sm" as const,
        contents: [
          {
            type: "button" as const,
            style: "primary" as const,
            color: "#111827" as const,
            action: {
              type: "postback" as const,
              label: "แลกสิทธิ์",
              data: `redeem_coupon:${code}`,
            },
          },
        ],
      },
    },
  };
}

export async function POST(request: NextRequest) {
  const signature = request.headers.get("x-line-signature") ?? "";

  let rawBody: string;
  try {
    rawBody = await request.text();
  } catch {
    return NextResponse.json(
      { error: "Invalid body" },
      { status: 400 }
    );
  }

  if (!validateSignature(rawBody, LINE_CHANNEL_SECRET, signature)) {
    return NextResponse.json(
      { error: "Invalid signature" },
      { status: 401 }
    );
  }

  let body: LineWebhookBody;
  try {
    body = JSON.parse(rawBody) as LineWebhookBody;
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON" },
      { status: 400 }
    );
  }

  const events = body.events ?? [];
  if (events.length === 0) {
    return NextResponse.json({ ok: true });
  }

  await dbConnect();
  const client = createLineClient();

  for (const event of events) {
    if (event.type === "follow" && event.source?.userId && event.replyToken) {
      const lineUserId = event.source.userId;
      const existing = await User.findOne({ lineUserId });
      if (!existing) {
        const [newUser] = await User.create([
          {
            lineUserId,
            displayName: undefined,
          },
        ]);
        let code = generateCouponCode(10);
        let exists = await Coupon.findOne({ code });
        while (exists) {
          code = generateCouponCode(10);
          exists = await Coupon.findOne({ code });
        }
        await Coupon.create({
          code,
          userId: newUser._id,
          type: "new_user_one_time",
          usedAt: null,
        });
        if (client) {
          try {
            await client.replyMessage(
              event.replyToken,
              buildNewUserCouponFlex(code)
            );
          } catch (err) {
            console.error("LINE reply error:", err);
          }
        }
      } else if (client) {
        try {
          await client.replyMessage(event.replyToken, {
            type: "text",
            text: "Welcome back!",
          });
        } catch (err) {
          console.error("LINE reply error:", err);
        }
      }
    }
  }

  return NextResponse.json({ ok: true });
}
