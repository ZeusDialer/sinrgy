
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
    <div className="p-10 rounded-2xl shadow-xl w-[800px] text-gray-900 font-sans bg-gradient-to-br from-indigo-50 via-white to-purple-50 border border-gray-200">
      {/* Header */}
      <div className="flex justify-between items-center border-b pb-6 mb-6">
        <div className="flex items-center gap-3">
          <img src={company.logo} alt="Logo" className="h-14" />
          <h1 className="text-3xl font-extrabold" style={{ color: company.colorPrimary }}>
            Factura #{document.id}
          </h1>
        </div>
        <span className="px-4 py-1 rounded-full text-white text-sm" style={{ backgroundColor: company.colorPrimary }}>
          {document.date}
        </span>
      </div>

      {/* Client / Company */}
      <div className="grid grid-cols-2 gap-6 mb-6">
        <div>
          <h2 className="font-bold text-lg">{company.name}</h2>
          <p className="text-sm">{company.email}</p>
          <p className="text-sm">{company.phone}</p>
        </div>
        <div className="text-right">
          <h2 className="font-bold text-lg">Cliente</h2>
          <p>{client.name}</p>
          <p>{client.email}</p>
        </div>
      </div>

      {/* Items */}
      <table className="w-full mb-8">
        <thead>
          <tr style={{ background: `linear-gradient(to right, ${company.colorPrimary}, ${company.colorSecondary})` }} className="text-white">
            <th className="py-2 px-3 text-left">Descripción</th>
            <th className="py-2 px-3 text-right">Cantidad</th>
            <th className="py-2 px-3 text-right">Precio</th>
          </tr>
        </thead>
        <tbody>
          {document.items.map((item, i) => (
            <tr key={i} className="border-b border-gray-200">
              <td className="py-2 px-3">{item.description}</td>
              <td className="py-2 px-3 text-right">{item.qty}</td>
              <td className="py-2 px-3 text-right">€{item.price.toFixed(2)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Total */}
      <div className="text-right">
        <h2
          className="text-2xl font-extrabold"
          style={{ color: company.colorPrimary }}
        >
          Total: €{document.total.toFixed(2)}
        </h2>
      </div>
    </div>
  );
}
