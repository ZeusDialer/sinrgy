
"use client";

// Esta página ya no es necesaria, ya que la edición se maneja
// a través del DocumentEditorDialog en la página principal del gestor.
// Sin embargo, para evitar errores 404 si un enlace antiguo persiste,
// redirigimos al usuario a la página principal de gestión.

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function EditTemplateRedirect() {
    const router = useRouter();

    useEffect(() => {
        router.replace('/ajustes/gestion-documentos');
    }, [router]);

    return (
        <div className="p-8 text-center">
            Redirigiendo al gestor de plantillas...
        </div>
    );
}
