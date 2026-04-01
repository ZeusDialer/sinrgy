
"use client";

interface InvoiceTemplateProps {
  document: {
    factura: string;
    fecha: string;
    items: any[];
  };
  company: any;
  accentColor: string;
  backgroundColor: string;
  cliente: any; // Mantener la flexibilidad para los datos de maqueta
  subtotal: string;
  iva: string;
  total: number;
  cuentaBancaria: string;
}

// Plantilla de factura dinámica que acepta colores como props
export default function InvoiceTemplate({ document, company, accentColor, backgroundColor, cliente, subtotal, iva, total, cuentaBancaria }: InvoiceTemplateProps) {
  const {
      factura,
      fecha,
      items
  } = document || {}; // Add fallback to prevent crash

  if (!document) {
    // Render a placeholder or null if data is not available
    return <div className="p-8 bg-white shadow-lg rounded-2xl w-full font-serif text-center">Cargando datos de la factura...</div>;
  }
  
  return (
    <div 
      className="relative max-w-3xl mx-auto shadow-lg rounded-2xl p-8 text-gray-800 overflow-hidden w-full font-serif"
      style={{ backgroundColor: backgroundColor }}
    >
      {/* Decoraciones corporativas */}
      <div 
        className="absolute top-0 right-0 w-40 h-40 opacity-80"
        style={{ backgroundColor: accentColor, borderRadius: '0 0 0 100%' }}
      ></div>
      <div 
        className="absolute bottom-0 left-0 w-28 h-28 opacity-80"
        style={{ backgroundColor: accentColor, borderRadius: '0 100% 0 0' }}
      ></div>

      {/* Contenido */}
      <div className="relative z-10">
        {/* Encabezado */}
        <header className="flex justify-between items-start mb-8">
          <div>
            <h1 className="text-xl font-bold" style={{ color: accentColor }}>Factura</h1>
            <p className="text-sm">{factura}</p>
            <p className="text-sm">{fecha}</p>
          </div>
          <div className="text-right font-semibold" style={{ color: accentColor }}>
            <p>{company.nombre}</p>
            <p className="text-gray-700 text-sm">{company.cif}</p>
            <p className="text-gray-700 text-sm">{company.direccion}</p>
            <p className="text-gray-700 text-sm">{company.ciudad}</p>
          </div>
        </header>

        {/* Cliente */}
        <section className="mb-6">
          <h2 className="font-bold text-lg mb-2" style={{ color: accentColor }}>Cliente</h2>
          <p className="text-sm font-semibold">{cliente.nombre}</p>
          <p className="text-sm">{cliente.direccion}</p>
          <p className="text-sm">{cliente.ciudad}</p>
          <p className="text-sm">D.N.I: {cliente.dni}</p>
        </section>

        {/* Tabla */}
        <table className="w-full border-collapse mb-6 text-sm">
          <thead>
            <tr className="bg-gray-100 text-gray-700">
              <th className="border p-2 text-left">Descripción</th>
              <th className="border p-2 text-right">Precio Unitario (€)</th>
              <th className="border p-2 text-center">Cantidad</th>
              <th className="border p-2 text-right">Total (€)</th>
            </tr>
          </thead>
          <tbody>
            {(items || []).map((item: any, i: number) => (
              <tr key={i}>
                <td className="border p-2">{item.descripcion}</td>
                <td className="border p-2 text-right">{item.precio?.toFixed(2) || '0.00'}</td>
                <td className="border p-2 text-center">{item.cantidad || '0'}</td>
                <td className="border p-2 text-right font-semibold">{((item.cantidad || 0) * (item.precio || 0)).toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Totales */}
        <div className="flex justify-end mb-6">
          <div className="text-right space-y-1 text-sm w-64">
            <div className="flex justify-between">
                <span>Subtotal:</span>
                <span className="font-semibold">{subtotal} €</span>
            </div>
             <div className="flex justify-between">
                <span>IVA (21%):</span>
                <span className="font-semibold">{iva} €</span>
            </div>
            <div className="flex justify-between text-lg font-bold border-t pt-2 mt-2" style={{ borderColor: accentColor }}>
                <span style={{ color: accentColor }}>TOTAL:</span>
                <span style={{ color: accentColor }}>{total.toFixed(2)} €</span>
            </div>
          </div>
        </div>

        {/* Nota legal */}
        <footer className="text-xs text-gray-600 border-t pt-4">
          <p>
            Esta factura será válida siempre y cuando cuente con su justificante de ingreso
            bancario correspondiente en el nº de cuenta:
          </p>
          <p className="font-mono" style={{ color: accentColor }}>{cuentaBancaria}</p>
        </footer>
      </div>
    </div>
  );
}
