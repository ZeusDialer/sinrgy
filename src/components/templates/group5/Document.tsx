
"use client";
import React from "react";

interface DocumentProps {
  company: { name: string; logo: string; email: string; phone: string; colorPrimary: string };
  content: string;
}

export function Document({ company, content }: DocumentProps) {
  return (
    <div className="w-[800px] bg-white border border-gray-300 font-sans text-gray-900">
      <header
        className="flex justify-between items-center px-8 py-6"
        style={{ backgroundColor: company.colorPrimary, color: "white" }}
      >
        <div className="flex items-center gap-4">
          <img src={company.logo} className="h-12" />
          <h2 className="text-xl font-bold uppercase">{company.name}</h2>
        </div>
        <div className="text-sm text-right">
          <p>{company.email}</p>
          <p>{company.phone}</p>
        </div>
      </header>

      <div
        className="px-8 py-10 text-gray-800 leading-relaxed"
        dangerouslySetInnerHTML={{ __html: content }}
      />

      <footer className="px-8 py-6 text-sm text-gray-500 border-t border-gray-300 text-center">
        Documento confidencial – {company.name}
      </footer>
    </div>
  );
}
