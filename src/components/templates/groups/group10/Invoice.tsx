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

export default function InvoiceGroup10({ company, client, document }: InvoiceProps) {
  return (
    <div className="w-[800px] bg-beige-50 rounded-xl border border-brown-400 font-serif text-brown-900 shadow-md">
      {/* Header */}
      <div className="flex justify-between items-center p-6 border-b border-brown-400">
        <div className="flex items-center gap-4">
          <img src={company.logo} alt="Logo" className="h-16 rounded-full bg-white p-2" />
          <h1 className="text-3xl font-bold tracking-wide" style={{ color: company.colorPrimary }}>Factura</h1>
        </div>
        <div className="text-right text-sm text-brown-700">
          <p>#{document.id}</p>
          <p>{document.date}</p>
        </div>
      </div>

      {/* Company & Client */}
      <div className="grid grid-cols-2 gap-6 p-6 border-b border-brown-300">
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
      <table className="w-full border-collapse mb-6">
        <thead>
          <tr className="bg-brown-200 text-brown-900">
            <th className="py-2 px-4 text-left">Descripción</th>
            <th className="py-2 px-4 text-right">Cantidad</th>
            <th className="py-2 px-4 text-right">Precio</th>
          </tr>
        </thead>
        <tbody>
          {document.items.map((item, i) => (
            <tr key={i} className="border-b border-brown-300">
              <td className="py-2 px-4">{item.description}</td>
              <td className="py-2 px-4 text-right">{item.qty}</td>
              <td className="py-2 px-4 text-right">€{item.price.toFixed(2)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Total */}
      <div className="text-right px-6 pb-6">
        <h2 className="text-2xl font-bold" style={{ color: company.colorPrimary }}>Total: €{document.total.toFixed(2)}</h2>
      </div>
    </div>
  );
}
