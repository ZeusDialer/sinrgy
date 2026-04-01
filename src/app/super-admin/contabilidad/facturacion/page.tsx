
"use client";

import * as React from "react";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import type { DateRange } from "react-day-picker";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { Calendar as CalendarIcon, Filter, Users, DollarSign, FileText } from "lucide-react";
import { cn } from "@/lib/utils";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useToast } from "@/hooks/use-toast";
import { InvoicePreviewDialog } from "@/components/invoice-preview-dialog";
import { mockCompanies } from "@/app/gestion/campanas/page"; // Reusing mock data

// En una app real, estos precios se obtendrían de la configuración de la plataforma
const pricePerUser: { [key: string]: number } = {
    "Master": 50,
    "Coordinador": 35,
    "Comercial Interno": 25,
    "Comercial Externo": 25,
    "Backoffice": 20,
    "Financiero": 40,
    "Responsable de RRHH": 40,
    "Reclutador": 30,
};

type Role = keyof typeof pricePerUser;


// Mock Data - Simula lo que devolvería tu API de facturación
const usageReport = {
  period: "2024-08-01 to 2024-08-31",
  usage_data: [
    {
      tenantId: "f47ac10b-58cc-4372-a567-0e02b2c3d479",
      tenantName: "Call Center Soluciones S.L.",
      planName: "Pro Mensual",
      users_by_role: [
        { role: "Master", count: 1 },
        { role: "Coordinador", count: 2 },
        { role: "Comercial Interno", count: 15 },
        { role: "Backoffice", count: 2 },
      ]
    },
    {
      tenantId: "c8e1b2f3-a4d5-b6c7-d8e9-f0a1b2c3d4e5",
      tenantName: "Ventas Telefónicas Express",
      planName: "Business Mensual",
      users_by_role: [
        { role: "Master", count: 1 },
        { role: "Comercial Interno", count: 8 },
      ]
    },
    {
      tenantId: "a1b2c3d4-e5f6-g7h8-i9j0-k1l2m3n4o5p6",
      tenantName: "Telemarketing Global",
      planName: "Pro Anual",
       users_by_role: [
        { role: "Master", count: 2 },
        { role: "Coordinador", count: 5 },
        { role: "Comercial Interno", count: 45 },
        { role: "Backoffice", count: 8 },
        { role: "Financiero", count: 2 },
      ]
    }
  ]
};

export default function SuperAdminFacturacionPage() {
    const { toast } = useToast();
    const [date, setDate] = React.useState<DateRange | undefined>({ from: new Date(2024, 7, 1), to: new Date(2024, 7, 31) });
    const [selectedClient, setSelectedClient] = React.useState<any | null>(null);
    const [isInvoiceDialogOpen, setIsInvoiceDialogOpen] = React.useState(false);

    const handleGenerateAllInvoices = () => {
        toast({
            title: "Generando Facturas...",
            description: `Se están generando ${usageReport.usage_data.length} facturas para el período seleccionado.`,
        });
    };
    
    const handleViewInvoice = (clientData: any) => {
        const totalAmount = clientData.users_by_role.reduce((acc: number, roleItem: any) => {
            const roleKey = roleItem.role as Role;
            const price = pricePerUser[roleKey] || 0;
            return acc + (roleItem.count * price);
        }, 0);
        
        const lineItems = clientData.users_by_role.map((item: any) => ({
            descripcion: `Licencia - ${item.count} x ${item.role}`,
            precio: pricePerUser[item.role as Role] || 0,
            cantidad: item.count,
            total: (pricePerUser[item.role as Role] || 0) * item.count
        }));
        
        setSelectedClient({ ...clientData, totalAmount, lineItems });
        setIsInvoiceDialogOpen(true);
    }

    return (
        <>
        <div className="flex-1 space-y-6 p-4 md:p-8">
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-lg"><Filter className="h-5 w-5"/>Filtros de Facturación</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <Label>Período de Facturación</Label>
                            <Popover>
                                <PopoverTrigger asChild>
                                    <Button id="date" variant={"outline"} className={cn("w-full justify-start text-left font-normal mt-1", !date && "text-muted-foreground")}>
                                        <CalendarIcon className="mr-2 h-4 w-4" />
                                        {date?.from ? (date.to ? (<>{format(date.from, "LLLL yyyy", { locale: es })}</>) : format(date.from, "LLLL yyyy")) : <span>Selecciona un mes</span>}
                                    </Button>
                                </PopoverTrigger>
                                <PopoverContent className="w-auto p-0" align="start">
                                    <Calendar initialFocus mode="range" defaultMonth={date?.from} selected={date} onSelect={setDate} numberOfMonths={1} />
                                </PopoverContent>
                            </Popover>
                        </div>
                         <div className="flex items-end">
                            <Button onClick={handleGenerateAllInvoices} className="w-full">
                                <FileText className="mr-2 h-4 w-4"/>
                                Generar Todas las Facturas
                            </Button>
                        </div>
                    </div>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Informe de Uso y Facturación por Cliente</CardTitle>
                    <CardDescription>Desglose de licencias activas y el importe a facturar para cada cliente en el período seleccionado.</CardDescription>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow className="bg-gradient-to-r from-primary to-chart-1 text-white">
                                <TableHead className="text-white rounded-tl-lg">Cliente</TableHead>
                                <TableHead className="text-white">Plan</TableHead>
                                <TableHead className="text-white">Usuarios Activos</TableHead>
                                <TableHead className="text-right text-white">Importe a Facturar (€)</TableHead>
                                <TableHead className="text-center text-white rounded-tr-lg">Acción</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {usageReport.usage_data.map(client => {
                                const totalUsers = client.users_by_role.reduce((acc, role) => acc + role.count, 0);
                                const totalAmount = client.users_by_role.reduce((acc, roleItem) => {
                                    const roleKey = roleItem.role as Role;
                                    const price = pricePerUser[roleKey] || 0;
                                    return acc + (roleItem.count * price);
                                }, 0);

                                return (
                                    <TableRow key={client.tenantId}>
                                        <TableCell className="font-medium">{client.tenantName}</TableCell>
                                        <TableCell>{client.planName}</TableCell>
                                        <TableCell>
                                            <div className="flex items-center gap-2">
                                                <Users className="h-4 w-4 text-muted-foreground"/>
                                                {totalUsers}
                                            </div>
                                        </TableCell>
                                        <TableCell className="text-right font-bold text-lg">
                                            <div className="flex items-center justify-end gap-2">
                                                 <DollarSign className="h-5 w-5 text-green-500"/>
                                                 {totalAmount.toFixed(2)}
                                            </div>
                                        </TableCell>
                                        <TableCell className="text-center">
                                            <Button variant="outline" size="sm" onClick={() => handleViewInvoice(client)}>Ver/Generar Factura</Button>
                                        </TableCell>
                                    </TableRow>
                                );
                            })}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>

         <InvoicePreviewDialog
            open={isInvoiceDialogOpen}
            onOpenChange={setIsInvoiceDialogOpen}
            clientData={selectedClient}
            companyData={mockCompanies[0]} // Using the first mock company for demo
            invoiceNumber={`INV-${new Date().getFullYear()}-${selectedClient?.tenantId.substring(0, 4).toUpperCase()}`}
            invoiceDate={new Date()}
        />
        </>
    );
}
