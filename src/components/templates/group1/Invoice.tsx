
"use client";
import React from "react";

interface Item {
  description: string;
  qty: number;
  price: number;
}
export interface InvoiceProps {
  company?: { name: string; logo: string; colorPrimary: string; email: string; phone: string };
  client?: { name: string; email: string };
  document?: { id: string; date: string; items: Item[]; total: number };
}

export function Invoice({ 
    company = { name: "Tu Empresa", logo: "https://placehold.co/100x100.png", colorPrimary: "#000000", email: "info@tuempresa.com", phone: "123-456-789" }, 
    client = { name: "Cliente Ejemplo", email: "cliente@ejemplo.com" }, 
    document = { id: "FACT-001", date: new Date().toLocaleDateString(), items: [], total: 0 } 
}: InvoiceProps) {
  return (
    <div className="p-8 bg-white text-gray-800 shadow-lg rounded-2xl w-[800px]">
      {/* Header */}
      <div className="flex justify-between items-center border-b pb-4 mb-6">
        <img src={company.logo} alt="Logo" className="h-12" />
        <h1 className="text-2xl font-bold text-gray-700">FACTURA #{document.id}</h1>
      </div>

      {/* Company & Client */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        <div>
          <h2 className="font-semibold">{company.name}</h2>
          <p>{company.email}</p>
          <p>{company.phone}</p>
        </div>
        <div className="text-right">
          <h2 className="font-semibold">Cliente</h2>
          <p>{client.name}</p>
          <p>{client.email}</p>
        </div>
      </div>

      {/* Items */}
      <table className="w-full text-left mb-6">
        <thead>
          <tr className="border-b">
            <th className="py-2">Descripción</th>
            <th className="py-2 text-right">Cantidad</th>
            <th className="py-2 text-right">Precio</th>
          </tr>
        </thead>
        <tbody>
          {document.items.map((item, i) => (
            <tr key={i} className="border-b">
              <td className="py-2">{item.description}</td>
              <td className="py-2 text-right">{item.qty}</td>
              <td className="py-2 text-right">€{item.price.toFixed(2)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Total */}
      <div className="text-right">
        <h2 className="text-xl font-bold">
          Total: <span style={{ color: company.colorPrimary }}>€{document.total.toFixed(2)}</span>
        </h2>
      </div>
    </div>
  );
}
