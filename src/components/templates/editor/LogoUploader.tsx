

"use client";
import React, { useRef } from "react";
import { Button } from "@/components/ui/button";

interface LogoUploaderProps {
    onUpload: (url: string) => void;
    currentLogo: string | null;
}

export default function LogoUploader({ onUpload, currentLogo }: LogoUploaderProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
          if(typeof reader.result === 'string') {
              onUpload(reader.result);
          }
      }
      reader.readAsDataURL(file);
    }
  };

  return (
    <div>
      {currentLogo && <img src={currentLogo} alt="Logo" className="h-16 mb-2 object-contain" />}
      <Button variant="outline" size="sm" onClick={() => fileInputRef.current?.click()}>
        Subir logotipo
      </Button>
      <input type="file" accept="image/*" ref={fileInputRef} onChange={handleFileChange} className="hidden" />
    </div>
  );
}

