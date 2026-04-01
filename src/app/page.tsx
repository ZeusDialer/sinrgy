
"use client";

import { useAuth } from "@/context/auth-context";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import PersonalizadoDashboard from "@/app/dashboard/personalizado/page";
import ProveedorDashboardPage from "@/app/proveedor/dashboard/page";
import SuperAdminDashboardPage from "@/app/super-admin/dashboard/page";
import ComercialPage from "@/app/comercial/page";
import LandingPage from "@/app/landing/page";

export default function HomePage() {
  const { isAuthenticated, currentRole, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !isAuthenticated) {
      router.push('/login');
    }
  }, [isAuthenticated, loading, router]);

  if (loading) {
    return <div>Cargando...</div>; 
  }
  
  if (!isAuthenticated) {
    return null; // O un spinner, mientras redirige
  }

  // Redirección basada en el rol, si es necesario, o mostrar dashboard por defecto
  switch(currentRole) {
    case 'Super Admin':
      return <SuperAdminDashboardPage />;
    case 'Proveedor CRM':
      return <ProveedorDashboardPage />;
    case 'Comercial Interno':
    case 'Comercial Externo':
      return <ComercialPage />;
    default:
      return <PersonalizadoDashboard />;
  }
}
