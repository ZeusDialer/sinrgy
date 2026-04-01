
"use client";
import React from "react";
import type { InvoiceProps } from "./Invoice";

export function Quote({ company, client, document }: InvoiceProps) {
  return (
    <div className="w-[800px] rounded-2xl overflow-hidden shadow-lg font-sans text-gray-200 bg-gradient-to-tr from-gray-950 via-black to-gray-900 border border-gray-700">
      {/* Header */}
      <div className="flex justify-between items-center p-8 bg-gradient-to-r from-green-600 to-cyan-600 text-white shadow-lg">
        <img src={company.logo} className="h-14 w-14 rounded-full bg-white p-2" />
        <h1 className="text-3xl font-extrabold uppercase tracking-wider">Presupuesto</h1>
      </div>

      <div className="p-8">
        <p className="mb-4">Hola <span className="font-bold">{client.name}</span>,</p>
        <p className="mb-6">Aquí está nuestra propuesta tecnológica:</p>

        <table className="w-full mb-8 border-y border-gray-700">
          <thead>
            <tr className="bg-gradient-to-r from-green-700 to-cyan-700 text-white">
              <th className="py-3 px-4 text-left">Descripción</th>
              <th className="py-3 px-4 text-right">Cantidad</th>
              <th className="py-3 px-4 text-right">Precio</th>
            </tr>
          </thead>
          <tbody>
            {document.items.map((item, i) => (
              <tr key={i} className="odd:bg-gray-800 even:bg-gray-900">
                <td className="py-3 px-4">{item.description}</td>
                <td className="py-3 px-4 text-right">{item.qty}</td>
                <td className="py-3 px-4 text-right">€{item.price.toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="text-right">
          <h2 className="text-xl font-extrabold text-cyan-400">
            Total estimado: €{document.total.toFixed(2)}
          </h2>
        </div>
      </div>
    </div>
  );
}
