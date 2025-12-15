import React from "react";

const baseClasses =
  "inline-flex items-center justify-center rounded-md text-sm font-medium cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-100 disabled:opacity-50 disabled:pointer-events-none";

const variantClasses = {
  primary:
    "bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm",
  outline:
    "border border-slate-300 bg-white hover:bg-slate-50 text-slate-800",
  ghost:
    "bg-transparent hover:bg-slate-100 text-slate-700",
  danger:
    "bg-rose-500 hover:bg-rose-600 text-white shadow-sm"
};

const sizeClasses = {
  sm: "h-8 px-3 text-xs",
  md: "h-9 px-4 text-sm",
  lg: "h-10 px-5 text-sm",
  icon: "h-9 w-9"
};

export function Button({
  variant = "primary",
  size = "md",
  className = "",
  children,
  ...props
}) {
  const variantClass = variantClasses[variant] || variantClasses.primary;
  const sizeClass = sizeClasses[size] || sizeClasses.md;

  return (
    <button
      className={`${baseClasses} ${variantClass} ${sizeClass} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
