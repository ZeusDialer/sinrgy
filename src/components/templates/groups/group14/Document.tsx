
"use client";
import React from "react";

interface DocumentProps {
  company: { name: string; logo: string; email: string; phone: string; colorPrimary: string };
  content: string;
  titulo: string;
}

export function Document({ company, content, titulo }: DocumentProps) {
  return (
    <div className="w-[800px] bg-white rounded-xl border border-gray-300 font-sans text-gray-900 shadow-lg">
      <header className="flex justify-between items-center p-6 border-b border-gray-300" style={{ background: `linear-gradient(90deg, ${company?.colorPrimary}, #fbc2eb)` }}>
        <div className="flex items-center gap-4">
          <img src={company?.logo} className="h-14 rounded-full bg-white p-2" alt="Company Logo" />
          <h2 className="text-xl font-bold text-white">{company?.name}</h2>
        </div>
        <div className="text-sm text-white text-right">
          <p>{company?.email}</p>
          <p>{company?.phone}</p>
        </div>
      </header>
      <div className="p-6">
        <h1 className="text-2xl font-bold mb-4">{titulo}</h1>
        <div className="text-gray-900 leading-relaxed prose prose-lg" dangerouslySetInnerHTML={{ __html: content }} />
      </div>
      <footer className="p-6 text-center text-sm text-gray-700 border-t border-gray-300">
        Documento Creativo / Artístico – {company?.name}
      </footer>
    </div>
  );
}
