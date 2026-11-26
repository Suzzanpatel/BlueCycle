/**
 * Models for collections owned by other services. Schemas mirror the owning service's
 * model; only the fields the admin panel reads or edits are declared, and `strict: false`
 * leaves any other stored fields untouched.
 */
import mongoose from "mongoose";
import { getConnection } from "../config/connections.js";

export const USER_ROLES = ["Corporate", "NGO", "Citizen", "Government", "Admin"];

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true },
    password: { type: String, select: false },
    role: { type: String, required: true, enum: USER_ROLES },
    status: { type: String, enum: ["active", "inactive"], default: "active" }
  },
  { timestamps: true, versionKey: false, strict: false }
);

const projectSchema = new mongoose.Schema(
  {
    projectName: { type: String, required: true, trim: true },
    location: { type: String, required: true, trim: true },
    status: { type: String, required: true, enum: ["planning", "active", "completed"] },
    plasticRemovalGoalKg: { type: Number, min: 0 },
    plasticCollectedKg: { type: Number, min: 0, default: 0 }
  },
  { timestamps: true, versionKey: false, strict: false }
);

const pollutionReportSchema = new mongoose.Schema(
  {
    title: String,
    location: String,
    severityLevel: { type: String, enum: ["Low", "Moderate", "High", "Critical"] }
  },
  { timestamps: true, versionKey: false, strict: false }
);

/** Registers a model on a connection once and reuses it afterwards. */
function lazyModel(connectionName, modelName, schema) {
  let model;
  return () => {
    model ??= getConnection(connectionName).model(modelName, schema);
    return model;
  };
}

/** Registered users — auth-api database, `users` collection. */
export const User = lazyModel("auth", "User", userSchema);

/** NGO cleanup projects — ngo-api database, `projects` collection. */
export const Project = lazyModel("ngo", "Project", projectSchema);

/** Citizen pollution reports — citizen-api database, `pollutionreports` collection. */
export const PollutionReport = lazyModel("citizen", "PollutionReport", pollutionReportSchema);
