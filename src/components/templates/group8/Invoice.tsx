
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
    <div className="w-[800px] bg-white border border-gray-300 font-serif text-gray-900 rounded-2xl shadow-lg overflow-hidden">
      {/* Header */}
      <div className="flex justify-between items-center p-8 border-b border-gray-200">
        <div className="flex items-center gap-4">
          <img src={company.logo} alt="Logo" className="h-16" />
          <h1 className="text-3xl font-bold tracking-wide" style={{ color: company.colorPrimary }}>Factura</h1>
        </div>
        <div className="text-right">
          <p className="text-sm">#{document.id}</p>
          <p className="text-sm">{document.date}</p>
        </div>
      </div>

      {/* Company & Client */}
      <div className="grid grid-cols-2 gap-6 p-8">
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

      {/* Total */}
      <div className="text-right px-8 pb-8">
        <h2 className="text-2xl font-bold" style={{ color: company.colorPrimary }}>Total: €{document.total.toFixed(2)}</h2>
      </div>
    </div>
  );
}
