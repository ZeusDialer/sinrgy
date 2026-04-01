
"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Wifi, TestTube2, KeyRound, Server, PlusCircle, Edit, Trash2 } from "lucide-react";
import { useAuth } from "@/context/auth-context";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";


const zeusConnectionSchema = z.object({
  id: z.string().optional(),
  clientName: z.string().min(1, "El nombre del cliente es requerido."),
  apiUrl: z.string().url("Debe ser una URL válida."),
  apiUser: z.string().min(1, "El usuario es requerido."),
  apiPassword: z.string().optional(),
  recycleCampaignId: z.string().min(1, "El ID de la campaña de reciclaje es requerido."),
});

type ZeusConnectionValues = z.infer<typeof zeusConnectionSchema>;

const initialConnections: ZeusConnectionValues[] = [
  { id: 'conn-1', clientName: 'Cliente A (Energía)', apiUrl: 'https://zeus.client-a.com/vicidial/non_agent_api.php', apiUser: 'api_user_a', recycleCampaignId: 'RECYCLE_A' },
  { id: 'conn-2', clientName: 'Cliente B (Telefonía)', apiUrl: 'https://zeus.client-b.com/vicidial/non_agent_api.php', apiUser: 'api_user_b', recycleCampaignId: 'RECYCLE_B' },
];


function ConnectionForm({ onSave, connection }: { onSave: (data: ZeusConnectionValues) => void, connection?: ZeusConnectionValues | null }) {
    const form = useForm<ZeusConnectionValues>({
        resolver: zodResolver(zeusConnectionSchema),
        defaultValues: connection || { clientName: '', apiUrl: '', apiUser: '', apiPassword: '', recycleCampaignId: 'RECYCLE' },
    });
    const [isPasswordVisible, setIsPasswordVisible] = React.useState(false);

    return (
         <Form {...form}>
            <form onSubmit={form.handleSubmit(onSave)} className="space-y-4">
                <FormField control={form.control} name="clientName" render={({ field }) => ( <FormItem><FormLabel>Nombre del Cliente/Conexión</FormLabel><FormControl><Input placeholder="Ej: Cliente A - Campaña Energía" {...field} /></FormControl><FormMessage /></FormItem> )}/>
                <FormField control={form.control} name="apiUrl" render={({ field }) => ( <FormItem><FormLabel>URL del Endpoint de su API</FormLabel><FormControl><Input placeholder="https://zeus.su-dominio.com/vicidial/non_agent_api.php" {...field} /></FormControl><FormMessage /></FormItem> )}/>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormField control={form.control} name="apiUser" render={({ field }) => ( <FormItem><FormLabel>Usuario API</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem> )}/>
                    <FormField control={form.control} name="apiPassword" render={({ field }) => (
                        <FormItem>
                            <FormLabel className="flex items-center gap-2"><KeyRound /> Contraseña API</FormLabel>
                            <div className="relative">
                                <FormControl><Input type={isPasswordVisible ? "text" : "password"} {...field} /></FormControl>
                                <Button type="button" variant="ghost" size="sm" className="absolute right-1 top-1 h-7" onClick={() => setIsPasswordVisible(!isPasswordVisible)}>
                                    {isPasswordVisible ? 'Ocultar' : 'Mostrar'}
                                </Button>
                            </div>
                        </FormItem>
                    )}/>
                </div>
                <FormField control={form.control} name="recycleCampaignId" render={({ field }) => ( <FormItem><FormLabel>ID Campaña de Reciclaje</FormLabel><FormControl><Input placeholder="RECYCLE" {...field} /></FormControl><FormMessage /></FormItem> )}/>
                 <DialogFooter className="pt-4">
                    <Button type="submit">Guardar Conexión</Button>
                </DialogFooter>
            </form>
        </Form>
    )
}

export default function ProveedorZeusSettingsPage() {
    const { toast } = useToast();
    const [connections, setConnections] = React.useState(initialConnections);
    const [isDialogOpen, setIsDialogOpen] = React.useState(false);
    const [editingConnection, setEditingConnection] = React.useState<ZeusConnectionValues | null>(null);

    const handleSaveConnection = (data: ZeusConnectionValues) => {
        if (editingConnection) {
            setConnections(prev => prev.map(c => c.id === editingConnection.id ? { ...c, ...data } : c));
            toast({ title: "Conexión Actualizada" });
        } else {
            setConnections(prev => [...prev, { ...data, id: `conn-${Date.now()}` }]);
            toast({ title: "Conexión Añadida" });
        }
        setEditingConnection(null);
        setIsDialogOpen(false);
    };

    const handleEdit = (connection: ZeusConnectionValues) => {
        setEditingConnection(connection);
        setIsDialogOpen(true);
    }
    
    const handleAddNew = () => {
        setEditingConnection(null);
        setIsDialogOpen(true);
    }

    const handleDelete = (id: string) => {
        setConnections(prev => prev.filter(c => c.id !== id));
        toast({ title: "Conexión eliminada", variant: "destructive"});
    }

    return (
        <div className="flex-1 space-y-6 p-4 md:p-8">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold">Gestión de Conexiones Zeus</h1>
                    <p className="text-muted-foreground">
                        Configure y gestione las conexiones API a los servidores de sus diferentes clientes.
                    </p>
                </div>
                <Button onClick={handleAddNew}><PlusCircle className="mr-2 h-4 w-4"/> Añadir Nueva Conexión</Button>
            </div>
            
            <Card>
                <CardHeader>
                    <CardTitle>Conexiones Configuredas</CardTitle>
                    <CardDescription>Listado de todos los servidores de clientes a los que esta plataforma puede conectarse.</CardDescription>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow className="bg-gradient-to-r from-primary to-chart-1 text-white">
                                <TableHead className="text-white rounded-tl-lg">Cliente / Conexión</TableHead>
                                <TableHead className="text-white">URL de la API</TableHead>
                                <TableHead className="text-white">Usuario API</TableHead>
                                <TableHead className="text-right text-white rounded-tr-lg">Acciones</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {connections.map(conn => (
                                <TableRow key={conn.id}>
                                    <TableCell className="font-medium">{conn.clientName}</TableCell>
                                    <TableCell>{conn.apiUrl}</TableCell>
                                    <TableCell>{conn.apiUser}</TableCell>
                                    <TableCell className="text-right">
                                        <Button variant="ghost" size="icon" onClick={() => handleEdit(conn)}><Edit className="h-4 w-4"/></Button>
                                        <Button variant="ghost" size="icon" onClick={() => handleDelete(conn.id!)}><Trash2 className="h-4 w-4 text-destructive"/></Button>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>

            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogContent className="sm:max-w-xl">
                    <DialogHeader>
                        <DialogTitle>{editingConnection ? 'Editar Conexión' : 'Añadir Nueva Conexión'}</DialogTitle>
                        <DialogDescription>
                            Introduzca los datos de la API Non-Agent del servidor Zeus de su cliente.
                        </DialogDescription>
                    </DialogHeader>
                    <ConnectionForm onSave={handleSaveConnection} connection={editingConnection} />
                </DialogContent>
            </Dialog>
        </div>
    );
}
