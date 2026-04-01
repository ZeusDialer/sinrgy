"use client";
import React from "react";

interface EmailSignatureProps {
  name: string;
  role: string;
  phone: string;
  email: string;
  company: { name: string; logo: string; colorPrimary: string };
}

export default function EmailSignatureGroup15({ name, role, phone, email, company }: EmailSignatureProps) {
  return (
    <div className="flex items-center gap-4 p-4 border-t mt-4 rounded-lg font-sans border-gray-200 bg-white">
      <img src={company.logo} alt="Logo" className="h-14 w-14 object-contain rounded-full bg-white p-2" />
      <div>
        <p className="font-semibold text-gray-900" style={{ color: company.colorPrimary }}>{name}</p>
        <p className="text-sm text-gray-600">{role} | {company.name}</p>
        <p className="text-sm text-gray-600">{phone} | {email}</p>
      </div>
    </div>
  );
}