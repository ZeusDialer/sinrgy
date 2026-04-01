
"use client";
import React from "react";

interface Item {
  description: string;
  qty: number;
  price: number;
}
interface InvoiceProps {
  company: { name: string; logo: string; colorPrimary: string; colorSecondary: string; email: string; phone: string };
  client: { name: string; email: string };
  document: { id: string; date: string; items: Item[]; total: number };
}

export function Invoice({ company, client, document }: InvoiceProps) {
  return (
    <div className="w-[800px] rounded-2xl shadow-2xl text-gray-900 font-sans overflow-hidden bg-gradient-to-br from-yellow-50 via-white to-pink-50 border-4 border-dashed border-pink-400">
      {/* Header */}
      <div className="flex justify-between items-center p-8 text-white" style={{ background: `linear-gradient(to right, ${company.colorPrimary}, ${company.colorSecondary})` }}>
        <div className="flex items-center gap-4">
          <img src={company.logo} alt="Logo" className="h-14 bg-white p-2 rounded-full" />
          <h1 className="text-4xl font-extrabold uppercase tracking-wide">Factura</h1>
        </div>
        <div className="text-right">
          <p className="text-lg font-bold">#{document.id}</p>
          <p>{document.date}</p>
        </div>
      </div>

      {/* Company & Client */}
      <div className="grid grid-cols-2 gap-6 p-8">
        <div>
          <h2 className="text-lg font-bold" style={{ color: company.colorPrimary }}>{company.name}</h2>
          <p className="text-sm">{company.email}</p>
          <p className="text-sm">{company.phone}</p>
        </div>
        <div className="text-right">
          <h2 className="text-lg font-bold">Cliente</h2>
          <p>{client.name}</p>
          <p>{client.email}</p>
        </div>
      </div>

      {/* Items */}
      <table className="w-full mb-8 border-t-2 border-b-2 border-pink-400">
        <thead>
          <tr className="text-white" style={{ background: `linear-gradient(to right, ${company.colorSecondary}, ${company.colorPrimary})` }}>
            <th className="py-3 px-4 text-left">Descripción</th>
            <th className="py-3 px-4 text-right">Cantidad</th>
            <th className="py-3 px-4 text-right">Precio</th>
          </tr>
        </thead>
        <tbody>
          {document.items.map((item, i) => (
            <tr key={i} className="odd:bg-yellow-50 even:bg-pink-50">
              <td className="py-3 px-4">{item.description}</td>
              <td className="py-3 px-4 text-right">{item.qty}</td>
              <td className="py-3 px-4 text-right">€{item.price.toFixed(2)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Total */}
      <div className="text-right px-8 pb-8">
        <h2 className="text-3xl font-extrabold" style={{ color: company.colorPrimary }}>
          Total: €{document.total.toFixed(2)}
        </h2>
      </div>
    </div>
  );
}
