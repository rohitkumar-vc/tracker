import React from "react";

export function Input({ label, error, className = "", ...props }) {
  return (
    <div className="space-y-1 text-left">
      {label && (
        <label className="block text-xs font-medium text-slate-600">
          {label}
        </label>
      )}
      <input
        className={`w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-100 ${className}`}
        {...props}
      />
      {error && <p className="text-xs text-rose-400">{error}</p>}
    </div>
  );
}
