"use client";
import React from "react";

interface DocumentProps {
  company: { name: string; logo: string; email: string; phone: string; colorPrimary: string };
  content: string;
  titulo: string;
}

export function Document({ company, content, titulo }: DocumentProps) {
  return (
    <div className="p-8 bg-white rounded-2xl shadow-2xl w-[800px] border-l-8" style={{ borderColor: company.colorPrimary }}>
      <header className="flex justify-between items-center mb-6">
        <div className="flex items-center gap-3">
          <img src={company.logo} className="h-14" alt="Company Logo"/>
          <h2 className="text-xl font-bold" style={{ color: company.colorPrimary }}>
            {titulo || company.name}
          </h2>
        </div>
        <p className="text-sm text-gray-500">{company.email} · {company.phone}</p>
      </header>

      <div className="prose max-w-none mb-6" dangerouslySetInnerHTML={{ __html: content }} />

      <footer className="border-t pt-4 text-sm text-gray-500">
        Documento generado automáticamente por {company.name}
      </footer>
    </div>
  );
}
