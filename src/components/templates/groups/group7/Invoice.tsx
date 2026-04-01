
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
    <div className="w-[800px] rounded-2xl overflow-hidden shadow-lg font-sans text-gray-200 bg-gradient-to-br from-gray-900 via-black to-gray-950 border border-gray-700">
      {/* Header */}
      <div className="flex justify-between items-center p-8 bg-gradient-to-r from-blue-600 to-purple-700 text-white shadow-lg">
        <div className="flex items-center gap-4">
          <img src={company.logo} alt="Logo" className="h-14 w-14 rounded-full bg-white p-2" />
          <h1 className="text-3xl font-extrabold uppercase tracking-wide">Factura</h1>
        </div>
        <div className="text-right">
          <p className="text-lg font-bold">#{document.id}</p>
          <p>{document.date}</p>
        </div>
      </div>

      {/* Company & Client */}
      <div className="grid grid-cols-2 gap-6 p-8">
        <div>
          <h2 className="text-lg font-bold text-blue-400">{company.name}</h2>
          <p className="text-sm">{company.email}</p>
          <p className="text-sm">{company.phone}</p>
        </div>
        <div className="text-right">
          <h2 className="text-lg font-bold text-purple-400">Cliente</h2>
          <p>{client.name}</p>
          <p>{client.email}</p>
        </div>
      </div>

      {/* Items */}
      <table className="w-full mb-8 border-y border-gray-700">
        <thead>
          <tr className="bg-gradient-to-r from-blue-700 to-purple-700 text-white">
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

      {/* Total */}
      <div className="text-right px-8 pb-8">
        <h2 className="text-2xl font-extrabold text-green-400">
          Total: €{document.total.toFixed(2)}
        </h2>
      </div>
    </div>
  );
}
