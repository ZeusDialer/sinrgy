
"use client";

import { UserCreationDialog } from "@/components/user-creation-dialog";

export default function CrearUsuarioPage() {
    // We can reuse the dialog component's logic by keeping it always open on this page.
    // A more robust solution would be to extract the form into its own component.
    return (
        <div className="p-4 md:p-8">
            <h1 className="text-3xl font-bold">Creación de Nuevo Usuario</h1>
            <p className="text-muted-foreground mb-6">
                Rellena el formulario para dar de alta a un nuevo miembro en la plataforma.
            </p>
             <UserCreationDialog open={true} onOpenChange={() => {}} isPageVersion={true} />
        </div>
    );
}
