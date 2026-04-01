"use client";
import React from "react";

interface DocumentProps {
  company: { name: string; logo: string; email: string; phone: string; colorPrimary: string };
  content: string;
}

export default function DocumentGroup12({ company, content }: DocumentProps) {
  return (
    <div className="w-[800px] bg-gray-100 rounded-xl border border-gray-400 font-sans text-gray-900 shadow-md">
      <header className="flex justify-between items-center p-6 border-b border-gray-400 bg-gray-300">
        <div className="flex items-center gap-4">
          <img src={company.logo} className="h-14" />
          <h2 className="text-xl font-bold" style={{ color: company.colorPrimary }}>{company.name}</h2>
        </div>
        <div className="text-sm text-gray-700 text-right">
          <p>{company.email}</p>
          <p>{company.phone}</p>
        </div>
      </header>

      <div className="p-6 text-gray-900 leading-relaxed prose prose-lg" dangerouslySetInnerHTML={{ __html: content }} />

      <footer className="p-6 text-center text-sm text-gray-700 border-t border-gray-400">
        Documento Industrial / Urbano – {company.name}
      </footer>
    </div>
  );
}
