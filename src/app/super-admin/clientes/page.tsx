
"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { PlusCircle, MoreHorizontal, Users, Ticket, MessageSquare } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ClientCreationDialog } from "@/components/client-creation-dialog";


const mockClients = [
    { id: 'tenant-001', name: 'Call Center Soluciones S.L.', plan: 'Pro Mensual', users: 18, status: 'Activo', openTickets: 1 },
    { id: 'tenant-002', name: 'Ventas Telefónicas Express', plan: 'Business Mensual', users: 9, status: 'Activo', openTickets: 0 },
    { id: 'tenant-003', name: 'Telemarketing Global', plan: 'Pro Anual', users: 55, status: 'Suspendido', openTickets: 3 },
    { id: 'tenant-004', name: 'Marketing Directo Alfa', plan: 'Pro Mensual', users: 25, status: 'Activo', openTickets: 0 },
];

export default function SuperAdminClientesPage() {
    const router = useRouter();
    const [isClientDialogOpen, setIsClientDialogOpen] = React.useState(false);

  return (
    <>
    <div className="flex-1 space-y-6">
       <div className="flex items-center justify-between">
            <div>
                <h1 className="text-3xl font-bold">Gestión de Clientes</h1>
                <p className="text-muted-foreground">Visualiza y gestiona todos los clientes (tenants) de tu plataforma.</p>
            </div>
            <Button onClick={() => setIsClientDialogOpen(true)}>
                <PlusCircle className="mr-2 h-4 w-4" />
                Añadir Nuevo Cliente
            </Button>
        </div>
      
      <Card>
        <CardHeader>
          <CardTitle>Listado de Clientes Activos</CardTitle>
          <CardDescription>
            Aquí puedes ver un resumen de todos tus clientes, su plan, el número de usuarios y si tienen tickets de soporte abiertos.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
                <TableRow className="bg-gradient-to-r from-primary to-chart-1 text-white">
                    <TableHead className="text-white rounded-tl-lg">Nombre del Cliente</TableHead>
                    <TableHead className="text-white">Plan Contratado</TableHead>
                    <TableHead className="text-white text-center">Usuarios Activos</TableHead>
                    <TableHead className="text-white text-center">Estado</TableHead>
                    <TableHead className="text-white text-center">Tickets Abiertos</TableHead>
                    <TableHead className="text-right text-white rounded-tr-lg">Acciones</TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
              {mockClients.map((client) => (
                <TableRow key={client.id}>
                  <TableCell className="font-medium">{client.name}</TableCell>
                  <TableCell>{client.plan}</TableCell>
                  <TableCell className="text-center">
                    <div className="flex items-center justify-center gap-2">
                        <Users className="h-4 w-4 text-muted-foreground"/>
                        {client.users}
                    </div>
                  </TableCell>
                  <TableCell className="text-center">
                    <Badge variant={client.status === 'Activo' ? 'default' : 'destructive'} className={client.status === 'Activo' ? 'bg-green-600' : ''}>
                      {client.status}
                    </Badge>
                  </TableCell>
                   <TableCell className="text-center">
                    <Badge variant={client.openTickets > 0 ? 'destructive' : 'secondary'}>
                        <Ticket className="mr-2 h-4 w-4"/>
                        {client.openTickets}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon"><MoreHorizontal className="h-4 w-4"/></Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => router.push(`/super-admin/clientes/${client.id}`)}>Ver Detalles del Cliente</DropdownMenuItem>
                            <DropdownMenuItem>Acceder a su Panel (Soporte)</DropdownMenuItem>
                            <DropdownMenuItem onClick={() => router.push(`/super-admin/soporte`)}>Ver Tickets de Soporte</DropdownMenuItem>
                            <DropdownMenuItem className="text-destructive">Suspender Cliente</DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
    <ClientCreationDialog open={isClientDialogOpen} onOpenChange={setIsClientDialogOpen} onClientCreated={(newClient) => console.log('New client created:', newClient)} />
    </>
  );
}
