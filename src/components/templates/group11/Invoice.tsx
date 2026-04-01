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

export default function InvoiceGroup11({ company, client, document }: InvoiceProps) {
  return (
    <div className="w-[800px] bg-green-50 rounded-xl border border-green-200 font-sans text-gray-900 shadow-sm">
      {/* Header */}
      <div className="flex justify-between items-center p-6 border-b border-green-200 bg-green-100">
        <div className="flex items-center gap-4">
          <img src={company.logo} alt="Logo" className="h-14 rounded-full bg-white p-2" />
          <h1 className="text-2xl font-bold tracking-tight" style={{ color: company.colorPrimary }}>Factura</h1>
        </div>
        <div className="text-right text-sm text-green-800">
          <p>#{document.id}</p>
          <p>{document.date}</p>
        </div>
      </div>

      {/* Company & Client */}
      <div className="grid grid-cols-2 gap-6 p-6 border-b border-green-200">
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
          <tr className="bg-green-200 text-green-900">
            <th className="py-2 px-4 text-left">Descripción</th>
            <th className="py-2 px-4 text-right">Cantidad</th>
            <th className="py-2 px-4 text-right">Precio</th>
          </tr>
        </thead>
        <tbody>
          {document.items.map((item, i) => (
            <tr key={i} className="border-b border-green-200">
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
