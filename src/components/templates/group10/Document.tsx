"use client";
import React from "react";

interface DocumentProps {
  company: { name: string; logo: string; email: string; phone: string; colorPrimary: string };
  content: string;
}

export default function DocumentGroup10({ company, content }: DocumentProps) {
  return (
    <div className="w-[800px] bg-beige-50 rounded-xl border border-brown-400 font-serif text-brown-900 shadow-md">
      <header className="flex justify-between items-center p-6 border-b border-brown-400">
        <div className="flex items-center gap-4">
          <img src={company.logo} className="h-16 rounded-full bg-white p-2" />
          <h2 className="text-2xl font-bold" style={{ color: company.colorPrimary }}>{company.name}</h2>
        </div>
        <div className="text-sm text-brown-700 text-right">
          <p>{company.email}</p>
          <p>{company.phone}</p>
        </div>
      </header>

      <div className="p-6 text-brown-800 leading-relaxed prose prose-lg" dangerouslySetInnerHTML={{ __html: content }} />

      <footer className="p-6 text-center text-sm font-semibold text-brown-700 border-t border-brown-300">
        Documento Retro – {company.name}
      </footer>
    </div>
  );
}
