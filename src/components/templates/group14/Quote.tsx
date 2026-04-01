"use client";
import React from "react";
import type { InvoiceProps } from "./Invoice";

export default function QuoteGroup14({ company, client, document }: InvoiceProps) {
  return (
    <div className="w-[800px] bg-white rounded-xl border border-gray-300 font-sans text-gray-900 shadow-lg">
      {/* Header */}
      <div className="flex justify-between items-center p-6 border-b border-gray-300" style={{ background: `linear-gradient(90deg, ${company.colorPrimary}, #f6d365)` }}>
        <img src={company.logo} className="h-14 rounded-full bg-white p-2" />
        <h1 className="text-2xl font-bold tracking-tight text-white">Presupuesto</h1>
      </div>

      <div className="p-6">
        <p className="mb-4">Estimado/a <span className="font-semibold">{client.name}</span>,</p>
        <p className="mb-6">Le presentamos nuestro presupuesto creativo:</p>

        <table className="w-full border-collapse mb-6">
          <thead>
            <tr className="bg-gray-100 text-gray-800">
              <th className="py-2 px-4 text-left">Descripción</th>
              <th className="py-2 px-4 text-right">Cantidad</th>
              <th className="py-2 px-4 text-right">Precio</th>
            </tr>
          </thead>
          <tbody>
            {document.items.map((item, i) => (
              <tr key={i} className="border-b border-gray-200">
                <td className="py-2 px-4">{item.description}</td>
                <td className="py-2 px-4 text-right">{item.qty}</td>
                <td className="py-2 px-4 text-right">€{item.price.toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="text-right">
          <h2 className="text-xl font-bold" style={{ color: company.colorPrimary }}>Total estimado: €{document.total.toFixed(2)}</h2>
        </div>
      </div>
    </div>
  );
}
