import React from "react";
import { Link } from "react-router-dom";
import { FaSpinner, FaChevronRight } from "react-icons/fa";

export const COLORS = {
  primary: "#4F46E5",         // indigo-600
  primaryLight: "#EEF2FF",
  dark: "#1F2937",
  gray: "#6B7280",
  lightGray: "#F9FAFB",
  border: "#E5E7EB",
  danger: "#EF4444",
  success: "#10B981",
  white: "#FFFFFF",
  warning: "#F59E0B",
  background: "#F3F4F6",
};

// ----- Loading Spinner (CSS keyframes) -----
export const Spinner = ({ size = 24, color = COLORS.primary, className = "" }) => (
  <div
    className={`inline-block animate-spin rounded-full border-4 border-solid border-current border-r-transparent align-[-0.125em] motion-reduce:animate-[spin_1.5s_linear_infinite] ${className}`}
    style={{ width: size, height: size, color }}
    role="status"
  >
    <span className="sr-only">Loading...</span>
  </div>
);

export const Screen = ({ children, className = "" }) => (
  <div className={`min-h-screen bg-gray-50 p-4 md:p-6 ${className}`}>{children}</div>
);

export const Card = ({ children, className = "", onClick, hoverable = false }) => (
  <div
    onClick={onClick}
    className={`bg-white rounded-2xl border border-gray-200 p-5 shadow-sm transition-all duration-200 ${
      hoverable ? "hover:shadow-md hover:border-indigo-200 cursor-pointer" : ""
    } ${className}`}
  >
    {children}
  </div>
);

export const Field = ({ label, icon, error, className = "", ...props }) => (
  <div className={`mb-4 ${className}`}>
    {label && <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>}
    <div
      className={`flex items-center border rounded-xl bg-white transition-colors focus-within:ring-2 focus-within:ring-indigo-200 ${
        error ? "border-red-500 focus-within:ring-red-200" : "border-gray-300 focus-within:border-indigo-500"
      }`}
    >
      {icon && <span className="pl-3 text-gray-400">{icon}</span>}
      <input
        className="flex-1 p-3 outline-none bg-transparent text-gray-800 placeholder-gray-400"
        {...props}
      />
    </div>
    {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
  </div>
);

export const Button = ({
  title,
  onClick,
  loading,
  variant = "primary",
  disabled,
  className = "",
  icon,
  size = "medium",
}) => {
  const base =
    "flex items-center justify-center font-semibold rounded-xl transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed";
  const sizes = {
    small: "px-3 py-1.5 text-sm",
    medium: "px-5 py-3 text-base",
    large: "px-6 py-4 text-lg",
  };
  const variants = {
    primary: "bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm hover:shadow",
    secondary: "bg-gray-200 hover:bg-gray-300 text-gray-800",
    danger: "bg-red-600 hover:bg-red-700 text-white shadow-sm hover:shadow",
    success: "bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm hover:shadow",
  };
  return (
    <button
      onClick={onClick}
      disabled={disabled || loading}
      className={`${base} ${sizes[size]} ${variants[variant]} ${className}`}
    >
      {loading ? (
        <Spinner size={20} color="currentColor" />
      ) : (
        <>
          {icon && <span className="mr-2">{icon}</span>}
          {title}
        </>
      )}
    </button>
  );
};

export const StatBox = ({ label, value, accent, icon, className = "" }) => (
  <div
    className={`flex-1 min-w-[150px] bg-white rounded-2xl border border-gray-200 p-5 shadow-sm transition hover:shadow-md ${className}`}
  >
    <div className="flex items-center gap-3">
      {icon && (
        <div className="p-2 rounded-full bg-indigo-50 text-indigo-600" style={{ color: accent || COLORS.primary }}>
          {icon}
        </div>
      )}
      <span
        className="text-3xl font-extrabold tracking-tight"
        style={{ color: accent || COLORS.dark }}
      >
        {value}
      </span>
    </div>
    <p className="text-xs text-gray-500 mt-1 font-medium uppercase tracking-wider">{label}</p>
  </div>
);

export const SectionTitle = ({ children, icon, rightAction, className = "" }) => (
  <div className={`flex justify-between items-center mt-6 mb-3 ${className}`}>
    <div className="flex items-center gap-2">
      {icon && <span className="text-indigo-600 text-xl">{icon}</span>}
      <h2 className="text-xl font-bold text-gray-800 tracking-tight">{children}</h2>
    </div>
    {rightAction && rightAction}
  </div>
);

export const ErrorText = ({ children }) =>
  children ? (
    <div className="flex items-center bg-red-50 border border-red-200 p-4 rounded-xl mb-3 text-red-700">
      <span className="mr-2 text-lg">⚠️</span>
      <span className="text-sm font-medium">{children}</span>
    </div>
  ) : null;

export const SuccessText = ({ children }) =>
  children ? (
    <div className="flex items-center bg-emerald-50 border border-emerald-200 p-4 rounded-xl mb-3 text-emerald-700">
      <span className="mr-2 text-lg">✅</span>
      <span className="text-sm font-medium">{children}</span>
    </div>
  ) : null;

export const Badge = ({ children, variant = "primary", className = "" }) => {
  const variants = {
    primary: "bg-indigo-100 text-indigo-800",
    danger: "bg-red-100 text-red-800",
    success: "bg-emerald-100 text-emerald-800",
    warning: "bg-yellow-100 text-yellow-800",
    gray: "bg-gray-100 text-gray-800",
  };
  return (
    <span
      className={`inline-block px-3 py-1 text-xs font-semibold rounded-full ${variants[variant]} ${className}`}
    >
      {children}
    </span>
  );
};

export const ListItem = ({ title, subtitle, rightText, icon, onClick, leftIcon }) => (
  <div
    onClick={onClick}
    className="flex items-center justify-between py-3 border-b border-gray-100 cursor-pointer hover:bg-gray-50 px-2 transition"
  >
    <div className="flex items-center gap-3 flex-1">
      {leftIcon && <span className="text-indigo-600">{leftIcon}</span>}
      <div>
        <p className="font-semibold text-gray-800">{title}</p>
        {subtitle && <p className="text-sm text-gray-500">{subtitle}</p>}
      </div>
    </div>
    <div className="flex items-center gap-2">
      {rightText && <span className="text-gray-600">{rightText}</span>}
      {icon && <span className="text-gray-400">{icon}</span>}
    </div>
  </div>
);

// Re-export spinner as LoadingSpinner for easier usage
export const LoadingSpinner = Spinner;