
"use client";
import React from "react";
import type { InvoiceProps } from "./Invoice"; // Reutilizamos tipos

export function Quote({ company, client, document }: InvoiceProps) {
  return (
    <div className="p-8 bg-white rounded-2xl shadow w-[800px]">
      <header className="flex justify-between items-center border-b pb-4 mb-6">
        <img src={company?.logo} className="h-12" alt="Company Logo" />
        <h1 className="text-2xl font-bold text-gray-700">PRESUPUESTO #{document?.id}</h1>
      </header>

      <p className="mb-4">Estimado {client?.name},</p>
      <p className="mb-6">Le presentamos la siguiente estimación de servicios:</p>

      <table className="w-full text-left mb-6">
        <thead>
          <tr className="border-b">
            <th className="py-2">Descripción</th>
            <th className="py-2 text-right">Cantidad</th>
            <th className="py-2 text-right">Precio</th>
          </tr>
        </thead>
        <tbody>
          {document?.items.map((item, i) => (
            <tr key={i} className="border-b">
              <td className="py-2">{item.description}</td>
              <td className="py-2 text-right">{item.qty}</td>
              <td className="py-2 text-right">€{item.price.toFixed(2)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="text-right">
        <h2 className="text-xl font-bold">
          Estimación total: <span style={{ color: company?.colorPrimary }}>€{document?.total.toFixed(2)}</span>
        </h2>
      </div>
    </div>
  );
}
