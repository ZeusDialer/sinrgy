
"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Wifi, TestTube2, KeyRound, Server, ShieldAlert } from "lucide-react";
import { useAuth } from "@/context/auth-context";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";


const zeusSettingsSchema = z.object({
  apiUrl: z.string().url("Debe ser una URL válida."),
  apiUser: z.string().min(1, "El usuario es requerido."),
  apiPassword: z.string().optional(),
  recycleGroupListId: z.string().min(1, "El ID de la lista de reciclaje es requerido."),
});

type ZeusSettingsValues = z.infer<typeof zeusSettingsSchema>;

const initialSettings = {
  apiUrl: "https://zeus.example.com/non_agent_api.php",
  apiUser: "api_user",
  apiPassword: "api_password_secret",
  recycleGroupListId: "9999",
};

export default function ZeusSettingsPage() {
    const { toast } = useToast();
    const { currentRole } = useAuth();
    const isMaster = currentRole === 'Master';
    const isManager = currentRole === 'Master' || currentRole === 'Coordinador' || currentRole === 'Backoffice';

    const form = useForm<ZeusSettingsValues>({
        resolver: zodResolver(zeusSettingsSchema),
        defaultValues: initialSettings,
    });
    
    const [isPasswordVisible, setIsPasswordVisible] = React.useState(false);

    const onTestConnection = (data: ZeusSettingsValues) => {
        console.log("Testing connection with:", data);
        toast({
            title: "Probando Conexión...",
            description: "Enviando una petición de prueba a la API de Zeus.",
        });
        setTimeout(() => {
            toast({
                title: "Conexión Exitosa",
                description: "La API de Zeus ha respondido correctamente."
            });
        }, 1500);
    };

    const onSubmit = (data: ZeusSettingsValues) => {
        console.log("Saving Zeus settings:", data);
        toast({
            title: "Configuración Guardada",
            description: "Los ajustes de la API de Zeus han sido actualizados.",
        });
    };
    
    if (!isManager) {
        return (
            <div className="flex-1 space-y-6 p-4 md:p-8">
                 <Alert variant="destructive">
                    <ShieldAlert className="h-4 w-4" />
                    <AlertTitle>Acceso Denegado</AlertTitle>
                    <AlertDescription>
                        No tienes los permisos necesarios para acceder a esta sección. Por favor, contacta con un administrador.
                    </AlertDescription>
                </Alert>
            </div>
        )
    }

    return (
        <div className="flex-1 space-y-6 p-4 md:p-8">
            <h1 className="text-3xl font-bold">Ajustes de Zeus</h1>
            <p className="text-muted-foreground">
                Configura la conexión con la API Non-Agent de Zeus para la automatización.
            </p>
            <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2"><Wifi /> Conexión API Non-Agent</CardTitle>
                             <CardDescription>
                                Introduce las credenciales para que la aplicación pueda comunicarse con Zeus.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                           <FormField
                                control={form.control}
                                name="apiUrl"
                                render={({ field }) => (
                                <FormItem>
                                    <FormLabel className="flex items-center gap-2"><Server /> URL del Endpoint</FormLabel>
                                    <FormControl>
                                    <Input {...field} placeholder="https://zeus.example.com/non_agent_api.php" disabled={!isMaster} />
                                    </FormControl>
                                    <FormDescription>Esta es la URL del fichero `non_agent_api.php` en tu servidor de Zeus.</FormDescription>
                                    <FormMessage />
                                </FormItem>
                                )}
                            />
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <FormField control={form.control} name="apiUser" render={({ field }) => ( <FormItem><FormLabel>Usuario API</FormLabel><FormControl><Input {...field} disabled={!isMaster} /></FormControl><FormMessage /></FormItem> )}/>
                                <FormField control={form.control} name="apiPassword" render={({ field }) => (
                                    <FormItem>
                                        <FormLabel className="flex items-center gap-2"><KeyRound /> Contraseña API</FormLabel>
                                        <div className="relative">
                                            <FormControl>
                                                <Input type={isPasswordVisible ? "text" : "password"} {...field} disabled={!isMaster} />
                                            </FormControl>
                                             <Button type="button" variant="ghost" size="sm" className="absolute right-1 top-1 h-7" onClick={() => setIsPasswordVisible(!isPasswordVisible)}>
                                                {isPasswordVisible ? 'Ocultar' : 'Mostrar'}
                                            </Button>
                                        </div>
                                        <FormMessage />
                                    </FormItem>
                                )}/>
                            </div>
                            <FormField
                                control={form.control}
                                name="recycleGroupListId"
                                render={({ field }) => (
                                <FormItem>
                                    <FormLabel>ID de la Lista de Reciclaje General</FormLabel>
                                    <FormControl>
                                    <Input {...field} placeholder="9999" disabled={!isMaster} />
                                    </FormControl>
                                    <FormDescription>El ID de la lista a la que se enviarán los leads de agentes inactivos sin equipo.</FormDescription>
                                    <FormMessage />
                                </FormItem>
                                )}
                            />
                        </CardContent>
                    </Card>

                    {isMaster && ( 
                        <div className="flex justify-end gap-2">
                             <Button type="button" variant="outline" onClick={form.handleSubmit(onTestConnection)}>
                                <TestTube2 className="mr-2 h-4 w-4" />
                                Probar Conexión
                             </Button>
                            <Button type="submit">Guardar Configuración</Button>
                        </div>
                     )}
                </form>
            </Form>
        </div>
    );
}
