
"use client";
import React from "react";
import type { InvoiceProps } from "./Invoice";

export function Quote({ company, client, document }: InvoiceProps) {
  return (
    <div className="w-[800px] rounded-2xl shadow-xl font-sans overflow-hidden bg-gradient-to-bl from-pink-50 via-white to-yellow-50 border-4 border-dotted border-yellow-400">
      {/* Header */}
      <div className="flex justify-between items-center p-8 text-white" style={{ background: `linear-gradient(to right, ${company.colorPrimary}, ${company.colorSecondary})` }}>
        <img src={company.logo} className="h-14 bg-white p-2 rounded-full" />
        <h1 className="text-3xl font-extrabold uppercase tracking-wider">Presupuesto</h1>
      </div>

      <div className="p-8">
        <p className="mb-4">Hola <span className="font-bold">{client.name}</span>,</p>
        <p className="mb-6">Aquí te dejamos nuestra propuesta creativa:</p>

        <table className="w-full mb-8 border-t-2 border-b-2 border-yellow-400">
          <thead>
            <tr className="text-white" style={{ background: `linear-gradient(to right, ${company.colorSecondary}, ${company.colorPrimary})` }}>
              <th className="py-3 px-4 text-left">Descripción</th>
              <th className="py-3 px-4 text-right">Cantidad</th>
              <th className="py-3 px-4 text-right">Precio</th>
            </tr>
          </thead>
          <tbody>
            {document.items.map((item, i) => (
              <tr key={i} className="odd:bg-pink-50 even:bg-yellow-50">
                <td className="py-3 px-4">{item.description}</td>
                <td className="py-3 px-4 text-right">{item.qty}</td>
                <td className="py-3 px-4 text-right">€{item.price.toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="text-right">
          <h2 className="text-2xl font-extrabold" style={{ color: company.colorPrimary }}>
            Total estimado: €{document.total.toFixed(2)}
          </h2>
        </div>
      </div>
    </div>
  );
}
