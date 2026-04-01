
"use client";
import React from "react";

interface DocumentProps {
  company: { name: string; logo: string; email: string; phone: string; colorPrimary: string };
  content: string;
}

export function Document({ company, content }: DocumentProps) {
  return (
    <div className="w-[800px] bg-white border border-gray-300 font-serif text-gray-900 rounded-2xl shadow-lg overflow-hidden">
      <header className="flex justify-between items-center p-8 border-b border-gray-200">
        <div className="flex items-center gap-4">
          <img src={company.logo} className="h-16" />
          <h2 className="text-2xl font-bold" style={{ color: company.colorPrimary }}>{company.name}</h2>
        </div>
        <div className="text-sm text-right text-gray-600">
          <p>{company.email}</p>
          <p>{company.phone}</p>
        </div>
      </header>

      <div className="p-8 text-gray-800 leading-relaxed prose prose-lg" dangerouslySetInnerHTML={{ __html: content }} />

      <footer className="p-6 text-center text-sm font-semibold text-gray-500 border-t border-gray-200">
        Documento confidencial – {company.name}
      </footer>
    </div>
  );
}
