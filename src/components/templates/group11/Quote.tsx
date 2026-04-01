"use client";
import React from "react";
import type { InvoiceProps } from "./Invoice";

export default function QuoteGroup11({ company, client, document }: InvoiceProps) {
  return (
    <div className="w-[800px] bg-green-50 rounded-xl border border-green-200 font-sans text-gray-900 shadow-sm">
      {/* Header */}
      <div className="flex justify-between items-center p-6 border-b border-green-200 bg-green-100">
        <img src={company.logo} className="h-14 rounded-full bg-white p-2" />
        <h1 className="text-2xl font-bold tracking-tight" style={{ color: company.colorPrimary }}>Presupuesto</h1>
      </div>

      <div className="p-6">
        <p className="mb-4">Estimado/a <span className="font-semibold">{client.name}</span>,</p>
        <p className="mb-6">Le presentamos el presupuesto para nuestros productos/servicios naturales:</p>

        <table className="w-full border-collapse mb-6">
          <thead>
            <tr className="bg-green-200 text-green-900">
              <th className="py-2 px-4 text-left">Descripción</th>
              <th className="py-2 px-4 text-right">Cantidad</th>
              <th className="py-2 px-4 text-right">Precio</th>
            </tr>
          </thead>
          <tbody>
            {document.items.map((item, i) => (
              <tr key={i} className="border-b border-green-200">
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
