
"use client";
import React from "react";

interface DocumentProps {
  company: { name: string; logo: string; email: string; phone: string; colorPrimary: string };
  content: string;
}

export function Document({ company, content }: DocumentProps) {
  return (
    <div className="p-12 rounded-2xl shadow-2xl w-[800px] font-sans bg-gradient-to-br from-blue-50 via-white to-cyan-50 border border-gray-200">
      <header className="flex justify-between items-center mb-8 border-b pb-6">
        <div className="flex items-center gap-4">
          <img src={company.logo} className="h-16" />
          <h2
            className="text-2xl font-extrabold"
            style={{ color: company.colorPrimary }}
          >
            {company.name}
          </h2>
        </div>
        <div className="text-right text-sm text-gray-600">
          <p>{company.email}</p>
          <p>{company.phone}</p>
        </div>
      </header>

      <div
        className="prose prose-lg max-w-none mb-10 text-gray-800"
        dangerouslySetInnerHTML={{ __html: content }}
      />

      <footer
        className="pt-6 border-t text-center text-sm"
        style={{ color: company.colorPrimary }}
      >
        © {new Date().getFullYear()} {company.name} – Documento corporativo
      </footer>
    </div>
  );
}
