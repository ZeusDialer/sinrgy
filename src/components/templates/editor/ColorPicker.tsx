

"use client";
import React from "react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";

interface ColorPickerProps {
    label: string;
    value: string;
    onChange: (value: string) => void;
}

export default function ColorPicker({ label, value, onChange }: ColorPickerProps) {
  return (
    <div className="mb-2">
      <Label className="block text-sm font-medium mb-1">{label}</Label>
      <div className="flex items-center gap-2">
        <Input
            type="color"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className="w-10 h-10 p-1 border rounded-md cursor-pointer"
        />
        <Input
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className="flex-1"
        />
      </div>
    </div>
  );
}

