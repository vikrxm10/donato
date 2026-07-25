"use client";

import { useAppStore } from "@/lib/store";
import { X, CheckCircle, AlertCircle, Info } from "lucide-react";
import { useEffect } from "react";

export default function Toast() {
  const { toast, setToast } = useAppStore();

  if (!toast) return null;

  const bgClasses = {
    success: "bg-green-500 text-white border border-green-600",
    error: "bg-red-500 text-white border border-red-600",
    info: "bg-blue-500 text-white border border-blue-600",
  };

  const icons = {
    success: <CheckCircle className="w-5 h-5 mr-2 shrink-0" />,
    error: <AlertCircle className="w-5 h-5 mr-2 shrink-0" />,
    info: <Info className="w-5 h-5 mr-2 shrink-0" />,
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 flex items-center shadow-xl rounded-xl p-4 min-w-[280px] max-w-sm transition-all duration-300 animate-slide-in">
      <div className={`flex items-center w-full rounded-xl p-4 ${bgClasses[toast.type]}`}>
        {icons[toast.type]}
        <p className="text-sm font-medium pr-4 grow">{toast.message}</p>
        <button onClick={() => setToast(null)} className="hover:opacity-75 shrink-0">
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
