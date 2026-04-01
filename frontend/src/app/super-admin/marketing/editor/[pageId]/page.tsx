"use client";

import PageBuilder from "@/components/builder/PageBuilder";
import { useParams } from "next/navigation";

export default function SuperAdminPageEditor() {
  const params = useParams();
  const pageId = params.pageId as string;

  // En una aplicación real, aquí se cargarían los datos de la página desde la BBDD
  const pageData = {
    id: pageId,
    sections: [], // El componente PageBuilder se encargará de generar las secciones
  };

  const handleSave = (pageContent: any) => {
    console.log("Guardando datos de la página para el Super Admin:", pageId, pageContent);
    // Aquí se llamaría a un servicio para guardar en la base de datos
  };

  return (
      <div className="h-screen overflow-hidden">
         <PageBuilder page={pageData} onSave={handleSave} />
      </div>
  );
}
