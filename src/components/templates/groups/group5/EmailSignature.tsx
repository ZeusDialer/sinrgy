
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
      className="flex items-center gap-4 p-4 border-t mt-4"
      style={{ borderColor: company.colorPrimary }}
    >
      <img src={company.logo} alt="Logo" className="h-12 w-12 object-contain" />
      <div className="font-sans">
        <p className="font-bold text-gray-900">{name}</p>
        <p className="text-sm text-gray-700">
          {role} | {company.name}
        </p>
        <p className="text-sm">{phone} | {email}</p>
      </div>
    </div>
  );
}
