
"use client";
import React from "react";

interface DocumentProps {
  company: { name: string; logo: string; email: string; phone: string; colorPrimary: string };
  content: string;
}

export function Document({ company, content }: DocumentProps) {
  return (
    <div className="w-[800px] rounded-2xl shadow-2xl font-sans overflow-hidden bg-gradient-to-br from-pink-50 via-white to-yellow-50 border-4 border-dashed border-pink-400">
      <header className="flex justify-between items-center p-8 bg-gradient-to-r from-pink-500 to-yellow-500 text-white">
        <div className="flex items-center gap-4">
          <img src={company.logo} className="h-14 bg-white p-2 rounded-full" />
          <h2 className="text-2xl font-extrabold uppercase">{company.name}</h2>
        </div>
        <div className="text-sm text-right">
          <p>{company.email}</p>
          <p>{company.phone}</p>
        </div>
      </header>

      <div
        className="p-8 text-gray-800 leading-relaxed prose prose-lg"
        dangerouslySetInnerHTML={{ __html: content }}
      />

      <footer className="p-6 text-center text-sm font-bold text-pink-600 border-t-2 border-yellow-400">
        © {new Date().getFullYear()} {company.name} · Documento Creativo
      </footer>
    </div>
  );
}
