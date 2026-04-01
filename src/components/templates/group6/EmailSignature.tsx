
"use client";
import React from "react";

interface EmailSignatureProps {
  name: string;
  role: string;
  phone: string;
  email: string;
  company: { name: string; logo: string; colorPrimary: string };
}

export function EmailSignature({ name, role, phone, email, company }: EmailSignatureProps) {
  return (
    <div
      className="flex items-center gap-4 p-4 border-t-4 mt-4 rounded-lg"
      style={{ borderColor: company.colorPrimary }}
    >
      <img src={company.logo} alt="Logo" className="h-14 w-14 object-contain rounded-full bg-white p-2" />
      <div className="font-sans">
        <p className="font-extrabold text-lg" style={{ color: company.colorPrimary }}>
          {name}
        </p>
        <p className="text-sm text-pink-600 font-bold">{role} | {company.name}</p>
        <p className="text-sm">{phone} | {email}</p>
      </div>
    </div>
  );
}
