import mongoose from "mongoose";

/** Roles a user may choose when signing up. */
export const signupRoles = ["Corporate", "NGO", "Citizen", "Government"];

/** All roles stored in the database. "Admin" can only be created with `npm run create-admin`. */
export const allRoles = [...signupRoles, "Admin"];

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 80 },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, "Please provide a valid email address."]
    },
    // Stored as a bcrypt hash. `select: false` keeps it out of queries unless explicitly requested.
    password: { type: String, required: true, minlength: 8, select: false },
    role: { type: String, enum: allRoles, required: true },
    status: { type: String, enum: ["active", "inactive"], default: "active" }
  },
  { timestamps: true, versionKey: false }
);

/** Shape returned to clients — never includes the password hash. */
userSchema.methods.toPublic = function toPublic() {
  return {
    id: this._id,
    name: this.name,
    email: this.email,
    role: this.role,
    status: this.status,
    createdAt: this.createdAt
  };
};

export default mongoose.model("User", userSchema);
