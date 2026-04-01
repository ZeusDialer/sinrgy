
"use client";

import { useAuth } from "@/context/auth-context";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { ShieldAlert } from "lucide-react";


export default function AjustesLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const { hasPermission } = useAuth();
  
  const canAccess = hasPermission('ajustes') || hasPermission('ajustes-document-designer') || hasPermission('ajustes-gestion-documentos');
  
  if (!canAccess) {
      return (
        <div className="flex-1 space-y-6 p-4 md:p-8">
            <Alert variant="destructive">
            <ShieldAlert className="h-4 w-4" />
            <AlertTitle>Acceso Denegado</AlertTitle>
            <AlertDescription>
                No tienes los permisos necesarios para acceder a esta sección de Ajustes. Por favor, contacta con un administrador.
            </AlertDescription>
            </Alert>
        </div>
      )
  }

  return <>{children}</>
}
