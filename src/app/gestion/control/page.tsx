
"use client";

import * as React from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { UploadCloud, Rss, Code, Map } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Tour, TourStep } from "@/components/ui/tour";

const apiExamplePayload = JSON.stringify({
  "vendor_lead_code": "ID_DEL_CLIENTE_EN_CRM",
  "status": "KO",
  "data": {
    "motivo_baja": "El cliente desiste por precio.",
    "fecha_baja": "2024-09-15"
  }
}, null, 2);

const tourSteps: TourStep[] = [
    {
        selector: '#control-title',
        title: 'Control de Ventas',
        content: 'Esta sección te permite actualizar el estado de los contratos (ej. notificar una baja o "clawback") de dos maneras: manualmente con un fichero o a través de una API.',
    },
    {
        selector: '#update-tabs',
        title: 'Métodos de Actualización',
        content: 'Puedes elegir entre la "Carga Manual", ideal para empezar o para actualizaciones puntuales, o la "Conexión API" para una integración automatizada.',
    },
    {
        selector: '#manual-upload',
        title: 'Carga Manual con Excel',
        content: 'Arrastra o selecciona un fichero Excel (.xlsx) o CSV con el listado de contratos y sus nuevos estados. El sistema procesará el archivo y actualizará los registros correspondientes.',
        placement: 'top',
    },
    {
        selector: '#api-docs',
        title: 'Conexión API',
        content: 'Si tu proveedor puede notificar los cambios de estado automáticamente, aquí tienes la documentación técnica. Proporciónale este ejemplo de payload a su equipo técnico para que puedan conectar su sistema con el tuyo.',
        placement: 'top',
    },
];

export default function ControlVentasPage() {
    const [isTourOpen, setIsTourOpen] = React.useState(false);

  return (
    <>
    <div className="flex flex-1 flex-col p-4 md:p-8">
      <div className="flex items-center justify-between mb-6">
        <div id="control-title">
            <h1 className="text-3xl font-bold">Control de Ventas y Estados</h1>
            <p className="text-muted-foreground">
                Actualiza el estado de las ventas de forma manual o configúralo para una conexión por API.
            </p>
        </div>
        <Button variant="outline" onClick={() => setIsTourOpen(true)}>
            <Map className="mr-2 h-4 w-4" />
            Hacer un Tour
        </Button>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Actualización de Estados de Contratos</CardTitle>
          <CardDescription>
              Selecciona el método para sincronizar los datos desde el CRM de tu proveedor.
          </CardDescription>
        </CardHeader>
        <CardContent>
            <Tabs defaultValue="manual" className="w-full" id="update-tabs">
                <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="manual"><UploadCloud className="mr-2 h-4 w-4"/>Carga Manual (Excel)</TabsTrigger>
                    <TabsTrigger value="api"><Rss className="mr-2 h-4 w-4"/>Conexión API (Consultar)</TabsTrigger>
                </TabsList>
                <TabsContent value="manual" className="pt-6" id="manual-upload">
                    <div className="flex flex-col items-center justify-center p-10 border-2 border-dashed rounded-lg text-center">
                        <UploadCloud className="h-12 w-12 text-muted-foreground mb-4" />
                        <h3 className="text-lg font-semibold mb-2">Arrastra y suelta tu fichero aquí</h3>
                        <p className="text-sm text-muted-foreground mb-4">o si lo prefieres...</p>
                        <Button>
                            Seleccionar Fichero (.xlsx, .csv)
                        </Button>
                        <p className="text-xs text-muted-foreground mt-4">
                            Sube el fichero maestro de tu proveedor para actualizar los estados de las ventas.
                        </p>
                    </div>
                </TabsContent>
                <TabsContent value="api" className="pt-6" id="api-docs">
                     <div className="space-y-4">
                        <p className="text-sm text-muted-foreground">
                           Esta sección permitirá conectar directamente con la API de tu proveedor para recibir actualizaciones de estado en tiempo real. 
                           Nuestro middleware expone un endpoint seguro para recibir estas notificaciones.
                        </p>
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2 text-base"><Code className="h-5 w-5"/>Ejemplo de Payload para el Endpoint</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <Textarea readOnly rows={12} value={apiExamplePayload} className="font-mono text-xs bg-muted" />
                            </CardContent>
                        </Card>
                         <div className="flex justify-end">
                            <Button disabled>Configurar Conexión API</Button>
                        </div>
                    </div>
                </TabsContent>
            </Tabs>
        </CardContent>
      </Card>
    </div>
    <Tour steps={tourSteps} isOpen={isTourOpen} onOpenChange={setIsTourOpen} />
    </>
  );
}
