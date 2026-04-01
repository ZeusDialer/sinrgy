
"use client";

// Plantilla para documentos corporativos genéricos.
export default function CorporateDocTemplate({ titulo, fecha, empresa, contenido, accentColor }: { titulo: string, fecha: string, empresa: any, contenido: string, accentColor: string }) {

    return (
        <div className="relative max-w-3xl mx-auto bg-white shadow-lg rounded-2xl p-12 text-gray-800 overflow-hidden w-full font-serif">
            {/* Decoraciones corporativas */}
            <div className="absolute top-0 right-0 w-40 h-40 rounded-bl-[100%] opacity-80" style={{ backgroundColor: accentColor }}></div>
            <div className="absolute bottom-0 left-0 w-28 h-28 rounded-tr-[100%] opacity-80" style={{ backgroundColor: accentColor }}></div>

            <div className="relative z-10">
                <header className="flex justify-between items-center mb-10 border-b pb-4 border-gray-200">
                    <h1 className="text-3xl font-bold" style={{ color: accentColor }}>{titulo}</h1>
                    <div className="text-right text-sm">
                        <p className="font-semibold">{empresa.nombre}</p>
                        <p className="text-gray-600">{fecha}</p>
                    </div>
                </header>

                <section className="prose prose-sm max-w-none text-justify leading-relaxed">
                    {contenido.split('\n').map((paragraph: string, index: number) => (
                        <p key={index} className="mb-4">{paragraph}</p>
                    ))}
                </section>

                <footer className="mt-12 text-xs text-gray-500 border-t pt-4 text-center">
                    <p>{empresa.nombre} · {empresa.direccion} · {empresa.email}</p>
                </footer>
            </div>
        </div>
    );
}
