
"use client";

import * as React from "react";
import { useParams, useRouter } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Users, FileText, BarChart2, Edit, Save, DollarSign, Phone, Upload, Eye, FileSignature, CheckCircle } from "lucide-react";
import { useAuth } from "@/context/auth-context";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogClose } from "@/components/ui/dialog";
import { DatePicker } from "@/components/ui/date-picker";
import { PhoneContract } from "@/components/templates/groups/group13/PhoneContract";
import { SignatureCreationDialog } from "@/components/signature-creation-dialog";

const mockClients = [
    { id: 'tenant-001', name: 'Call Center Soluciones S.L.', plan: 'Pro Mensual', usersCount: 18, status: 'Activo', openTickets: 1, joinDate: '2023-01-15', totalBilled: 12500.50, cif: 'B707679394', contactPerson: "Ana García", email: 'ana.garcia@callcentersoluciones.es' },
    { id: 'tenant-002', name: 'Ventas Telefónicas Express', plan: 'Business Mensual', usersCount: 9, status: 'Activo', openTickets: 0, joinDate: '2023-03-20', totalBilled: 6800.00, cif: 'A12345678', contactPerson: "Carlos Ruiz", email: 'carlos.ruiz@ventasexpress.com' },
    { id: 'tenant-003', name: 'Telemarketing Global', plan: 'Pro Anual', usersCount: 55, status: 'Suspendido', openTickets: 3, joinDate: '2022-11-10', totalBilled: 35200.00, cif: 'A98765432', contactPerson: "Luisa Fernández", email: 'luisa.fernandez@telemarketingglobal.com' },
];

const mockUsageData = {
    'tenant-001': { tokensIA: 150000, minutosLlamada: 12000, saldo: 23.50, numerosActivos: 5 },
    'tenant-002': { tokensIA: 50000, minutosLlamada: 4500, saldo: 10.00, numerosActivos: 2 },
    'tenant-003': { tokensIA: 850000, minutosLlamada: 65000, saldo: -5.50, numerosActivos: 15 },
};

const mockUsersForClient = {
    'tenant-001': [
        { id: 'user-m-1', name: 'Admin Cliente A', role: 'Master', license: 'App + Zeus', price: 50 },
        { id: 'user-c-1', name: 'Coordinador Equipo 1', role: 'Coordinador', license: 'App + Zeus', price: 35 },
        { id: 'user-c-2', name: 'Coordinador Equipo 2', role: 'Coordinador', license: 'App + Zeus', price: 35 },
        { id: 'user-a-1', name: 'Agente Ventas 1', role: 'Comercial Interno', license: 'App + Zeus', price: 25 },
        { id: 'user-a-2', name: 'Agente Ventas 2', role: 'Comercial Interno', license: 'Solo App', price: 15 },
        { id: 'user-b-1', name: 'Agente Backoffice 1', role: 'Backoffice', license: 'App', price: 20 },
    ],
    'tenant-002': [
        { id: 'user-m-2', name: 'Jefe de Ventas', role: 'Master', license: 'App + Zeus', price: 50 },
        { id: 'user-a-3', name: 'Vendedor Express 1', role: 'Comercial Externo', license: 'Solo App', price: 15 },
    ]
};

const mockInitialAssignedNumbers = [
    { id: 'num-1', number: '+34911234567', altaDate: '2024-01-20', bajaDate: null, status: 'Firmado' },
    { id: 'num-2', number: '+34911234568', altaDate: '2024-03-10', bajaDate: '2024-06-10', status: 'Finalizado' },
    { id: 'num-3', number: '+34911234569', altaDate: '2024-08-22', bajaDate: null, status: 'Pendiente de Firma' },
];

const availableLicenses: {[key: string]: { name: string, price: number }[]} = {
    "Master": [{ name: "App + Zeus", price: 50 }],
    "Coordinador": [{ name: "App + Zeus", price: 35 }],
    "Comercial Interno": [{ name: "App + Zeus", price: 25 }, { name: "Solo App", price: 15 }],
    "Comercial Externo": [{ name: "App + Zeus", price: 25 }, { name: "Solo App", price: 15 }],
    "Backoffice": [{ name: "App", price: 20 }],
};


function AssignNumberDialog({ open, onOpenChange, onAssign }: { open: boolean, onOpenChange: (open: boolean) => void, onAssign: (data: any) => void }) {
    const [number, setNumber] = React.useState('');
    const [startDate, setStartDate] = React.useState<Date | undefined>(new Date());
    const [endDate, setEndDate] = React.useState<Date | undefined>();

    const handleAssign = () => {
        onAssign({ number, startDate, endDate });
        onOpenChange(false);
    }
    
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Asignar Nuevo Número Telefónico</DialogTitle>
                    <DialogDescription>Introduce los detalles del número y el período de cesión. Se generará un contrato para la firma del cliente.</DialogDescription>
                </DialogHeader>
                 <div className="py-4 space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="phone-number">Número de Teléfono a Asignar</Label>
                        <Input id="phone-number" value={number} onChange={(e) => setNumber(e.target.value)} placeholder="+34..." />
                    </div>
                     <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label>Fecha de Alta</Label>
                            <DatePicker date={startDate} setDate={setStartDate} />
                        </div>
                        <div className="space-y-2">
                            <Label>Fecha de Baja (Opcional)</Label>
                            <DatePicker date={endDate} setDate={setEndDate} />
                        </div>
                     </div>
                </div>
                <DialogFooter>
                    <Button variant="ghost" onClick={() => onOpenChange(false)}>Cancelar</Button>
                    <Button onClick={handleAssign}>Generar Contrato y Asignar</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}


export default function SuperAdminClientDetailPage() {
    const params = useParams();
    const router = useRouter();
    const { login } = useAuth();
    const { toast } = useToast();
    const clientId = params.id as string;

    const [client, setClient] = React.useState<(typeof mockClients)[0] | null>(null);
    const [usage, setUsage] = React.useState<(typeof mockUsageData)['tenant-001'] | null>(null);
    const [users, setUsers] = React.useState<(typeof mockUsersForClient)['tenant-001']>([]);
    const [assignedNumbers, setAssignedNumbers] = React.useState(mockInitialAssignedNumbers);
    const [isAssignNumberOpen, setIsAssignNumberOpen] = React.useState(false);
    
    const [contractToView, setContractToView] = React.useState<any | null>(null);
    const [isContractViewOpen, setIsContractViewOpen] = React.useState(false);


    React.useEffect(() => {
        const clientData = mockClients.find(c => c.id === clientId);
        // @ts-ignore
        const usageData = mockUsageData[clientId];
        // @ts-ignore
        const usersData = mockUsersForClient[clientId] || [];
        
        setClient(clientData || null);
        setUsage(usageData || null);
        setUsers(usersData);
    }, [clientId]);
    
    const handleLicenseChange = (userId: string, newLicense: string, newPrice: number) => {
        setUsers(prevUsers => prevUsers.map(u => 
            u.id === userId ? { ...u, license: newLicense, price: newPrice } : u
        ));
    };

    const handleAssignNumber = (data: any) => {
        const newAssignment = {
            id: `num-${Date.now()}`,
            number: data.number,
            altaDate: data.startDate.toISOString().split('T')[0],
            bajaDate: data.endDate ? data.endDate.toISOString().split('T')[0] : null,
            status: 'Pendiente de Firma'
        };
        setAssignedNumbers(prev => [newAssignment, ...prev]);
        toast({ title: 'Número Asignado y Contrato Generado', description: `El número ${data.number} está pendiente de la firma del cliente.`});
    }

    const handleImpersonate = () => {
        const mockMasterUser = {
            username: `master_${clientId}`,
            name: `Admin de ${client?.name}`,
            email: `admin@${clientId}.com`
        };
        login(mockMasterUser, 'Master');
        router.push('/');
    };
    
     const handleViewContract = (numberData: any) => {
        if(!client) return;
        setContractToView({
            clientName: client.contactPerson,
            clientDni: client.cif,
            clientEmail: client.email,
            cedenteName: "ZeusDialer.com (Jetgalactic)",
            cedenteCif: "B707679394",
            numeroCedido: numberData.number,
            fechaInicio: new Date(numberData.altaDate).toLocaleDateString('es-ES'),
            fechaFin: numberData.bajaDate ? new Date(numberData.bajaDate).toLocaleDateString('es-ES') : "Indefinida",
            localidad: "A Coruña",
            fechaFirma: new Date().toLocaleDateString('es-ES'),
        });
        setIsContractViewOpen(true);
    };


    if (!client) {
        return <div className="p-8">Cargando datos del cliente...</div>;
    }
    
    const totalUsers = users.length;
    const totalMonthlyCost = users.reduce((acc, user) => acc + user.price, 0);

    return (
        <>
        <div className="flex-1 space-y-6">
            <div className="flex items-center gap-4">
                <Button variant="outline" size="icon" onClick={() => router.push('/super-admin/clientes')}>
                    <ArrowLeft className="h-4 w-4" />
                </Button>
                <div>
                    <h1 className="text-3xl font-bold">{client.name}</h1>
                    <p className="text-muted-foreground">ID Cliente: {client.id} / CIF: {client.cif}</p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <Card>
                    <CardHeader>
                        <CardTitle>Información General</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                        <div className="flex justify-between"><span>Estado:</span> <Badge variant={client.status === 'Activo' ? 'default' : 'destructive'} className={client.status === 'Activo' ? 'bg-green-600' : ''}>{client.status}</Badge></div>
                        <div className="flex justify-between"><span>Plan:</span> <span className="font-medium">{client.plan}</span></div>
                        <div className="flex justify-between"><span>Miembro desde:</span> <span className="font-medium">{new Date(client.joinDate).toLocaleDateString('es-ES')}</span></div>
                        <div className="flex justify-between"><span>Facturación Total:</span> <span className="font-medium">{client.totalBilled.toFixed(2)} €</span></div>
                    </CardContent>
                </Card>
                 <Card>
                    <CardHeader>
                        <CardTitle>Uso de la Plataforma (Último Mes)</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                         <div className="flex justify-between items-center">
                            <span className="flex items-center gap-2"><Users className="h-4 w-4 text-muted-foreground"/> Usuarios Activos (Licencias)</span> 
                            <span className="font-bold text-lg">{client.usersCount}</span>
                        </div>
                        <div className="flex justify-between items-center">
                            <span className="flex items-center gap-2"><BarChart2 className="h-4 w-4 text-muted-foreground"/> Consumo Tokens IA</span> 
                            <span className="font-bold text-lg">{usage?.tokensIA.toLocaleString('es-ES')}</span>
                        </div>
                         <div className="flex justify-between items-center">
                            <span className="flex items-center gap-2"><FileText className="h-4 w-4 text-muted-foreground"/> Minutos de Telefonía</span> 
                            <span className="font-bold text-lg">{usage?.minutosLlamada.toLocaleString('es-ES')}</span>
                        </div>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader>
                        <CardTitle>Acciones de Soporte</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <Button onClick={handleImpersonate} className="w-full">
                            Acceder como {client.name}
                        </Button>
                        <p className="text-xs text-muted-foreground mt-2">
                            Accede como el administrador de este cliente para ayudarle a solucionar problemas.
                        </p>
                    </CardContent>
                </Card>
            </div>
            
             <Card>
                <CardHeader>
                    <CardTitle>Facturación de Telefonía y Números</CardTitle>
                    <CardDescription>Gestiona el saldo de telefonía y los números asignados a este cliente.</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div className="space-y-4">
                            <h3 className="font-semibold">Saldo y Recargas</h3>
                            <div className="flex justify-between items-baseline p-4 border rounded-lg">
                                <span className="text-muted-foreground">Saldo Actual:</span>
                                <span className="text-2xl font-bold text-green-600">{usage?.saldo.toFixed(2)} €</span>
                            </div>
                             <div className="space-y-2">
                                <Label htmlFor="add-credit">Añadir Saldo (€)</Label>
                                <div className="flex items-center gap-2">
                                    <Input id="add-credit" type="number" placeholder="Ej: 50.00" />
                                    <Button>Añadir</Button>
                                </div>
                            </div>
                        </div>
                         <div className="space-y-4">
                            <div className="flex justify-between items-center">
                                <h3 className="font-semibold">Historial de Números Asignados</h3>
                                <Button size="sm" variant="outline" onClick={() => setIsAssignNumberOpen(true)}>
                                    <Phone className="mr-2 h-4 w-4"/> Asignar Nuevo Número
                                </Button>
                            </div>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Número</TableHead>
                                        <TableHead>Alta</TableHead>
                                        <TableHead>Baja</TableHead>
                                        <TableHead>Contrato</TableHead>
                                        <TableHead className="text-right">Acciones</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {assignedNumbers.map(n => (
                                        <TableRow key={n.id}>
                                            <TableCell className="font-mono">{n.number}</TableCell>
                                            <TableCell>{new Date(n.altaDate).toLocaleDateString('es-ES')}</TableCell>
                                            <TableCell>{n.bajaDate ? new Date(n.bajaDate).toLocaleDateString('es-ES') : '-'}</TableCell>
                                            <TableCell><Badge variant={n.status === 'Firmado' ? 'default' : 'secondary'} className={n.status === 'Firmado' ? 'bg-green-600' : ''}>{n.status}</Badge></TableCell>
                                            <TableCell className="text-right">
                                                <Button variant="ghost" size="icon" onClick={() => handleViewContract(n)}><Eye className="h-4 w-4"/></Button>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </div>
                    </div>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Licencias y Usuarios</CardTitle>
                    <div className="flex justify-between items-center">
                        <CardDescription>Gestiona las licencias de los usuarios para este cliente.</CardDescription>
                        <div className="flex items-center gap-4 text-sm">
                            <span>Total Usuarios: <span className="font-bold">{totalUsers}</span></span>
                            <span>Coste Mensual: <span className="font-bold">{totalMonthlyCost.toFixed(2)} €</span></span>
                        </div>
                    </div>
                </CardHeader>
                <CardContent>
                     <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Nombre</TableHead>
                                <TableHead>Rol</TableHead>
                                <TableHead>Licencia Asignada</TableHead>
                                <TableHead className="text-right">Precio Licencia (€)</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {users.map((user) => (
                                <TableRow key={user.id}>
                                    <TableCell className="font-medium">{user.name}</TableCell>
                                    <TableCell><Badge variant="outline">{user.role}</Badge></TableCell>
                                    <TableCell>
                                        <Select 
                                            value={user.license} 
                                            onValueChange={(value) => {
                                                const selectedLicense = availableLicenses[user.role as keyof typeof availableLicenses]?.find(l => l.name === value);
                                                if (selectedLicense) {
                                                    handleLicenseChange(user.id, selectedLicense.name, selectedLicense.price);
                                                }
                                            }}
                                        >
                                            <SelectTrigger className="w-[180px]">
                                                <SelectValue/>
                                            </SelectTrigger>
                                            <SelectContent>
                                                {(availableLicenses[user.role as keyof typeof availableLicenses] || []).map(license => (
                                                    <SelectItem key={license.name} value={license.name}>
                                                        {license.name}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </TableCell>
                                    <TableCell className="text-right font-mono">{user.price.toFixed(2)}</TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>

        </div>
        <AssignNumberDialog open={isAssignNumberOpen} onOpenChange={setIsAssignNumberOpen} onAssign={handleAssignNumber} />

        <Dialog open={isContractViewOpen} onOpenChange={setIsContractViewOpen}>
            <DialogContent className="max-w-4xl">
                 <DialogHeader>
                    <DialogTitle>Vista Previa del Contrato de Cesión</DialogTitle>
                </DialogHeader>
                <div className="p-4 bg-gray-100 dark:bg-gray-800 rounded-md my-4 max-h-[70vh] overflow-y-auto">
                    {contractToView && <PhoneContract {...contractToView} />}
                </div>
                <DialogFooter>
                    <Button variant="ghost" onClick={() => setIsContractViewOpen(false)}>Cerrar</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
        </>
    );
}
