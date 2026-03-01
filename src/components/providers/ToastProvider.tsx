"use client";

import { Toaster, toast } from "react-hot-toast";

export function ToastProvider() {
  return (
    <Toaster
      position="top-right"
      reverseOrder={false}
      gutter={8}
      containerClassName=""
      containerStyle={{}}
      toastOptions={{
        // Default options for all toasts
        className: "",
        duration: 3000,
        style: {
          background: "#fff",
          color: "#1f2937",
          borderRadius: "8px",
          padding: "12px 16px",
          fontSize: "14px",
          fontWeight: "500",
          boxShadow: "0 4px 12px rgba(0, 0, 0, 0.15)",
          border: "1px solid #e5e7eb",
        },
        // Success toast
        success: {
          duration: 3000,
          style: {
            background: "#10b981",
            color: "#fff",
            border: "none",
          },
          iconTheme: {
            primary: "#fff",
            secondary: "#10b981",
          },
        },
        // Error toast
        error: {
          duration: 4000,
          style: {
            background: "#ef4444",
            color: "#fff",
            border: "none",
          },
          iconTheme: {
            primary: "#fff",
            secondary: "#ef4444",
          },
        },
      }}
    />
  );
}

export function useToast() {
  return {
    showToast: {
      success: (message: string) => toast.success(message),
      error: (message: string) => toast.error(message),
      info: (message: string) => toast(message),
    },
  };
}

