import mongoose, { Schema, Model } from "mongoose";

export type CouponType = "new_user_one_time";

export interface ICoupon {
  _id: mongoose.Types.ObjectId;
  code: string;
  userId: mongoose.Types.ObjectId;
  usedAt: Date | null;
  createdAt: Date;
  type: CouponType;
}

const CouponSchema = new Schema<ICoupon>(
  {
    code: { type: String, required: true, unique: true },
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    usedAt: { type: Date, default: null },
    createdAt: { type: Date, default: Date.now },
    type: { type: String, required: true, default: "new_user_one_time" },
  },
  { timestamps: true }
);

CouponSchema.index({ code: 1 });
CouponSchema.index({ userId: 1 });

const Coupon: Model<ICoupon> =
  mongoose.models.Coupon ?? mongoose.model<ICoupon>("Coupon", CouponSchema);
export default Coupon;
