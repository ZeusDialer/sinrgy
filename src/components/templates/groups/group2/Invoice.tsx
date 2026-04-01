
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
    <div className="p-8 bg-white text-gray-800 shadow-2xl rounded-2xl w-[800px] border-4" style={{ borderColor: company.colorPrimary }}>
      {/* Header */}
      <div className="bg-gray-100 rounded-xl p-4 flex justify-between items-center mb-6">
        <div className="flex items-center gap-4">
          <img src={company.logo} alt="Logo" className="h-12" />
          <h1 className="text-2xl font-bold" style={{ color: company.colorPrimary }}>
            FACTURA #{document.id}
          </h1>
        </div>
        <p className="text-sm">Fecha: {document.date}</p>
      </div>

      {/* Company & Client */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        <div>
          <h2 className="font-bold">{company.name}</h2>
          <p>{company.email}</p>
          <p>{company.phone}</p>
        </div>
        <div className="bg-gray-50 rounded-lg p-3">
          <h2 className="font-bold text-gray-700">Cliente</h2>
          <p>{client.name}</p>
          <p>{client.email}</p>
        </div>
      </div>

      {/* Items */}
      <table className="w-full text-left mb-6 rounded-lg overflow-hidden">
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

      {/* Total */}
      <div className="text-right mt-4">
        <h2 className="text-2xl font-extrabold" style={{ color: company.colorPrimary }}>
          Total: €{document.total.toFixed(2)}
        </h2>
      </div>
    </div>
  );
}
