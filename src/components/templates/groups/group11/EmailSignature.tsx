"use client";
import React from "react";

interface EmailSignatureProps {
  name: string;
  role: string;
  phone: string;
  email: string;
  company: { name: string; logo: string; colorPrimary: string };
}

export default function EmailSignatureGroup11({ name, role, phone, email, company }: EmailSignatureProps) {
  return (
    <div className="flex items-center gap-4 p-4 border-t mt-4 rounded-lg font-sans border-green-200 bg-green-50">
      <img src={company.logo} alt="Logo" className="h-14 w-14 object-contain rounded-full bg-white p-2" />
      <div>
        <p className="font-bold text-green-900" style={{ color: company.colorPrimary }}>{name}</p>
        <p className="text-sm text-green-800">{role} | {company.name}</p>
        <p className="text-sm">{phone} | {email}</p>
      </div>
    </div>
  );
}
