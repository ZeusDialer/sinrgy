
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
      className="flex items-center gap-4 p-4 rounded-xl shadow-md"
      style={{ borderLeft: `6px solid ${company.colorPrimary}`, background: "#f9fafb" }}
    >
      <img src={company.logo} alt="Logo" className="h-12 w-12 object-contain rounded-full border" />
      <div>
        <p className="font-bold text-gray-800">{name}</p>
        <p className="text-sm text-gray-600">{role} | {company.name}</p>
        <p className="text-sm text-gray-600">{phone} | {email}</p>
        <div className="flex gap-2 mt-1">
          <a href="https://linkedin.com" className="text-blue-600 text-sm">LinkedIn</a>
          <a href="https://twitter.com" className="text-sky-500 text-sm">Twitter</a>
        </div>
      </div>
    </div>
  );
}
