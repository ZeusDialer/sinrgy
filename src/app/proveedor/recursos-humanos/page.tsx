
"use client";

import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PlusCircle } from "lucide-react";
import { UserCreationDialog } from "@/components/user-creation-dialog";

export default function ProveedorRecursosHumanosPage() {
    const [isUserDialogOpen, setIsUserDialogOpen] = useState(false);

  return (
    <>
    <div className="flex flex-1 flex-col p-4 md:p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
            <h1 className="text-3xl font-bold">Recursos Humanos del Proveedor</h1>
            <p className="text-muted-foreground">
                Gestione los usuarios de su equipo que accederán a la plataforma.
            </p>
        </div>
        <Button onClick={() => setIsUserDialogOpen(true)}>
            <PlusCircle className="mr-2 h-4 w-4"/>
            Crear Usuario
        </Button>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Gestión de Usuarios</CardTitle>
          <CardDescription>Aquí podrá visualizar y gestionar los usuarios de su organización.</CardDescription>
        </CardHeader>
        <CardContent>
            <div className="text-center py-10 border-2 border-dashed rounded-lg">
                <h3 className="text-lg font-medium">Panel en construcción</h3>
                <p className="text-sm text-muted-foreground">
                    Próximamente podrá gestionar sus usuarios desde aquí.
                </p>
            </div>
        </CardContent>
      </Card>
    </div>
    <UserCreationDialog open={isUserDialogOpen} onOpenChange={setIsUserDialogOpen} />
    </>
  );
}
