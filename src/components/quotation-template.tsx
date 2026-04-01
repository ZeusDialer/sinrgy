
"use client";

// Plantilla para presupuestos y cotizaciones
export default function QuotationTemplate({ numero, fecha, empresa, cliente, items, total, validez, condiciones, accentColor }: { numero: string, fecha: string, empresa: any, cliente: any, items: any[], total: number, validez: string, condiciones: string, accentColor: string }) {

  return (
    <div className="relative max-w-3xl mx-auto bg-white shadow-md rounded-2xl p-8 text-gray-800 overflow-hidden w-full">
      {/* Decoraciones corporativas */}
      <div className="absolute top-0 right-0 w-40 h-40 rounded-bl-[100%]" style={{ backgroundColor: accentColor }}></div>
      <div className="absolute bottom-0 left-0 w-28 h-28 rounded-tr-[100%]" style={{ backgroundColor: accentColor }}></div>

      <div className="relative z-10">
        <header className="flex justify-between items-start mb-8">
          <div>
            <h1 className="text-xl font-bold" style={{ color: accentColor }}>Presupuesto</h1>
            <p className="text-sm">Nº {numero}</p>
            <p className="text-sm">{fecha}</p>
          </div>
          <div className="text-right text-sm">
            <p className="font-semibold">{empresa.nombre}</p>
            <p className="text-gray-700 text-sm">{empresa.cif}</p>
            <p className="text-gray-700 text-sm">{empresa.direccion}</p>
          </div>
        </header>

        <section className="mb-6">
          <h2 className="font-bold text-lg mb-2" style={{ color: accentColor }}>Cliente</h2>
          <p className="text-sm font-semibold">{cliente.nombre}</p>
          <p className="text-sm">{cliente.direccion}</p>
          <p className="text-sm">{cliente.ciudad}</p>
        </section>

        <table className="w-full border border-gray-200 border-collapse mb-6 text-sm">
          <thead>
            <tr className="bg-gray-100 text-gray-700">
              <th className="border border-gray-200 p-2 text-left">Descripción</th>
              <th className="border border-gray-200 p-2 text-center">Cantidad</th>
              <th className="border border-gray-200 p-2 text-right">Precio</th>
              <th className="border border-gray-200 p-2 text-right">Total</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item: any, i: number) => (
              <tr key={i}>
                <td className="border border-gray-200 p-2">{item.descripcion}</td>
                <td className="border border-gray-200 p-2 text-center">{item.cantidad}</td>
                <td className="border border-gray-200 p-2 text-right">{item.precio}</td>
                <td className="border border-gray-200 p-2 text-right">{item.total}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="text-right font-semibold">
          <p>Total: {total.toFixed(2)}€</p>
        </div>

        <footer className="mt-8 text-xs text-gray-600">
          <p><strong>Validez:</strong> {validez}</p>
          <p><strong>Condiciones:</strong> {condiciones}</p>
        </footer>
      </div>
    </div>
  );
}
