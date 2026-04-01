
"use client";

import PersonalizadoDashboard from "@/app/dashboard/personalizado/page";
import { useAuth } from "@/context/auth-context";
import CandidateTrialDashboard from "@/components/CandidateTrialDashboard";


export default function ComercialPage() {
    const { user, currentRole } = useAuth();

    if (currentRole === 'Vendedor en Pruebas') {
        if (!user) return <div className="flex-1 p-4 text-center">Cargando datos del candidato...</div>;
        // Asume que el username del usuario en pruebas coincide con el ID de candidato en el sistema de reclutamiento
        const candidateId = user.username; 
        return <CandidateTrialDashboard candidateId={candidateId} />;
    }

    // Para los roles de Comercial, mostrar el dashboard personalizable
    return <PersonalizadoDashboard />;
}
