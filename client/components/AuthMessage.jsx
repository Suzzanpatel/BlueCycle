import React from "react";

export default function AuthMessage({ type, text }) {
  if (!text) return null;

  return <p className={`auth-message ${type}`}>{text}</p>;
}
