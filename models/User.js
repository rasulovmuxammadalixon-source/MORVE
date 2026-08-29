import mongoose from "mongoose";

const AddressSchema = new mongoose.Schema(
  {
    label: { type: String, trim: true, default: "Адрес" },
    address: { type: String, trim: true, required: true },
    lat: { type: Number, required: true },
    lng: { type: Number, required: true },
    isDefault: { type: Boolean, default: false },
  },
  { _id: true }
);

const UserSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    phone: { type: String, required: true, unique: true, trim: true },
    email: { type: String, trim: true, lowercase: true, default: null },
    telegram: { type: String, trim: true, default: null },
    addresses: { type: [AddressSchema], default: [] },
    passwordHash: { type: String, required: true },
  },
  { timestamps: true }
);

export default mongoose.models.User || mongoose.model("User", UserSchema);
