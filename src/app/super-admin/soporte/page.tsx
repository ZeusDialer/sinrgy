
"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const mockSupportTickets = [
    { id: 'TICKET-001', client: 'Call Center Soluciones S.L.', subject: 'Error al cargar ventas', status: 'Abierto', date: '2024-08-20', priority: 'Alta', level: 'N1' },
    { id: 'TICKET-002', client: 'Ventas Telefónicas Express', subject: 'Consulta sobre facturación', status: 'Resuelto', date: '2024-08-18', priority: 'Baja', level: 'N1' },
    { id: 'TICKET-003', client: 'Telemarketing Global', subject: 'API de Vicidial no responde', status: 'En Progreso', date: '2024-08-21', priority: 'Alta', level: 'N3' },
    { id: 'TICKET-004', client: 'Call Center Soluciones S.L.', subject: 'Duda sobre el módulo de comisiones', status: 'Abierto', date: '2024-08-22', priority: 'Media', level: 'N2' },
];


export default function SuperAdminSoportePage() {
  const router = useRouter();
  
  const getStatusBadgeVariant = (status: string) => {
      switch (status) {
          case 'Abierto': return 'destructive';
          case 'En Progreso': return 'secondary';
          case 'Resuelto': return 'default';
          default: return 'outline';
      }
  }
  
    const getLevelBadgeVariant = (level: string) => {
      switch (level) {
          case 'N1': return 'default';
          case 'N2': return 'secondary';
          case 'N3': return 'destructive';
          default: return 'outline';
      }
  }

  return (
    <div className="flex-1 space-y-6">
       <div className="flex items-center justify-between">
            <div>
                <h1 className="text-3xl font-bold">Bandeja de Entrada de Soporte</h1>
                <p className="text-muted-foreground">Gestiona las incidencias y consultas de todos tus clientes.</p>
            </div>
        </div>
      
      <Card>
        <CardHeader>
          <CardTitle>Tickets de Soporte</CardTitle>
          <CardDescription>
            Listado de todas las solicitudes de soporte abiertas y resueltas de tus clientes.
          </CardDescription>
           <div className="flex pt-4 gap-4">
                <Select defaultValue="todos">
                    <SelectTrigger className="w-[180px]">
                        <SelectValue placeholder="Filtrar por estado..." />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="todos">Todos los Estados</SelectItem>
                        <SelectItem value="abierto">Abierto</SelectItem>
                        <SelectItem value="en_progreso">En Progreso</SelectItem>
                        <SelectItem value="resuelto">Resuelto</SelectItem>
                    </SelectContent>
                </Select>
                 <Select defaultValue="todos">
                    <SelectTrigger className="w-[180px]">
                        <SelectValue placeholder="Filtrar por prioridad..." />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="todos">Todas las Prioridades</SelectItem>
                        <SelectItem value="alta">Alta</SelectItem>
                        <SelectItem value="media">Media</SelectItem>
                        <SelectItem value="baja">Baja</SelectItem>
                    </SelectContent>
                </Select>
                 <Select defaultValue="todos">
                    <SelectTrigger className="w-[180px]">
                        <SelectValue placeholder="Filtrar por nivel..." />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="todos">Todos los Niveles</SelectItem>
                        <SelectItem value="N1">Nivel 1 (Junior)</SelectItem>
                        <SelectItem value="N2">Nivel 2 (Senior)</SelectItem>
                        <SelectItem value="N3">Nivel 3 (Experto)</SelectItem>
                    </SelectContent>
                </Select>
           </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
                <TableRow>
                    <TableHead>Ticket ID</TableHead>
                    <TableHead>Cliente</TableHead>
                    <TableHead>Asunto</TableHead>
                    <TableHead>Fecha</TableHead>
                    <TableHead>Prioridad</TableHead>
                    <TableHead>Nivel</TableHead>
                    <TableHead>Estado</TableHead>
                    <TableHead className="text-right">Acciones</TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
              {mockSupportTickets.map((ticket) => (
                <TableRow key={ticket.id} className="cursor-pointer hover:bg-muted" onClick={() => router.push(`/super-admin/soporte/${ticket.id}`)}>
                  <TableCell className="font-medium">{ticket.id}</TableCell>
                  <TableCell>{ticket.client}</TableCell>
                  <TableCell>{ticket.subject}</TableCell>
                  <TableCell>{ticket.date}</TableCell>
                   <TableCell>
                        <Badge variant={ticket.priority === 'Alta' ? 'destructive' : ticket.priority === 'Media' ? 'secondary' : 'outline'}>{ticket.priority}</Badge>
                    </TableCell>
                    <TableCell>
                        <Badge variant={getLevelBadgeVariant(ticket.level) as any}>{ticket.level}</Badge>
                    </TableCell>
                   <TableCell>
                        <Badge variant={getStatusBadgeVariant(ticket.status) as any}>{ticket.status}</Badge>
                    </TableCell>
                  <TableCell className="text-right">
                    <Button variant="outline" size="sm" onClick={(e) => { e.stopPropagation(); router.push(`/super-admin/soporte/${ticket.id}`);}}>Ver / Gestionar</Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
