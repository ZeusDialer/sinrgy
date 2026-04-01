
"use client";
import React from "react";
import type { InvoiceProps } from "./Invoice";

export function Quote({ company, client, document }: InvoiceProps) {
  return (
    <div className="p-8 bg-gradient-to-tr from-white to-gray-50 rounded-2xl shadow-xl w-[800px] border">
      <header className="flex justify-between items-center border-b-2 pb-4 mb-6" style={{ borderColor: company.colorPrimary }}>
        <img src={company.logo} className="h-12" />
        <h1 className="text-2xl font-bold" style={{ color: company.colorPrimary }}>
          PRESUPUESTO #{document.id}
        </h1>
      </header>

      <div className="mb-6 bg-gray-100 rounded-lg p-4">
        <p className="font-medium">Estimado {client.name},</p>
        <p className="text-sm text-gray-600">Adjuntamos la estimación detallada de los servicios solicitados:</p>
      </div>

      <table className="w-full text-left mb-6 border rounded-lg overflow-hidden">
        <thead className="bg-gray-200">
          <tr>
            <th className="py-2 px-2">Descripción</th>
            <th className="py-2 px-2 text-right">Cantidad</th>
            <th className="py-2 px-2 text-right">Precio</th>
          </tr>
        </thead>
        <tbody>
          {document.items.map((item, i) => (
            <tr key={i} className="border-b">
              <td className="py-2 px-2">{item.description}</td>
              <td className="py-2 px-2 text-right">{item.qty}</td>
              <td className="py-2 px-2 text-right">€{item.price.toFixed(2)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="text-right">
        <h2 className="text-xl font-bold">
          Estimación total: <span style={{ color: company.colorPrimary }}>€{document.total.toFixed(2)}</span>
        </h2>
      </div>
    </div>
  );
}
