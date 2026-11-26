import React from "react";

/** Shown while a page's data is loading, or when loading failed (with a Retry button). */
export default function LoadState({ error, onRetry, label = "data" }) {
  if (error) {
    return (
      <div className="state-box" role="alert">
        <p className="status error">Could not load {label}: {error.message}</p>
        <button className="ghost-button" onClick={onRetry}>
          Retry
        </button>
      </div>
    );
  }
  return <p className="page-note">Loading {label}...</p>;
}
