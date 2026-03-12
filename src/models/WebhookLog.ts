import mongoose, { Schema, Model } from "mongoose";

export type WebhookProvider = "line";

export interface IWebhookLogAction {
  action: string;
  ok: boolean;
  error?: string;
}

export interface IWebhookLogEvent {
  type: string;
  timestamp: number;
  sourceUserId?: string;
  replyTokenPresent?: boolean;
  actions: IWebhookLogAction[];
  outcomes?: Record<string, unknown>;
}

export interface IWebhookLogError {
  message: string;
  stack?: string;
}

export interface IWebhookLog {
  _id: mongoose.Types.ObjectId;
  provider: WebhookProvider;
  requestId: string;
  receivedAt: Date;
  durationMs: number;
  method: string;
  path: string;
  headers: {
    xLineSignature?: string;
    userAgent?: string;
    contentType?: string;
  };
  rawBody: string;
  bodyHash: string;
  signatureValid: boolean;
  parseOk: boolean;
  responseStatus: number;
  error?: IWebhookLogError;
  events: IWebhookLogEvent[];
  expireAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const WebhookLogActionSchema = new Schema<IWebhookLogAction>(
  {
    action: { type: String, required: true },
    ok: { type: Boolean, required: true },
    error: { type: String },
  },
  { _id: false }
);

const WebhookLogEventSchema = new Schema<IWebhookLogEvent>(
  {
    type: { type: String, required: true },
    timestamp: { type: Number, required: true },
    sourceUserId: { type: String },
    replyTokenPresent: { type: Boolean },
    actions: { type: [WebhookLogActionSchema], required: true, default: [] },
    outcomes: { type: Schema.Types.Mixed },
  },
  { _id: false }
);

const WebhookLogSchema = new Schema<IWebhookLog>(
  {
    provider: { type: String, required: true, default: "line" },
    requestId: { type: String, required: true, unique: true },
    receivedAt: { type: Date, required: true, default: Date.now },
    durationMs: { type: Number, required: true, default: 0 },
    method: { type: String, required: true, default: "POST" },
    path: { type: String, required: true, default: "/api/webhook/line" },
    headers: {
      xLineSignature: { type: String },
      userAgent: { type: String },
      contentType: { type: String },
    },
    rawBody: { type: String, required: true, default: "" },
    bodyHash: { type: String, required: true, index: true },
    signatureValid: { type: Boolean, required: true, default: false, index: true },
    parseOk: { type: Boolean, required: true, default: false },
    responseStatus: { type: Number, required: true, default: 0, index: true },
    error: {
      message: { type: String },
      stack: { type: String },
    },
    events: { type: [WebhookLogEventSchema], required: true, default: [] },
    expireAt: {
      type: Date,
      required: true,
      default: () => new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      index: true,
    },
  },
  { timestamps: true }
);

WebhookLogSchema.index({ receivedAt: -1 });
WebhookLogSchema.index({ provider: 1, receivedAt: -1 });
WebhookLogSchema.index({ "events.type": 1 });
WebhookLogSchema.index({ "events.sourceUserId": 1 });
WebhookLogSchema.index({ expireAt: 1 }, { expireAfterSeconds: 0 });

const WebhookLog: Model<IWebhookLog> =
  mongoose.models.WebhookLog ??
  mongoose.model<IWebhookLog>("WebhookLog", WebhookLogSchema);

export default WebhookLog;

