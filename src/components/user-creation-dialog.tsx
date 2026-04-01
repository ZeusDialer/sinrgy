
"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { ScrollArea } from "./ui/scroll-area";
import { Separator } from "./ui/separator";
import { createProviderAgent } from "@/ai/flows/create-provider-agent-flow";
import { Loader2, PlusCircle } from "lucide-react";
import { useAuth } from "@/context/auth-context";
import { createVicidialRecycleList } from "@/ai/flows/vicidial-admin-flow";
import { MultiSelectFilter } from "./ui/multi-select-filter";
import { Card, CardContent } from "@/components/ui/card";


// This should be fetched from an API in a real app
const mockZeusConnections = [
  { id: 'conn-1', clientName: 'Cliente A (Energía)', apiUrl: 'https://zeus.client-a.com/vicidial/non_agent_api.php', apiUser: 'api_user_a', apiPass: 'pass_a', recycleCampaignId: 'RECYCLE_A' },
  { id: 'conn-2', clientName: 'Cliente B (Telefonía)', apiUrl: 'https://zeus.client-b.com/vicidial/non_agent_api.php', apiUser: 'api_user_b', apiPass: 'pass_b', recycleCampaignId: 'RECYCLE_B' },
];

const userSchema = z.object({
  nombre: z.string().min(1, "El nombre es requerido"),
  apellidos: z.string().min(1, "Los apellidos son requeridos"),
  email: z.string().email("Email inválido"),
  telefono: z.string().min(1, "El teléfono es requerido"),
  pais: z.enum([
    "España", "Portugal", "Italia", "Estados Unidos", "Argentina", "Bolivia", 
    "Brasil", "Chile", "Colombia", "Costa Rica", "Cuba", "Ecuador", "El Salvador", 
    "Guatemala", "Honduras", "México", "Nicaragua", "Panamá", "Paraguay", "Perú", 
    "República Dominicana", "Uruguay", "Venezuela", "Puerto Rico"
  ], { required_error: "Debes seleccionar un país." }),
  numeroCuenta: z.string().min(1, "El número de cuenta es requerido"),
  rol: z.enum(["Master", "Coordinador", "Administrador", "Contabilidad", "Comercial Interno", "Comercial Externo", "Cliente", "Proveedor CRM", "Proveedor Synergy", "Backoffice", "Responsable de RRHH", "Reclutador"]),
  acuerdosComerciales: z.array(z.string()).optional(),
  zeusUser: z.string().min(1, "El usuario de Zeus es requerido"),
  zeusExtension: z.string().min(1, "La extensión de Zeus es requerida"),
  zeusConnectionId: z.string().optional(),
}).refine(data => {
    // Make acuerdosComerciales required for these roles
    const requiredRoles = ["Comercial Interno", "Comercial Externo", "Backoffice"];
    if (requiredRoles.includes(data.rol) && (!data.acuerdosComerciales || data.acuerdosComerciales.length === 0)) {
        return false;
    }
    return true;
}, {
    message: "Debes seleccionar al menos un acuerdo comercial para este rol.",
    path: ["acuerdosComerciales"],
});

type UserFormValues = z.infer<typeof userSchema>;

interface UserCreationDialogProps {
  children?: React.ReactNode;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  isPageVersion?: boolean; // New prop
}

// Mock data for products/agreements
const commercialAgreements = [
    { value: "camp-1", label: "Campaña Verano Luz y Gas" },
    { value: "camp-2", label: "Campaña Ahorro Telefonía" },
    { value: "camp-3", label: "Campaña Pymes Septiembre" },
    { value: "camp-4", label: "Venta de Merchandising" },
];

const countries = [
  "España", "Portugal", "Italia", "Estados Unidos", "Argentina", "Bolivia", 
  "Brasil", "Chile", "Colombia", "Costa Rica", "Cuba", "Ecuador", "El Salvador", 
  "Guatemala", "Honduras", "México", "Nicaragua", "Panamá", "Paraguay", "Perú", 
  "República Dominicana", "Uruguay", "Venezuela", "Puerto Rico"
];


export function UserCreationDialog({ children, open, onOpenChange, isPageVersion = false }: UserCreationDialogProps) {
  const { toast } = useToast();
  const { currentRole } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const form = useForm<UserFormValues>({
    resolver: zodResolver(userSchema),
    defaultValues: {
      nombre: "",
      apellidos: "",
      email: "",
      telefono: "",
      numeroCuenta: "",
      rol: currentRole === "Proveedor CRM" ? "Proveedor CRM" : "Comercial Interno",
      acuerdosComerciales: [],
      zeusUser: "",
      zeusExtension: ""
    },
  });
  
  const watchedRole = form.watch("rol");
  const showCampaignsField = ["Comercial Interno", "Comercial Externo", "Backoffice"].includes(watchedRole);
  
  useEffect(() => {
    if(open) {
      form.reset({
        nombre: "",
        apellidos: "",
        email: "",
        telefono: "",
        numeroCuenta: "",
        rol: currentRole === "Proveedor CRM" ? "Proveedor CRM" : "Comercial Interno",
        acuerdosComerciales: [],
        zeusUser: "",
        zeusExtension: ""
      });
    }
  }, [open, currentRole, form]);


  const onSubmit = async (data: UserFormValues) => {
    setIsSubmitting(true);
    console.log("Creating user with data:", data);

    if (currentRole === "Proveedor CRM") {
      const selectedConnection = mockZeusConnections.find(c => c.id === data.zeusConnectionId);
      if (!selectedConnection) {
          toast({ variant: "destructive", title: "Error de Configuración", description: "Por favor, seleccione una conexión de cliente válida." });
          setIsSubmitting(false);
          return;
      }
      try {
        toast({
            title: "Creando agente en Zeus del cliente...",
            description: `Provisionando al agente ${data.zeusUser} en el servidor de ${selectedConnection.clientName}.`,
        });

        const result = await createProviderAgent({
          agentId: data.zeusUser,
          agentName: `${data.nombre} ${data.apellidos}`,
          apiUrl: selectedConnection.apiUrl,
          apiUser: selectedConnection.apiUser,
          apiPass: selectedConnection.apiPass!,
          recycleCampaignId: selectedConnection.recycleCampaignId
        });

        if (!result.success) throw new Error(result.message);
        
         toast({
            title: "Agente de Proveedor Creado",
            description: `El agente ${data.nombre} ha sido creado y provisionado en el servidor Zeus del cliente.`,
        });

      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : "Error desconocido";
        toast({ variant: "destructive", title: "Error en la API de Zeus del Cliente", description: `No se pudo crear el agente en el servidor Zeus: ${errorMessage}` });
        setIsSubmitting(false);
        return;
      }

    } else {
      if (data.rol.includes("Comercial")) {
          try {
              toast({ title: "Creando lista de reciclaje...", description: `Provisionando la lista para el agente ${data.zeusUser} en Vicidial.` });
              const result = await createVicidialRecycleList({ agentId: data.zeusUser, agentName: `${data.nombre} ${data.apellidos}` });
              if (!result.success) throw new Error(result.message);
              toast({ title: "Lista de Reciclaje Creada", description: result.message });
          } catch (error) {
              const errorMessage = error instanceof Error ? error.message : "Error desconocido";
              toast({ variant: "destructive", title: "Error al crear la lista en Vicidial", description: `El usuario ha sido creado, pero no se pudo crear su lista de reciclaje: ${errorMessage}` });
              setIsSubmitting(false);
              return;
          }
      }
      toast({ title: "Usuario Creado", description: `El usuario ${data.nombre} ${data.apellidos} ha sido creado con éxito.` });
    }
    
    setIsSubmitting(false);
    onOpenChange(false);
    form.reset();
  };
  
  const formComponent = (
     <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="grid gap-4 py-4 pr-2">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="nombre"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nombre</FormLabel>
                    <FormControl>
                      <Input placeholder="John" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="apellidos"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Apellidos</FormLabel>
                    <FormControl>
                      <Input placeholder="Doe" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email</FormLabel>
                  <FormControl>
                    <Input type="email" placeholder="m@ejemplo.com" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
               <FormField
                control={form.control}
                name="telefono"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Teléfono</FormLabel>
                    <FormControl>
                      <Input placeholder="+34 600 000 000" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
               <FormField
                control={form.control}
                name="pais"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>País</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Selecciona un país" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <ScrollArea className="h-48">
                          {countries.sort().map(country => (
                              <SelectItem key={country} value={country}>{country}</SelectItem>
                          ))}
                        </ScrollArea>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            
            <FormField
              control={form.control}
              name="rol"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Rol en la empresa</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value} disabled={currentRole==='Proveedor CRM'}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Selecciona un rol" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {currentRole === 'Proveedor CRM' ? (
                        <SelectItem value="Agente Proveedor">Agente Proveedor</SelectItem>
                      ) : (
                        <>
                          <SelectItem value="Master">Master</SelectItem>
                          <SelectItem value="Coordinador">Coordinador</SelectItem>
                          <SelectItem value="Responsable de RRHH">Responsable de RRHH</SelectItem>
                          <SelectItem value="Reclutador">Reclutador</SelectItem>
                          <SelectItem value="Backoffice">Backoffice</SelectItem>
                          <SelectItem value="Proveedor CRM">Proveedor CRM</SelectItem>
                          <SelectItem value="Proveedor Synergy">Proveedor Synergy</SelectItem>
                          <SelectItem value="Comercial Interno">Comercial Interno</SelectItem>
                          <SelectItem value="Comercial Externo">Comercial Externo</SelectItem>
                        </>
                      )}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            {watchedRole !== "Agente Proveedor" && (
              <FormField
                control={form.control}
                name="numeroCuenta"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nº de cuenta (IBAN)</FormLabel>
                    <FormControl>
                      <Input placeholder="ES00 0000 0000 0000 0000 0000" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}

            <Separator />
             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
               <FormField
                control={form.control}
                name="zeusUser"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Usuario Zeus (ID Agente)</FormLabel>
                    <FormControl>
                      <Input placeholder="Ej: 1001" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
               <FormField
                control={form.control}
                name="zeusExtension"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Extensión Telefónica</FormLabel>
                     <FormControl>
                      <Input placeholder="Ej: 1234" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            
            {watchedRole === "Agente Proveedor" && (
                 <FormField
                    control={form.control}
                    name="zeusConnectionId"
                    render={({ field }) => (
                    <FormItem>
                        <FormLabel>Asignar a Cliente/Conexión Zeus</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                            <SelectTrigger>
                            <SelectValue placeholder="Seleccione una conexión..." />
                            </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                            {mockZeusConnections.map(conn => (
                                <SelectItem key={conn.id} value={conn.id!}>{conn.clientName}</SelectItem>
                            ))}
                        </SelectContent>
                        </Select>
                        <FormMessage />
                    </FormItem>
                    )}
                />
            )}

            <Separator />
             {showCampaignsField && (
                <FormField
                    control={form.control}
                    name="acuerdosComerciales"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Acuerdos/Campañas Asignadas</FormLabel>
                        <MultiSelectFilter
                            options={commercialAgreements}
                            selected={field.value || []}
                            onChange={field.onChange}
                            placeholder="Seleccionar campañas..."
                        />
                        <FormMessage />
                        </FormItem>
                    )}
                />
             )}
            <DialogFooter className="pt-4">
              <Button type="button" variant="ghost" onClick={() => onOpenChange(false)} disabled={isSubmitting}>
                Cancelar
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Crear Usuario
              </Button>
            </DialogFooter>
          </form>
        </Form>
  );

  if (isPageVersion) {
    return (
        <Card className="max-w-3xl mx-auto mt-6">
            <CardContent className="pt-6">
                <ScrollArea className="max-h-[75vh] pr-4">
                    {formComponent}
                </ScrollArea>
            </CardContent>
        </Card>
    )
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {children && <DialogTrigger asChild>{children}</DialogTrigger>}
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>Crear Nuevo Usuario</DialogTitle>
          <DialogDescription>
            Rellena los campos para registrar un nuevo usuario en el sistema.
          </DialogDescription>
        </DialogHeader>
        <ScrollArea className="max-h-[70vh] pr-4">
          {formComponent}
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
