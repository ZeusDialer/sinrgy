
"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { format } from "date-fns";
import { MicOff, PlusCircle, Trash2, Loader2, AlertCircle, Map, Megaphone, ArrowUpDown } from "lucide-react";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useToast } from "@/hooks/use-toast";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { addPhoneNumberToDNC } from "@/ai/flows/dnc-flow";
import { useAuth } from "@/context/auth-context";
import { Tour, TourStep } from "@/components/ui/tour";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";

const dncSchema = z.object({
  phoneNumbers: z.string().min(1, "Debes introducir al menos un número de teléfono."),
  campaignId: z.string().min(1, "Debes seleccionar una campaña."),
});

type DNCFormValues = z.infer<typeof dncSchema>;

type DNCRecord = {
  phoneNumber: string;
  campaignId: string;
  campaignName: string;
  addedDate: Date;
  addedBy: string;
};

type DNCRecordKey = keyof DNCRecord;

const mockCampaigns = [
    { id: 'camp-1', name: 'Campaña Verano Luz y Gas' },
    { id: 'camp-2', name: 'Campaña Ahorro Telefonía' },
    { id: 'camp-3', name: 'Campaña Pymes Septiembre' },
    { id: 'SYSTEM_INTERNAL', name: 'Lista DNC Global (SYSTEM_INTERNAL)' },
];

const initialDNCList: DNCRecord[] = [
    { phoneNumber: "911234567", campaignId: 'SYSTEM_INTERNAL', campaignName: 'Lista DNC Global', addedDate: new Date("2024-08-15T10:30:00"), addedBy: "Master User" },
    { phoneNumber: "666777888", campaignId: 'camp-1', campaignName: 'Campaña Verano Luz y Gas', addedDate: new Date("2024-08-14T15:00:00"), addedBy: "Coordinador" },
];

const tourSteps: TourStep[] = [
    {
        selector: '#dnc-title',
        title: 'Gestión DNC (No Llamar)',
        content: 'Esta herramienta te permite añadir números de teléfono a una lista de exclusión para una campaña específica o para todo el sistema.',
    },
    {
        selector: '#dnc-alert',
        title: '¡Acción Importante!',
        content: 'Si seleccionas la lista "Global", el número será bloqueado para TODAS las campañas. Usa esta opción con precaución.',
        placement: 'bottom'
    },
    {
        selector: '#dnc-add-card',
        title: 'Añadir Teléfonos',
        content: 'Primero selecciona la campaña que quieres afectar. Luego, pega aquí todos los números que quieras bloquear en esa campaña. Puedes añadirlos uno por línea, o separados por comas o punto y coma.',
        placement: 'right',
    },
    {
        selector: '#dnc-history-card',
        title: 'Historial de Adiciones',
        content: 'En esta tabla puedes ver un registro de los últimos números que se han añadido a las listas DNC, a qué campaña pertenecen, quién los añadió y cuándo.',
        placement: 'left',
    },
];

export default function DNCPage() {
    const { toast } = useToast();
    const { user } = useAuth();
    const [dncList, setDncList] = React.useState<DNCRecord[]>(initialDNCList);
    const [isSubmitting, setIsSubmitting] = React.useState(false);
    const [isTourOpen, setIsTourOpen] = React.useState(false);
    const [sortConfig, setSortConfig] = React.useState<{ key: DNCRecordKey; direction: 'ascending' | 'descending' } | null>(null);

    const sortedDncList = React.useMemo(() => {
        let sortableItems = [...dncList];
        if (sortConfig !== null) {
          sortableItems.sort((a, b) => {
            if (a[sortConfig.key] < b[sortConfig.key]) {
              return sortConfig.direction === 'ascending' ? -1 : 1;
            }
            if (a[sortConfig.key] > b[sortConfig.key]) {
              return sortConfig.direction === 'ascending' ? 1 : -1;
            }
            return 0;
          });
        }
        return sortableItems;
    }, [dncList, sortConfig]);

    const requestSort = (key: DNCRecordKey) => {
        let direction: 'ascending' | 'descending' = 'ascending';
        if (sortConfig && sortConfig.key === key && sortConfig.direction === 'ascending') {
          direction = 'descending';
        }
        setSortConfig({ key, direction });
    };

    const form = useForm<DNCFormValues>({
        resolver: zodResolver(dncSchema),
        defaultValues: {
            phoneNumbers: "",
            campaignId: "",
        },
    });

    const onSubmit = async (data: DNCFormValues) => {
        setIsSubmitting(true);
        const numbers = data.phoneNumbers.split(/[\n,;]+/).map(num => num.trim()).filter(Boolean);

        if (numbers.length === 0) {
            form.setError("phoneNumbers", { message: "No se encontraron números válidos." });
            setIsSubmitting(false);
            return;
        }

        const selectedCampaign = mockCampaigns.find(c => c.id === data.campaignId);
        if (!selectedCampaign) {
            form.setError("campaignId", { message: "Campaña no válida." });
            setIsSubmitting(false);
            return;
        }

        const promises = numbers.map(phone => addPhoneNumberToDNC({ phoneNumber: phone, campaignId: data.campaignId }));
        
        try {
            const results = await Promise.allSettled(promises);
            let successCount = 0;
            let errorCount = 0;
            const newEntries: DNCRecord[] = [];
            const errors: string[] = [];

            results.forEach((result, index) => {
                if (result.status === 'fulfilled' && result.value.success) {
                    successCount++;
                    newEntries.push({
                        phoneNumber: numbers[index],
                        campaignId: data.campaignId,
                        campaignName: selectedCampaign.name,
                        addedDate: new Date(),
                        addedBy: user?.name || 'Sistema',
                    });
                } else {
                    errorCount++;
                    const reason = result.status === 'rejected' ? result.reason.message : (result.value as any).message;
                    errors.push(`${numbers[index]}: ${reason}`);
                }
            });

            if (successCount > 0) {
                setDncList(prev => [...newEntries, ...prev]);
                toast({
                    title: "Operación Completada",
                    description: `${successCount} número(s) añadido(s) a la lista DNC de la campaña "${selectedCampaign.name}".`,
                });
            }

            if (errorCount > 0) {
                toast({
                    variant: "destructive",
                    title: `Fallaron ${errorCount} número(s)`,
                    description: (
                        <div className="text-xs">
                           <p>No se pudieron añadir los siguientes números:</p>
                           <ul className="list-disc pl-4 mt-2">
                               {errors.slice(0, 5).map(e => <li key={e}>{e}</li>)}
                           </ul>
                           {errors.length > 5 && <p>y {errors.length - 5} más...</p>}
                        </div>
                    ),
                });
            }

            form.reset();

        } catch (error) {
             toast({
                variant: "destructive",
                title: "Error Inesperado",
                description: "Ocurrió un error al procesar la solicitud.",
            });
        } finally {
            setIsSubmitting(false);
        }
    };


    return (
        <>
        <div className="flex-1 space-y-6 p-4 md:p-8">
            <div className="flex items-center justify-between">
                <div id="dnc-title">
                    <h1 className="text-3xl font-bold">Gestión de Lista No Llamar (DNC)</h1>
                    <p className="text-muted-foreground">
                        Añade números de teléfono a la lista de exclusión de una campaña específica o a la lista global.
                    </p>
                </div>
                 <Button variant="outline" onClick={() => setIsTourOpen(true)}>
                    <Map className="mr-2 h-4 w-4" />
                    Hacer un Tour
                </Button>
            </div>
            
            <Alert id="dnc-alert">
                <MicOff className="h-4 w-4" />
                <AlertTitle>¡Atención!</AlertTitle>
                <AlertDescription>
                   Los números añadidos a una campaña solo se bloquearán en esa campaña. Para bloquear un número en **todas** las campañas, selecciona la "Lista DNC Global".
                </AlertDescription>
            </Alert>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card id="dnc-add-card">
                    <CardHeader>
                        <CardTitle>Añadir Teléfonos a DNC</CardTitle>
                        <CardDescription>
                            Selecciona una campaña y pega los números de teléfono (uno por línea, o separados por comas o punto y coma).
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Form {...form}>
                            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                               <FormField
                                    control={form.control}
                                    name="campaignId"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Campaña a la que aplicar el bloqueo</FormLabel>
                                            <Select onValueChange={field.onChange} value={field.value}>
                                                <FormControl>
                                                    <SelectTrigger>
                                                        <SelectValue placeholder="Selecciona una campaña..." />
                                                    </SelectTrigger>
                                                </FormControl>
                                                <SelectContent>
                                                    {mockCampaigns.map(c => (
                                                        <SelectItem key={c.id} value={c.id}>
                                                            <span className={c.id === 'SYSTEM_INTERNAL' ? 'font-bold text-destructive' : ''}>
                                                                {c.name}
                                                            </span>
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={form.control}
                                    name="phoneNumbers"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel htmlFor="phone-numbers">Números de Teléfono</FormLabel>
                                            <FormControl>
                                                <Textarea
                                                    id="phone-numbers"
                                                    rows={8}
                                                    placeholder="911234567\n600111222, 934567890"
                                                    {...field}
                                                />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <div className="flex justify-end">
                                    <Button type="submit" disabled={isSubmitting}>
                                        {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin"/>}
                                        Añadir a DNC
                                    </Button>
                                </div>
                            </form>
                        </Form>
                    </CardContent>
                </Card>

                <Card id="dnc-history-card">
                     <CardHeader>
                        <CardTitle>Historial de Adiciones Recientes</CardTitle>
                        <CardDescription>
                            Últimos números añadidos a las listas DNC desde esta interfaz.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow className="bg-gradient-to-r from-primary to-chart-1 text-white">
                                    <TableHead className="text-white rounded-tl-lg"><Button variant="ghost" className="text-white hover:text-white hover:bg-transparent p-2" onClick={() => requestSort('phoneNumber')}>Teléfono <ArrowUpDown className="ml-2 h-4 w-4" /></Button></TableHead>
                                    <TableHead className="text-white"><Button variant="ghost" className="text-white hover:text-white hover:bg-transparent p-2" onClick={() => requestSort('campaignName')}>Campaña <ArrowUpDown className="ml-2 h-4 w-4" /></Button></TableHead>
                                    <TableHead className="text-white"><Button variant="ghost" className="text-white hover:text-white hover:bg-transparent p-2" onClick={() => requestSort('addedDate')}>Fecha <ArrowUpDown className="ml-2 h-4 w-4" /></Button></TableHead>
                                    <TableHead className="text-white rounded-tr-lg"><Button variant="ghost" className="text-white hover:text-white hover:bg-transparent p-2" onClick={() => requestSort('addedBy')}>Añadido por <ArrowUpDown className="ml-2 h-4 w-4" /></Button></TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {sortedDncList.slice(0, 10).map((record, index) => (
                                    <TableRow key={`${record.phoneNumber}-${index}`}>
                                        <TableCell className="font-mono">{record.phoneNumber}</TableCell>
                                        <TableCell>
                                            <Badge variant={record.campaignId === 'SYSTEM_INTERNAL' ? 'destructive' : 'secondary'}>
                                                <Megaphone className="mr-1 h-3 w-3" />
                                                {record.campaignName}
                                            </Badge>
                                        </TableCell>
                                        <TableCell>{format(record.addedDate, "dd/MM/yyyy HH:mm")}</TableCell>
                                        <TableCell>{record.addedBy}</TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>
            </div>
        </div>
        <Tour steps={tourSteps} isOpen={isTourOpen} onOpenChange={setIsTourOpen} />
        </>
    );
}
