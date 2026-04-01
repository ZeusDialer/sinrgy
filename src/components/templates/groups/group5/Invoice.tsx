
"use client";
import React from "react";

interface Item {
  description: string;
  qty: number;
  price: number;
}
interface InvoiceProps {
  company: { name: string; logo: string; colorPrimary: string; email: string; phone: string };
  client: { name: string; email: string };
  document: { id: string; date: string; items: Item[]; total: number };
}

export function Invoice({ company, client, document }: InvoiceProps) {
  return (
    <div className="w-[800px] bg-white border border-gray-300 font-sans text-gray-900">
      {/* Header */}
      <div
        className="flex justify-between items-center px-8 py-6"
        style={{ backgroundColor: company.colorPrimary, color: "white" }}
      >
        <img src={company.logo} alt="Logo" className="h-12" />
        <div className="text-right">
          <h1 className="text-2xl font-bold uppercase tracking-wider">Factura</h1>
          <p className="text-sm">#{document.id}</p>
          <p className="text-sm">Fecha: {document.date}</p>
        </div>
      </div>

      {/* Company & Client */}
      <div className="px-8 py-6 grid grid-cols-2 gap-6 border-b border-gray-300">
        <div>
          <h2 className="font-semibold">{company.name}</h2>
          <p className="text-sm">{company.email}</p>
          <p className="text-sm">{company.phone}</p>
        </div>
        <div className="text-right">
          <h2 className="font-semibold">Cliente</h2>
          <p>{client.name}</p>
          <p>{client.email}</p>
        </div>
      </div>

      {/* Items */}
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="bg-gray-100 border-b border-gray-300 text-gray-700">
            <th className="py-3 px-8">Descripción</th>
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

      {/* Total */}
      <div className="px-8 py-6 text-right border-t border-gray-300">
        <h2 className="text-xl font-bold">
          Total:{" "}
          <span style={{ color: company.colorPrimary }}>
            €{document.total.toFixed(2)}
          </span>
        </h2>
      </div>
    </div>
  );
}
