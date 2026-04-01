
"use client";
import React from "react";

interface EmailSignatureProps {
  name: string;
  role: string;
  phone: string;
  email: string;
  company: { name: string; logo: string };
}

export function EmailSignature({ name, role, phone, email, company }: EmailSignatureProps) {
  return (
    <div className="flex gap-4 items-center border-t pt-4 mt-4">
      <img src={company?.logo} className="h-12" alt="Company Logo" />
      <div>
        <p className="font-bold">{name}</p>
        <p className="text-sm">{role} | {company?.name}</p>
        <p className="text-sm">{phone} | {email}</p>
      </div>
    </div>
  );
}
