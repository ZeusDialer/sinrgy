
"use client";
import React from "react";
import type { InvoiceProps } from "./Invoice";

export function Quote({ company, client, document }: InvoiceProps) {
  return (
    <div className="w-[800px] bg-white border border-gray-300 font-serif text-gray-900 rounded-2xl shadow-lg overflow-hidden">
      {/* Header */}
      <div className="flex justify-between items-center p-8 border-b border-gray-200">
        <img src={company.logo} className="h-16" />
        <h1 className="text-3xl font-bold tracking-wide" style={{ color: company.colorPrimary }}>Presupuesto</h1>
      </div>

      <div className="p-8">
        <p className="mb-4">Estimado/a <span className="font-semibold">{client.name}</span>,</p>
        <p className="mb-6">Le presentamos el siguiente presupuesto detallado:</p>

        <table className="w-full mb-8 border-collapse">
          <thead>
            <tr className="bg-gray-100 border-b border-gray-300 text-gray-700">
              <th className="py-3 px-8 text-left">Descripción</th>
              <th className="py-3 px-8 text-right">Cantidad</th>
              <th className="py-3 px-8 text-right">Precio</th>
            </tr>
          </thead>
          <tbody>
            {document.items.map((item, i) => (
              <tr key={i} className="border-b border-gray-200">
                <td className="py-2 px-8">{item.description}</td>
                <td className="py-2 px-8 text-right">{item.qty}</td>
                <td className="py-2 px-8 text-right">€{item.price.toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="text-right">
          <h2 className="text-2xl font-bold" style={{ color: company.colorPrimary }}>Total estimado: €{document.total.toFixed(2)}</h2>
        </div>
      </div>
    </div>
  );
}
