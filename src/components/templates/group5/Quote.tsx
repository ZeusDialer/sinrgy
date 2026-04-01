
"use client";
import React from "react";
import type { InvoiceProps } from "./Invoice";

export function Quote({ company, client, document }: InvoiceProps) {
  return (
    <div className="w-[800px] bg-white border border-gray-300 font-sans text-gray-900">
      {/* Header */}
      <div
        className="flex justify-between items-center px-8 py-6"
        style={{ backgroundColor: company.colorPrimary, color: "white" }}
      >
        <img src={company.logo} className="h-12" />
        <h1 className="text-2xl font-bold uppercase tracking-wider">Presupuesto</h1>
      </div>

      <div className="px-8 py-6">
        <p className="mb-6">Estimado/a {client.name},</p>
        <p className="mb-8">
          Le presentamos la siguiente propuesta formal:
        </p>

        <table className="w-full border-collapse mb-8">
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
          <h2 className="text-xl font-bold">
            Total estimado:{" "}
            <span style={{ color: company.colorPrimary }}>
              €{document.total.toFixed(2)}
            </span>
          </h2>
        </div>
      </div>
    </div>
  );
}
