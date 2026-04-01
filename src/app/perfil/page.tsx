
"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { AlertCircle, Camera, Pointer, MessageSquare, ListChecks, ArrowUpDown, Send, PlusCircle, Check, Lock, Map } from "lucide-react";
import { format, subDays } from "date-fns";
import { useRouter } from "next/navigation";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { MessageCreationDialog, type MessageDialogProps } from "@/components/message-creation-dialog";
import { TaskCreationDialog } from "@/components/task-creation-dialog";
import { Form, FormControl, FormField, FormItem, FormMessage, FormLabel } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { Tour, TourStep } from "@/components/ui/tour";


const profileSchema = z.object({
  nombre: z.string().min(1, "El nombre es requerido."),
  apellidos: z.string().min(1, "Los apellidos son requeridos."),
  telefono: z.string().min(1, "El teléfono es requerido."),
  email: z.string().email("El email no es válido."),
});

const passwordSchema = z.object({
    currentPassword: z.string().min(1, "La contraseña actual es requerida."),
    newPassword: z.string().min(6, "La nueva contraseña debe tener al menos 6 caracteres."),
    confirmPassword: z.string(),
}).refine(data => data.newPassword === data.confirmPassword, {
    message: "Las nuevas contraseñas no coinciden.",
    path: ["confirmPassword"],
});


type ProfileFormValues = z.infer<typeof profileSchema>;
type PasswordFormValues = z.infer<typeof passwordSchema>;

type Message = { id: string; from: string; fromEmail: string; subject: string; date: Date; status: 'No leído' | 'Leído' };
type Task = { id: string; description: string; source: string; dueDate: Date; priority: 'Alta' | 'Media' | 'Baja' };
type SortDirection = 'ascending' | 'descending';

const mockMessages: Message[] = [
    { id: 'msg1', from: 'Soporte Técnico', fromEmail: 'soporte@synergy.com', subject: 'Actualización de Sistema Programada', date: subDays(new Date(), 1), status: 'No leído' },
    { id: 'msg2', from: 'Laura (Contabilidad)', fromEmail: 'laura.contabilidad@synergy.com', subject: 'RE: Consulta sobre nómina de Agosto', date: subDays(new Date(), 2), status: 'Leído' },
    { id: 'msg3', from: 'Equipo Master', fromEmail: 'master@synergy.com', subject: 'Nuevas directrices de campaña de invierno', date: subDays(new Date(), 5), status: 'Leído' },
];

const mockTasks: Task[] = [
    { id: 'task1', description: 'Contactar cliente para renovar contrato', source: 'CRM', dueDate: new Date(), priority: 'Alta' },
    { id: 'task2', description: 'Completar curso de formación de nuevo producto', source: 'RRHH', dueDate: subDays(new Date(), -7), priority: 'Media' },
    { id: 'task3', description: 'Enviar reporte de ventas semanal', source: 'Equipo Master', dueDate: subDays(new Date(), -2), priority: 'Alta' },
    { id: 'task4', description: 'Actualizar firma de correo electrónico', source: 'Soporte Técnico', dueDate: subDays(new Date(), -10), priority: 'Baja' },
];


const tourSteps: TourStep[] = [
    {
        selector: '#profile-card',
        title: 'Tu Perfil',
        content: 'Aquí puedes ver y actualizar tus datos personales como nombre, email, teléfono y tu idioma preferido. También puedes cambiar tu foto de perfil haciendo clic en el icono de la cámara.',
        placement: 'right'
    },
    {
        selector: '#security-card',
        title: 'Seguridad de la Cuenta',
        content: 'En esta sección puedes cambiar tu contraseña de acceso. Recuerda usar una contraseña segura.',
        placement: 'right'
    },
    {
        selector: '#messages-card',
        title: 'Mensajería Interna',
        content: 'Este es tu buzón de entrada. Aquí verás los mensajes de otros usuarios o equipos. Puedes responder haciendo clic en un mensaje o enviar uno nuevo.',
        placement: 'left'
    },
    {
        selector: '#tasks-card',
        title: 'Gestor de Tareas',
        content: 'Consulta tus tareas pendientes, su fecha límite y prioridad. Las tareas pueden ser asignadas por tus managers, por el sistema automáticamente o creadas por ti mismo.',
        placement: 'left'
    },
];

export default function PerfilPage() {
    const router = useRouter();
    const { toast } = useToast();

    const [userData, setUserData] = React.useState({
        nombre: "Juan",
        apellidos: "", // Missing
        telefono: "600000000",
        email: "", // Missing
        fechaAlta: "2023-01-15",
        role: "Master",
        avatar: "https://placehold.co/128x128.png",
    });

    const [isMessageDialogOpen, setIsMessageDialogOpen] = React.useState(false);
    const [isTaskDialogOpen, setIsTaskDialogOpen] = React.useState(false);
    const [messageDialogProps, setMessageDialogProps] = React.useState<Omit<MessageDialogProps, 'open' | 'onOpenChange'>>({});
    const [isTourOpen, setIsTourOpen] = React.useState(false);

    const profileForm = useForm<ProfileFormValues>({
        resolver: zodResolver(profileSchema),
        defaultValues: {
            nombre: userData.nombre,
            apellidos: userData.apellidos,
            telefono: userData.telefono,
            email: userData.email,
        }
    });

     const passwordForm = useForm<PasswordFormValues>({
        resolver: zodResolver(passwordSchema),
        defaultValues: {
            currentPassword: "",
            newPassword: "",
            confirmPassword: "",
        }
    });

    const [messageSortConfig, setMessageSortConfig] = React.useState<{ key: keyof Message; direction: SortDirection } | null>(null);
    const [taskSortConfig, setTaskSortConfig] = React.useState<{ key: keyof Task; direction: SortDirection } | null>(null);

    const watchedProfileValues = profileForm.watch();
    const isProfileIncomplete = Object.values(watchedProfileValues).some(value => value === "");
    const [highlight, setHighlight] = React.useState(false);
    
    const handleHighlight = () => {
        setHighlight(true);
        setTimeout(() => setHighlight(false), 2000); // Highlight for 2 seconds
    }

    const onProfileSubmit = (data: ProfileFormValues) => {
        setUserData(prev => ({...prev, ...data}));
        toast({ title: "Perfil Actualizado", description: "Tus datos personales han sido guardados."});
    };

    const onPasswordSubmit = (data: PasswordFormValues) => {
        console.log("Changing password...", data);
        toast({ title: "Contraseña Actualizada", description: "Tu contraseña ha sido cambiada con éxito."});
        passwordForm.reset();
    };
    
    const getPriorityBadge = (priority: string) => {
        switch(priority) {
            case 'Alta': return 'destructive';
            case 'Media': return 'secondary';
            case 'Baja': return 'outline';
            default: return 'default';
        }
    }

    const sortedMessages = React.useMemo(() => {
        let sortableItems = [...mockMessages];
        if (messageSortConfig !== null) {
            sortableItems.sort((a, b) => {
                if (a[messageSortConfig.key] < b[messageSortConfig.key]) {
                    return messageSortConfig.direction === 'ascending' ? -1 : 1;
                }
                if (a[messageSortConfig.key] > b[messageSortConfig.key]) {
                    return messageSortConfig.direction === 'ascending' ? 1 : -1;
                }
                return 0;
            });
        }
        return sortableItems;
    }, [messageSortConfig]);

    const sortedTasks = React.useMemo(() => {
        let sortableItems = [...mockTasks];
        if (taskSortConfig !== null) {
            sortableItems.sort((a, b) => {
                if (a[taskSortConfig.key] < b[taskSortConfig.key]) {
                    return taskSortConfig.direction === 'ascending' ? -1 : 1;
                }
                if (a[taskSortConfig.key] > b[taskSortConfig.key]) {
                    return taskSortConfig.direction === 'ascending' ? 1 : -1;
                }
                return 0;
            });
        }
        return sortableItems;
    }, [taskSortConfig]);

    const requestSort = <T extends Message | Task>(key: keyof T, type: 'message' | 'task') => {
        let config, setConfig;
        if (type === 'message') {
            config = messageSortConfig;
            setConfig = setMessageSortConfig;
        } else {
            config = taskSortConfig;
            setConfig = setTaskSortConfig;
        }
        
        let direction: SortDirection = 'ascending';
        if (config && config.key === key && config.direction === 'ascending') {
            direction = 'descending';
        }
        setConfig({ key: key as any, direction });
    };

    const getSortIndicator = (key: keyof Message | keyof Task, type: 'message' | 'task') => {
        const config = type === 'message' ? messageSortConfig : taskSortConfig;
        if (!config || config.key !== key) {
            return <ArrowUpDown className="ml-2 h-4 w-4 opacity-30" />;
        }
        return config.direction === 'ascending' ? 
            <ArrowUpDown className="ml-2 h-4 w-4 transform rotate-180" /> : 
            <ArrowUpDown className="ml-2 h-4 w-4" />;
    };

    const handleNewMessage = () => {
        setMessageDialogProps({}); // Clear any previous props
        setIsMessageDialogOpen(true);
    };

    const handleReply = (message: Message) => {
        setMessageDialogProps({
            initialTo: [message.fromEmail],
            initialSubject: `RE: ${message.subject}`,
        });
        setIsMessageDialogOpen(true);
    }

  return (
    <>
    <div className="flex-1 space-y-6 p-4 md:p-8">
         <div className="flex items-center justify-between">
            <div>
                <h1 className="text-3xl font-bold">Mi Perfil</h1>
                <p className="text-muted-foreground">Gestiona tu información personal, seguridad y tareas.</p>
            </div>
            <Button variant="outline" onClick={() => setIsTourOpen(true)}>
                <Map className="mr-2 h-4 w-4" />
                Hacer un Tour
            </Button>
        </div>
        {isProfileIncomplete && (
            <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>¡Perfil Incompleto!</AlertTitle>
                <AlertDescription className="flex justify-between items-center">
                    <span>Faltan algunos de tus datos personales. Por favor, complétalos para asegurar que tu cuenta está al día.</span>
                    <Button variant="outline" size="sm" onClick={handleHighlight}>
                        <Pointer className="mr-2 h-4 w-4" />
                        Mostrarme qué falta
                    </Button>
                </AlertDescription>
            </Alert>
        )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 space-y-6">
            <Card id="profile-card">
                <CardHeader className="items-center text-center">
                     <div className="relative">
                        <Avatar className="w-32 h-32 text-4xl">
                            <AvatarImage src={userData.avatar} alt="Foto de perfil" data-ai-hint="profile photo" />
                            <AvatarFallback>{userData.nombre.charAt(0)}</AvatarFallback>
                        </Avatar>
                        <Button size="icon" className="absolute bottom-1 right-1 rounded-full">
                            <Camera className="h-5 w-5"/>
                            <span className="sr-only">Cambiar foto</span>
                        </Button>
                    </div>
                    <CardTitle className="text-2xl pt-2">{watchedProfileValues.nombre || "Usuario"} {watchedProfileValues.apellidos}</CardTitle>
                    <div className="text-sm text-muted-foreground">
                        <Badge>{userData.role}</Badge>
                    </div>
                </CardHeader>
                <CardContent>
                    <Form {...profileForm}>
                        <form onSubmit={profileForm.handleSubmit(onProfileSubmit)} className="space-y-4">
                            <FormField control={profileForm.control} name="nombre" render={({ field }) => ( <FormItem><FormLabel>Nombre</FormLabel><FormControl><Input {...field} className={cn(highlight && field.value === "" && "ring-2 ring-destructive")} /></FormControl><FormMessage /></FormItem> )}/>
                            <FormField control={profileForm.control} name="apellidos" render={({ field }) => ( <FormItem><FormLabel>Apellidos</FormLabel><FormControl><Input {...field} className={cn(highlight && field.value === "" && "ring-2 ring-destructive")} /></FormControl><FormMessage /></FormItem> )}/>
                            <FormField control={profileForm.control} name="telefono" render={({ field }) => ( <FormItem><FormLabel>Teléfono</FormLabel><FormControl><Input {...field} className={cn(highlight && field.value === "" && "ring-2 ring-destructive")} /></FormControl><FormMessage /></FormItem> )}/>
                            <FormField control={profileForm.control} name="email" render={({ field }) => ( <FormItem><FormLabel>Email</FormLabel><FormControl><Input {...field} className={cn(highlight && field.value === "" && "ring-2 ring-destructive")} /></FormControl><FormMessage /></FormItem> )}/>
                             <div className="space-y-1">
                                <Label htmlFor="fechaAlta">Fecha de alta</Label>
                                <Input id="fechaAlta" value={new Date(userData.fechaAlta).toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' })} readOnly disabled />
                            </div>
                            <div className="flex justify-end pt-2">
                                <Button type="submit">Guardar Cambios</Button>
                            </div>
                        </form>
                    </Form>
                </CardContent>
            </Card>
             <Card id="security-card">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2"><Lock className="h-5 w-5"/>Seguridad y Contraseña</CardTitle>
                </CardHeader>
                <CardContent>
                     <Form {...passwordForm}>
                        <form onSubmit={passwordForm.handleSubmit(onPasswordSubmit)} className="space-y-4">
                             <FormField control={passwordForm.control} name="currentPassword" render={({ field }) => ( <FormItem><FormLabel>Contraseña Actual</FormLabel><FormControl><Input type="password" {...field} /></FormControl><FormMessage /></FormItem> )}/>
                             <FormField control={passwordForm.control} name="newPassword" render={({ field }) => ( <FormItem><FormLabel>Nueva Contraseña</FormLabel><FormControl><Input type="password" {...field} /></FormControl><FormMessage /></FormItem> )}/>
                             <FormField control={passwordForm.control} name="confirmPassword" render={({ field }) => ( <FormItem><FormLabel>Confirmar Nueva Contraseña</FormLabel><FormControl><Input type="password" {...field} /></FormControl><FormMessage /></FormItem> )}/>
                            <div className="flex justify-end pt-2">
                                <Button type="submit">Guardar Nueva Contraseña</Button>
                            </div>
                        </form>
                    </Form>
                </CardContent>
            </Card>
        </div>

        <div className="lg:col-span-2 space-y-6">
            <Card id="messages-card">
                <CardHeader className="flex flex-row items-center justify-between p-4">
                    <div className="space-y-1">
                        <CardTitle className="flex items-center gap-2"><MessageSquare className="h-5 w-5" />Mensajes Recientes</CardTitle>
                        <CardDescription>
                            Tus últimas conversaciones y notificaciones.
                        </CardDescription>
                    </div>
                    <Button size="sm" onClick={handleNewMessage}>
                        <Send className="mr-2 h-4 w-4"/>
                        Enviar Nuevo
                    </Button>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow className="bg-gradient-to-r from-primary to-chart-1 text-white">
                                <TableHead className="text-white rounded-tl-lg"><Button variant="ghost" className="text-white hover:text-white hover:bg-transparent p-0" onClick={() => requestSort<Message>('from', 'message')}>De{getSortIndicator('from', 'message')}</Button></TableHead>
                                <TableHead className="text-white"><Button variant="ghost" className="text-white hover:text-white hover:bg-transparent p-0" onClick={() => requestSort<Message>('subject', 'message')}>Asunto{getSortIndicator('subject', 'message')}</Button></TableHead>
                                <TableHead className="text-white"><Button variant="ghost" className="text-white hover:text-white hover:bg-transparent p-0" onClick={() => requestSort<Message>('date', 'message')}>Fecha{getSortIndicator('date', 'message')}</Button></TableHead>
                                <TableHead className="text-white text-center rounded-tr-lg"><Button variant="ghost" className="text-white hover:text-white hover:bg-transparent p-0" onClick={() => requestSort<Message>('status', 'message')}>Estado{getSortIndicator('status', 'message')}</Button></TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {sortedMessages.map(msg => (
                                <TableRow key={msg.id} className={cn(msg.status === 'No leído' && 'font-bold', "cursor-pointer")} onClick={() => handleReply(msg)}>
                                    <TableCell>{msg.from}</TableCell>
                                    <TableCell>{msg.subject}</TableCell>
                                    <TableCell>{format(msg.date, 'dd/MM/yyyy')}</TableCell>
                                    <TableCell className="text-center">
                                         <Badge variant={msg.status === 'No leído' ? 'default' : 'outline'}>{msg.status}</Badge>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>

            <Card id="tasks-card">
                <CardHeader className="flex flex-row items-center justify-between p-4">
                    <div className="space-y-1">
                        <CardTitle className="flex items-center gap-2"><ListChecks className="h-5 w-5" />Tareas Pendientes</CardTitle>
                        <CardDescription>
                            Tareas asignadas desde el CRM, RRHH o por tu manager.
                        </CardDescription>
                    </div>
                     <Button size="sm" onClick={() => setIsTaskDialogOpen(true)}>
                        <PlusCircle className="mr-2 h-4 w-4"/>
                        Nueva Tarea
                    </Button>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow className="bg-gradient-to-r from-primary to-chart-1 text-white">
                                <TableHead className="text-white rounded-tl-lg"><Button variant="ghost" className="text-white hover:text-white hover:bg-transparent p-0" onClick={() => requestSort<Task>('description', 'task')}>Tarea{getSortIndicator('description', 'task')}</Button></TableHead>
                                <TableHead className="text-white"><Button variant="ghost" className="text-white hover:text-white hover:bg-transparent p-0" onClick={() => requestSort<Task>('source', 'task')}>Origen{getSortIndicator('source', 'task')}</Button></TableHead>
                                <TableHead className="text-white"><Button variant="ghost" className="text-white hover:text-white hover:bg-transparent p-0" onClick={() => requestSort<Task>('dueDate', 'task')}>Fecha Límite{getSortIndicator('dueDate', 'task')}</Button></TableHead>
                                <TableHead className="text-center text-white"><Button variant="ghost" className="text-white hover:text-white hover:bg-transparent p-0" onClick={() => requestSort<Task>('priority', 'task')}>Prioridad{getSortIndicator('priority', 'task')}</Button></TableHead>
                                <TableHead className="text-right text-white rounded-tr-lg">Acciones</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {sortedTasks.map(task => (
                                <TableRow key={task.id}>
                                    <TableCell className="font-medium">{task.description}</TableCell>
                                    <TableCell>{task.source}</TableCell>
                                    <TableCell>{format(task.dueDate, 'dd/MM/yyyy')}</TableCell>
                                    <TableCell className="text-center">
                                         <Badge variant={getPriorityBadge(task.priority) as any}>{task.priority}</Badge>
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <Button variant="ghost" size="icon">
                                            <Check className="h-4 w-4 text-green-600" />
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
      </div>
    </div>
    <MessageCreationDialog 
        open={isMessageDialogOpen}
        onOpenChange={setIsMessageDialogOpen}
        {...messageDialogProps}
    />
    <TaskCreationDialog open={isTaskDialogOpen} onOpenChange={setIsTaskDialogOpen} />
    <Tour steps={tourSteps} isOpen={isTourOpen} onOpenChange={setIsTourOpen} />
    </>
  );
}
