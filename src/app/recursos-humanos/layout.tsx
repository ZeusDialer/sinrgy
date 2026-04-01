
"use client";

import { useAuth } from "@/context/auth-context";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { ShieldAlert } from "lucide-react";


export default function RRHHLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const { menuPermissions } = useAuth();
  
  const hasAccess = menuPermissions.includes('rrhh') || menuPermissions.some(p => p.startsWith('rrhh-'));
  
  if (!hasAccess) {
      return (
        <div className="flex-1 space-y-6 p-4 md:p-8">
            <Alert variant="destructive">
            <ShieldAlert className="h-4 w-4" />
            <AlertTitle>Acceso Denegado</AlertTitle>
            <AlertDescription>
                No tienes los permisos necesarios para acceder a esta sección de Recursos Humanos. Por favor, contacta con un administrador.
            </AlertDescription>
            </Alert>
        </div>
      )
  }

  return <div className="flex flex-col h-full">{children}</div>
}
