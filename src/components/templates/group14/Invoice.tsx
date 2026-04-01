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

export default function InvoiceGroup14({ company, client, document }: InvoiceProps) {
  return (
    <div className="w-[800px] bg-white rounded-xl border border-gray-300 font-sans text-gray-900 shadow-lg">
      {/* Header */}
      <div className="flex justify-between items-center p-6 border-b border-gray-300" style={{ background: `linear-gradient(90deg, ${company.colorPrimary}, #ff9a9e)` }}>
        <div className="flex items-center gap-4">
          <img src={company.logo} alt="Logo" className="h-14 rounded-full bg-white p-2" />
          <h1 className="text-2xl font-bold tracking-tight text-white">Factura</h1>
        </div>
        <div className="text-right text-sm text-white">
          <p>#{document.id}</p>
          <p>{document.date}</p>
        </div>
      </div>

      {/* Company & Client */}
      <div className="grid grid-cols-2 gap-6 p-6 border-b border-gray-200">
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
          <tr className="bg-gray-100 text-gray-800">
            <th className="py-2 px-4 text-left">Descripción</th>
            <th className="py-2 px-4 text-right">Cantidad</th>
            <th className="py-2 px-4 text-right">Precio</th>
          </tr>
        </thead>
        <tbody>
          {document.items.map((item, i) => (
            <tr key={i} className="border-b border-gray-200">
              <td className="py-2 px-4">{item.description}</td>
              <td className="py-2 px-4 text-right">{item.qty}</td>
              <td className="py-2 px-4 text-right">€{item.price.toFixed(2)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Total */}
      <div className="text-right px-6 pb-6">
        <h2 className="text-xl font-bold" style={{ color: company.colorPrimary }}>Total: €{document.total.toFixed(2)}</h2>
      </div>
    </div>
  );
}
