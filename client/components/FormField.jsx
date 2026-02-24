import React from "react";

export default function FormField({ label, id, error, children }) {
  return (
    <div className="field-wrap">
      <label htmlFor={id}>{label}</label>
      {children}
      {error ? <small className="field-error">{error}</small> : null}
    </div>
  );
}
