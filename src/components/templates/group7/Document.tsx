
"use client";
import React from "react";

interface DocumentProps {
  company: { name: string; logo: string; email: string; phone: string; colorPrimary: string };
  content: string;
}

export function Document({ company, content }: DocumentProps) {
  return (
    <div className="w-[800px] rounded-2xl overflow-hidden shadow-xl font-sans text-gray-200 bg-gradient-to-bl from-gray-950 via-black to-gray-900 border border-gray-700">
      <header className="flex justify-between items-center p-8 bg-gradient-to-r from-purple-700 to-blue-700 text-white">
        <div className="flex items-center gap-4">
          <img src={company.logo} className="h-14 w-14 rounded-full bg-white p-2" />
          <h2 className="text-2xl font-extrabold uppercase">{company.name}</h2>
        </div>
        <div className="text-sm text-right">
          <p>{company.email}</p>
          <p>{company.phone}</p>
        </div>
      </header>

      <div
        className="p-8 text-gray-300 leading-relaxed prose prose-invert prose-lg"
        dangerouslySetInnerHTML={{ __html: content }}
      />

      <footer className="p-6 text-center text-sm font-bold text-blue-400 border-t border-gray-700">
        © {new Date().getFullYear()} {company.name} · Documento Tecnológico
      </footer>
    </div>
  );
}
