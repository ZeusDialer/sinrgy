
"use client";

import React from "react";
import { useRouter } from 'next/navigation';

interface TemplateCardProps {
  TemplateComponent: React.ComponentType<any>;
  templateProps?: any;
  templateId: string;
}

const TemplateCard: React.FC<TemplateCardProps> = ({ TemplateComponent, templateProps, templateId }) => {
  const router = useRouter();

  if (!TemplateComponent) return null;

  // Props seguras con valores por defecto para evitar errores
  const safeProps = {
    ...templateProps,
    company: templateProps?.company || { name: 'Mi Empresa', logo: 'https://placehold.co/100x100.png', colorPrimary: '#000000', email: "info@tuempresa.com", phone:"123456789" },
    document: templateProps?.document || { id: '000', date: new Date().toLocaleDateString(), items: [], total: 0 },
    client: templateProps?.client || { name: 'Cliente' },
    content: templateProps?.content || "Contenido de ejemplo para la previsualización del documento.",
    name: templateProps?.name || "Template",
    logoSrc: templateProps?.logoSrc || "/placeholder-logo.png",
  };
  
  const handleCardClick = () => {
    // Navegar a la página de edición con el ID de la plantilla
    router.push(`/ajustes/document-designer/${templateId}`);
  };

  return (
    <div 
        className="border rounded-lg shadow-sm hover:shadow-lg cursor-pointer flex flex-col items-center justify-center transition-all group bg-white"
        onClick={handleCardClick}
    >
       <div className="w-full h-56 bg-gray-50 rounded-t-lg overflow-hidden flex items-center justify-center">
            <div className="w-full scale-[0.3] -translate-y-16">
                <TemplateComponent {...safeProps} />
            </div>
      </div>
      <div className="p-3 bg-background rounded-b-lg w-full">
         <p className="font-semibold text-sm truncate capitalize">{templateProps.name}</p>
      </div>
    </div>
  );
};

export default TemplateCard;
