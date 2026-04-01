"use client";
import React from "react";

interface DocumentProps {
  company: { name: string; logo: string; email: string; phone: string; colorPrimary: string };
  content: string;
}

export default function DocumentGroup11({ company, content }: DocumentProps) {
  return (
    <div className="w-[800px] bg-green-50 rounded-xl border border-green-200 font-sans text-gray-900 shadow-sm">
      <header className="flex justify-between items-center p-6 border-b border-green-200 bg-green-100">
        <div className="flex items-center gap-4">
          <img src={company.logo} className="h-14 rounded-full bg-white p-2" />
          <h2 className="text-xl font-bold" style={{ color: company.colorPrimary }}>{company.name}</h2>
        </div>
        <div className="text-sm text-green-800 text-right">
          <p>{company.email}</p>
          <p>{company.phone}</p>
        </div>
      </header>

      <div className="p-6 text-green-900 leading-relaxed prose prose-lg" dangerouslySetInnerHTML={{ __html: content }} />

      <footer className="p-6 text-center text-sm text-green-700 border-t border-green-200">
        Documento Eco / Natural – {company.name}
      </footer>
    </div>
  );
}
