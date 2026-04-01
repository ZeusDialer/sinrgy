
"use client";

import PageBuilder from "@/components/builder/PageBuilder";
import { useParams } from "next/navigation";

export default function PageEditor() {
  const params = useParams();
  const pageId = params.pageId as string;

  // En una aplicación real, aquí se cargarían los datos de la página desde la BBDD
  const pageData = {
    id: pageId,
    sections: [], // The PageBuilder component will handle fetching/generating sections
  };

  const handleSave = (pageContent: any) => {
    console.log("Guardando datos de la página:", pageId, pageContent);
    // Aquí se llamaría a un servicio para guardar en la base de datos
  };

  return (
      <div>
         <PageBuilder page={pageData} onSave={handleSave} />
      </div>
  );
}
