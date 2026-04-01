
"use client";
import React from "react";
import type { InvoiceProps } from "./Invoice";

export function Quote({ company, client, document }: InvoiceProps) {
  return (
    <div className="p-10 bg-white font-serif rounded-2xl shadow-xl w-[800px] border border-gray-300">
      <header className="flex justify-between items-center border-b pb-6 mb-8">
        <img src={company.logo} className="h-16" />
        <h1 className="text-3xl font-extrabold uppercase tracking-widest" style={{ color: company.colorPrimary }}>
          Presupuesto
        </h1>
      </header>

      <p className="mb-6">Estimado/a <span className="font-bold">{client.name}</span>,</p>
      <p className="mb-8">Adjuntamos el presupuesto detallado de los servicios solicitados:</p>

      <table className="w-full mb-8 border-collapse">
        <thead>
          <tr className="border-b border-gray-400 text-gray-700">
            <th className="py-3 text-left">Descripción</th>
            <th className="py-3 text-right">Cantidad</th>
            <th className="py-3 text-right">Precio</th>
          </tr>
        </thead>
        <tbody>
          {document.items.map((item, i) => (
            <tr key={i} className="border-b border-gray-200">
              <td className="py-2">{item.description}</td>
              <td className="py-2 text-right">{item.qty}</td>
              <td className="py-2 text-right">€{item.price.toFixed(2)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="text-right">
        <h2 className="text-2xl font-bold" style={{ color: company.colorPrimary }}>
          Total estimado: €{document.total.toFixed(2)}
        </h2>
      </div>
    </div>
  );
}
