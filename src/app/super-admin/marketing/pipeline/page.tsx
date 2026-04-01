
"use client";

import * as React from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Bot, PlusCircle, FileText } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useRouter } from "next/navigation";
import { DragDropContext, Droppable, Draggable, DropResult } from "react-beautiful-dnd";
import { cn } from "@/lib/utils";
import { ClientCreationDialog } from "@/components/client-creation-dialog";
import { QuotationDialog } from "@/components/quotation-dialog";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { LeadCreationDialog } from "@/components/lead-creation-dialog";

type Lead = {
    id: string;
    name: string;
    company: string;
    status: 'Nuevo' | 'Contactado' | 'Negociando' | 'Convertido' | 'Descartado';
    value: number;
};

const initialLeads: Lead[] = [
    { id: 'lead-1', name: 'Laura Martín', company: 'Tech Solutions S.L.', status: 'Nuevo', value: 1500 },
    { id: 'lead-2', name: 'David Gómez', company: 'Innovate Corp', status: 'Contactado', value: 3000 },
    { id: 'lead-3', name: 'Sara Fernández', company: 'Marketing Creativo', status: 'Negociando', value: 5000 },
    { id: 'lead-4', name: 'Marcos Roca', company: 'Logística Global', status: 'Convertido', value: 8000 },
];

const STATUSES: Lead['status'][] = ['Nuevo', 'Contactado', 'Negociando', 'Convertido', 'Descartado'];

export default function MarketingPipelinePage() {
  const [leads, setLeads] = React.useState(initialLeads);
  const [isClientDialogOpen, setIsClientDialogOpen] = React.useState(false);
  const [isQuotationDialogOpen, setIsQuotationDialogOpen] = React.useState(false);
  const [isLeadCreationOpen, setIsLeadCreationOpen] = React.useState(false);
  const [selectedLead, setSelectedLead] = React.useState<Lead | null>(null);
  const { toast } = useToast();
  const router = useRouter();

  const columns = React.useMemo(() => {
    const cols: { [key in Lead['status']]: Lead[] } = {
        Nuevo: [], Contactado: [], Negociando: [], Convertido: [], Descartado: []
    };
    leads.forEach(lead => cols[lead.status].push(lead));
    return cols;
  }, [leads]);
  
  const onDragEnd = (result: DropResult) => {
    const { source, destination } = result;
    if (!destination) return;

    const sourceColKey = source.droppableId as Lead['status'];
    const destColKey = destination.droppableId as Lead['status'];
    
    const sourceCol = Array.from(columns[sourceColKey]);
    const destCol = source.droppableId === destination.droppableId ? sourceCol : Array.from(columns[destColKey]);
    
    const [movedItem] = sourceCol.splice(source.index, 1);
    movedItem.status = destColKey;
    destCol.splice(destination.index, 0, movedItem);

    const newLeads = Object.values({ ...columns, [sourceColKey]: sourceCol, [destColKey]: destCol }).flat();
    setLeads(newLeads);
  };
  
  const handleOpenQuotation = (lead: Lead) => {
    setSelectedLead(lead);
    setIsQuotationDialogOpen(true);
  }
  
  const handleOpenClientCreation = (lead: Lead) => {
    setSelectedLead(lead);
    setIsClientDialogOpen(true);
  }

  const handleCreateLead = (newLeadData: Omit<Lead, 'id' | 'status'>) => {
    const newLead: Lead = {
      ...newLeadData,
      id: `lead-${Date.now()}`,
      status: 'Nuevo',
    };
    setLeads(prev => [newLead, ...prev]);
    toast({
        title: "Lead Creado",
        description: `El lead para "${newLeadData.company}" ha entrado en el pipeline.`
    });
  }

  return (
    <>
    <div className="flex-1 space-y-6">
       <div className="flex items-center justify-between">
            <div>
                <h1 className="text-3xl font-bold">Pipeline de Marketing y Ventas</h1>
                <p className="text-muted-foreground">
                    Gestiona tus leads, crea presupuestos y convierte oportunidades en clientes.
                </p>
            </div>
            <div className="flex items-center gap-2">
                 <Button variant="outline" onClick={() => setIsLeadCreationOpen(true)}>
                    <PlusCircle className="mr-2 h-4 w-4" />
                    Añadir Lead Manualmente
                 </Button>
                <Button size="lg" onClick={() => router.push('/super-admin/marketing/captacion')}>
                    <Bot className="mr-2 h-4 w-4" />
                    Ir al Creador de Landings IA
                </Button>
            </div>
        </div>

        <Card>
            <CardHeader>
                <CardTitle>Pipeline de Leads</CardTitle>
                <CardDescription>Arrastra los leads entre columnas para actualizar su estado en el proceso de venta.</CardDescription>
            </CardHeader>
            <CardContent>
                <DragDropContext onDragEnd={onDragEnd}>
                    <div className="flex gap-4 overflow-x-auto pb-4">
                        {STATUSES.map(status => (
                            <Droppable droppableId={status} key={status}>
                                {(provided, snapshot) => (
                                    <div
                                        ref={provided.innerRef}
                                        {...provided.droppableProps}
                                        className={cn("p-2 rounded-lg min-w-[280px] w-1/5 flex-shrink-0 bg-muted/50", snapshot.isDraggingOver && "bg-accent")}
                                    >
                                        <h3 className="font-semibold text-center p-2">{status} ({columns[status].length})</h3>
                                        <div className="space-y-3">
                                            {columns[status].map((lead, index) => (
                                                <Draggable key={lead.id} draggableId={lead.id} index={index}>
                                                    {(provided, snapshot) => (
                                                        <div
                                                            ref={provided.innerRef}
                                                            {...provided.draggableProps}
                                                            {...provided.dragHandleProps}
                                                        >
                                                            <Card className={cn("shadow-sm", snapshot.isDragging && "shadow-lg")}>
                                                                <CardContent className="p-3 space-y-2">
                                                                    <p className="font-semibold">{lead.name}</p>
                                                                    <p className="text-sm text-muted-foreground">{lead.company}</p>
                                                                    <Badge variant="outline">{lead.value.toLocaleString('es-ES', { style: 'currency', currency: 'EUR' })}</Badge>
                                                                    <Separator />
                                                                    <div className="flex justify-end gap-2">
                                                                        <Button size="sm" variant="outline" onClick={() => handleOpenQuotation(lead)}>
                                                                            <FileText className="h-3 w-3 mr-1" /> Presup.
                                                                        </Button>
                                                                        <Button size="sm" onClick={() => handleOpenClientCreation(lead)}>
                                                                            <PlusCircle className="h-3 w-3 mr-1" /> Convertir
                                                                        </Button>
                                                                    </div>
                                                                </CardContent>
                                                            </Card>
                                                        </div>
                                                    )}
                                                </Draggable>
                                            ))}
                                            {provided.placeholder}
                                        </div>
                                    </div>
                                )}
                            </Droppable>
                        ))}
                    </div>
                </DragDropContext>
            </CardContent>
        </Card>
    </div>

    <LeadCreationDialog
        open={isLeadCreationOpen}
        onOpenChange={setIsLeadCreationOpen}
        onLeadCreated={handleCreateLead}
    />

    <ClientCreationDialog 
        open={isClientDialogOpen} 
        onOpenChange={setIsClientDialogOpen} 
        onClientCreated={() => {
            toast({ title: 'Cliente Creado', description: `El lead ${selectedLead?.name} ha sido convertido en cliente.`});
            if (selectedLead) {
                setLeads(prev => prev.map(l => l.id === selectedLead.id ? {...l, status: 'Convertido'} : l));
            }
        }}
    />
     <QuotationDialog 
        open={isQuotationDialogOpen} 
        onOpenChange={setIsQuotationDialogOpen} 
        clientName={selectedLead?.company}
    />
    </>
  );
}
