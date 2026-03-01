"use client";

import { useState } from "react";
import { Check } from "lucide-react";
import { Input } from "@/components/ui/input";

const colorPresets = [
  { name: "Blue", value: "#2563eb", class: "bg-blue-600" },
  { name: "Green", value: "#16a34a", class: "bg-green-600" },
  { name: "Purple", value: "#9333ea", class: "bg-purple-600" },
  { name: "Red", value: "#dc2626", class: "bg-red-600" },
  { name: "Orange", value: "#ea580c", class: "bg-orange-600" },
  { name: "Teal", value: "#0d9488", class: "bg-teal-600" },
  { name: "Indigo", value: "#4f46e5", class: "bg-indigo-600" },
  { name: "Pink", value: "#db2777", class: "bg-pink-600" },
  { name: "Gray", value: "#475569", class: "bg-slate-600" },
  { name: "Cyan", value: "#0891b2", class: "bg-cyan-600" },
  { name: "Amber", value: "#d97706", class: "bg-amber-600" },
  { name: "Rose", value: "#e11d48", class: "bg-rose-600" },
];

interface ColorPickerProps {
  value: string;
  onChange: (color: string) => void;
}

export function ColorPicker({ value, onChange }: ColorPickerProps) {
  const [customColor, setCustomColor] = useState(value);

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-6 gap-2">
        {colorPresets.map((color) => (
          <button
            key={color.value}
            onClick={() => onChange(color.value)}
            className={`relative h-10 w-10 rounded-lg ${color.class} hover:scale-110 transition-transform ${
              value === color.value ? "ring-2 ring-offset-2 ring-gray-900" : ""
            }`}
            title={color.name}
          >
            {value === color.value && (
              <Check className="h-5 w-5 text-white absolute inset-0 m-auto" />
            )}
          </button>
        ))}
      </div>
      <div className="flex items-center gap-2">
        <input
          type="color"
          value={customColor}
          onChange={(e) => {
            setCustomColor(e.target.value);
            onChange(e.target.value);
          }}
          className="h-10 w-full rounded-lg border border-gray-200 cursor-pointer"
        />
        <Input
          type="text"
          value={value}
          onChange={(e) => {
            if (/^#[0-9A-F]{6}$/i.test(e.target.value)) {
              onChange(e.target.value);
              setCustomColor(e.target.value);
            }
          }}
          placeholder="#000000"
          className="w-24 h-10 text-sm font-mono"
        />
      </div>
    </div>
  );
}
