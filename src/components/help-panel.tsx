
"use client";

import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { ScrollArea } from "./ui/scroll-area";

interface HelpPanelProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  role: string;
}

const helpContent: { [key: string]: { title: string; master: string; comercial: string; }[] } = {
    general: [
        { 
            title: "Dashboard",
            master: "El Dashboard te ofrece una vista general del rendimiento de ventas y actividad del equipo. Puedes ver gráficos de ventas totales, comisiones generadas y la actividad de los agentes. Usa los filtros de fecha para analizar períodos específicos.",
            comercial: "Tu Dashboard personal muestra tu rendimiento de ventas, las comisiones que has generado y tus estadísticas de actividad. Es el mejor lugar para ver un resumen de tu progreso."
        },
        { 
            title: "Perfil y Ajustes",
            master: "En la sección de Perfil y Ajustes, puedes modificar tus datos personales, cambiar tu contraseña y configurar las notificaciones de la aplicación.",
            comercial: "Aquí puedes actualizar tu información de contacto, cambiar tu contraseña y gestionar tus preferencias de notificaciones."
        },
        { 
            title: "Mensajería",
            master: "Usa la mensajería interna para comunicarte de forma segura con cualquier usuario o equipo del sistema. Puedes enviar y recibir mensajes, creando un canal de comunicación directo y centralizado.",
            comercial: "Comunícate directamente con tu manager, otros comerciales o el equipo de soporte a través de la mensajería interna. Recibirás notificaciones de mensajes no leídos."
        },
    ],
    herramientas: [
         { 
            title: "Simulador",
            master: "El simulador es una herramienta potente para crear comparativas de facturas (Luz, Gas, Telefonía). Introduce los datos de la factura actual de un cliente y los de tu propuesta para calcular y mostrar el ahorro potencial. Puedes descargar la simulación en PDF o enviarla por email.",
            comercial: "Utiliza el simulador para mostrar a tus clientes potenciales cuánto pueden ahorrar. Introduce los datos de su factura actual y los de tu oferta para generar una comparativa clara. Es una herramienta de venta muy visual y efectiva."
        }
    ],
    rrhh: [
        { 
            title: "Panel de Control de RRHH",
            master: "Gestiona las ausencias, vacaciones y bajas de todo el personal. Revisa las solicitudes pendientes, apruébalas o recházalas. También puedes ver un resumen de las horas trabajadas y las ausencias justificadas y no justificadas de tu equipo.",
            comercial: "Desde este panel, puedes solicitar tus días de vacaciones o notificar ausencias. También podrás ver el estado de tus solicitudes (pendientes, aprobadas o rechazadas)."
        },
        { 
            title: "Pago de Nóminas",
            master: "Calcula la rentabilidad por agente. Esta sección desglosa las comisiones brutas, los clawbacks, el salario fijo y calcula la rentabilidad neta después de impuestos, considerando el país del agente. Es clave para el análisis financiero del equipo.",
            comercial: "Consulta el desglose de tus comisiones y tu nómina. Aquí podrás ver en detalle tus comisiones, los posibles clawbacks y el cálculo final de lo que vas a cobrar en el período seleccionado."
        }
    ],
    gestion: [
        { 
            title: "Gestión de Clientes",
            master: "Centraliza toda la información de tus clientes. Busca por nombre, DNI o teléfono, y accede a su ficha para ver sus datos de contacto y los productos o servicios que han contratado.",
            comercial: "Consulta la información de tus clientes y los productos que les has vendido. Es útil para hacer seguimiento y ofrecer nuevos productos."
        },
        {
            title: "Gestión de Ventas",
            master: "Visualiza, filtra y gestiona todas las ventas registradas. Puedes realizar cargas masivas de ventas a través de un fichero Excel y mapear las columnas de tu archivo con los campos de la aplicación para una importación flexible.",
            comercial: "Aquí puedes ver el registro de todas las ventas que has realizado. Consulta el estado de cada una y los detalles asociados."
        },
        {
            title: "Pago de Servicios",
            master: "Lleva un control de todos los gastos y pagos a proveedores de servicios (luz, agua, alquiler, etc.). Puedes adjuntar las facturas recibidas y digitalizarlas con IA para extraer automáticamente los datos y agilizar la contabilidad.",
            comercial: "Esta sección no es relevante para tu rol."
        },
        {
            title: "Facturación",
            master: "Gestiona y emite facturas a tus proveedores o colaboradores externos. Puedes crear nuevos proveedores sobre la marcha, seleccionar los detalles de la factura y llevar un historial de todas las facturas emitidas.",
            comercial: "Esta sección no es relevante para tu rol."
        }
    ]
};


export function HelpPanel({ open, onOpenChange, role }: HelpPanelProps) {
  
  const getRoleContent = (item: { title: string; master: string; comercial: string; }) => {
    return role === 'Master' ? item.master : item.comercial;
  }
  
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="sm:max-w-md w-full">
        <SheetHeader>
          <SheetTitle>Panel de Ayuda ({role})</SheetTitle>
          <SheetDescription>
            Aquí encontrarás información sobre cómo usar las diferentes secciones de la aplicación.
          </SheetDescription>
        </SheetHeader>
        <ScrollArea className="h-[calc(100%-4rem)] pr-4 mt-4">
            <Accordion type="single" collapsible className="w-full">
                <h3 className="font-semibold text-lg mt-4 mb-2">General</h3>
                {helpContent.general.map((item, index) => (
                     <AccordionItem value={`general-${index}`} key={`general-${index}`}>
                        <AccordionTrigger>{item.title}</AccordionTrigger>
                        <AccordionContent>
                           {getRoleContent(item)}
                        </AccordionContent>
                    </AccordionItem>
                ))}
                <h3 className="font-semibold text-lg mt-4 mb-2">Herramientas</h3>
                {helpContent.herramientas.map((item, index) => (
                     <AccordionItem value={`herramientas-${index}`} key={`herramientas-${index}`}>
                        <AccordionTrigger>{item.title}</AccordionTrigger>
                        <AccordionContent>
                           {getRoleContent(item)}
                        </AccordionContent>
                    </AccordionItem>
                ))}
                <h3 className="font-semibold text-lg mt-4 mb-2">Recursos Humanos</h3>
                {helpContent.rrhh.map((item, index) => (
                     <AccordionItem value={`rrhh-${index}`} key={`rrhh-${index}`}>
                        <AccordionTrigger>{item.title}</AccordionTrigger>
                        <AccordionContent>
                           {getRoleContent(item)}
                        </AccordionContent>
                    </AccordionItem>
                ))}

                {role === 'Master' && (
                  <>
                    <h3 className="font-semibold text-lg mt-4 mb-2">Gestión (Solo Master)</h3>
                    {helpContent.gestion.map((item, index) => (
                        <AccordionItem value={`gestion-${index}`} key={`gestion-${index}`}>
                            <AccordionTrigger>{item.title}</AccordionTrigger>
                            <AccordionContent>
                            {getRoleContent(item)}
                            </AccordionContent>
                        </AccordionItem>
                    ))}
                  </>
                )}
            </Accordion>
        </ScrollArea>
      </SheetContent>
    </Sheet>
  );
}
