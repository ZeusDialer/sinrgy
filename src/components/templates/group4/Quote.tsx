
"use client";
import React from "react";
import type { InvoiceProps } from "./Invoice";

export function Quote({ company, client, document }: InvoiceProps) {
  return (
    <div className="p-10 rounded-2xl shadow-xl w-[800px] font-sans bg-gradient-to-tr from-pink-50 via-white to-indigo-50 border border-gray-200">
      <header className="flex justify-between items-center border-b pb-6 mb-6">
        <img src={company.logo} className="h-14" />
        <h1
          className="text-3xl font-extrabold uppercase"
          style={{ color: company.colorPrimary }}
        >
          Presupuesto
        </h1>
      </header>

      <p className="mb-6 text-gray-700">
        Hola <span className="font-bold">{client.name}</span>,
      </p>
      <p className="mb-8">
        Aquí tienes una propuesta personalizada para ti 🚀
      </p>

      <table className="w-full mb-8">
        <thead>
          <tr className="bg-gradient-to-r from-pink-500 to-indigo-500 text-white">
            <th className="py-2 px-3 text-left">Descripción</th>
            <th className="py-2 px-3 text-right">Cantidad</th>
            <th className="py-2 px-3 text-right">Precio</th>
          </tr>
        </thead>
        <tbody>
          {document.items.map((item, i) => (
            <tr key={i} className="border-b border-gray-200">
              <td className="py-2 px-3">{item.description}</td>
              <td className="py-2 px-3 text-right">{item.qty}</td>
              <td className="py-2 px-3 text-right">€{item.price.toFixed(2)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="text-right">
        <h2
          className="text-2xl font-extrabold"
          style={{ color: company.colorPrimary }}
        >
          Total estimado: €{document.total.toFixed(2)}
        </h2>
      </div>
    </div>
  );
}
