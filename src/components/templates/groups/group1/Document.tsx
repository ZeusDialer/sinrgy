
"use client";
import React from "react";

interface DocumentProps {
  company: { name: string; logo: string; email: string; phone: string };
  content: string; // HTML del cuerpo del documento
  titulo: string;
}

export function Document({ company, content, titulo }: DocumentProps) {
  return (
    <div className="p-8 bg-white rounded-2xl shadow w-[800px]">
      <header className="border-b pb-4 mb-6 flex justify-between items-center">
        <img src={company?.logo} className="h-12" alt="Company Logo"/>
        <h2 className="text-lg font-bold text-gray-700">{company?.name || "Tu Empresa"}</h2>
      </header>

      <h1 className="text-2xl font-bold mb-4">{titulo}</h1>
      <div className="prose max-w-none mb-6" dangerouslySetInnerHTML={{ __html: content }} />

      <footer className="border-t pt-4 text-sm text-gray-500">
        {company?.name} · {company?.email} · {company?.phone}
      </footer>
    </div>
  );
}
