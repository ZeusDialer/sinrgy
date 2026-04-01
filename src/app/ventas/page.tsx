"use client";

import * as React from "react";
import { Search, ShoppingCart, MessageSquare, Calculator, FileText, Link, Bot, Loader2, Sparkles, Mail, CheckCircle, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { SimulationDialog } from "@/components/simulation-dialog";
import { MessageCreationDialog } from "@/components/message-creation-dialog";
import { getCustomerDataFromZeus } from "@/ai/flows/zeus-flow";
import { useForm, FormProvider } from "react-hook-form";
import { Separator } from "@/components/ui/separator";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { createClient } from "@/services/clientes";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Textarea } from "@/components/ui/textarea";


// Mock data (en un caso real, vendría de un servicio)
import type { Campaign, CampaignField } from "@/app/gestion/campanas/page";

const initialCampaigns: Campaign[] = [
    { id: 'camp-1', name: 'Campaña Verano Luz y Gas', type: 'Energía', fields: [ { label: 'Nombre Cliente', vicidialField: 'first_name', required: true }, { label: 'DNI/CIF', vicidialField: 'vendor_lead_code', required: true, validationType: 'dni_cif' }, { label: 'CUPS Luz', required: true, validationType: 'cups' }, { label: 'CUPS Gas', required: false }, { label: 'Email', vicidialField: 'email', required: true, validationType: 'email' } ], status: 'Activa', invoicingType: 'recurring', companyId: 'comp-1', clientDescription: "", createClientProfile: true },
    { id: 'camp-2', name: 'Campaña Ahorro Telefonía', type: 'Telefonía', fields: [ { label: 'Nombre Cliente', vicidialField: 'first_name', required: true }, { label: 'Operador Actual', required: false }], status: 'Activa', invoicingType: 'recurring', companyId: 'comp-1', clientDescription: "", createClientProfile: true },
    { id: 'camp-3', name: 'Formulario de Cliente Externo', type: 'URL Externa (iframe)', fields: [], status: 'Activa', externalUrl: 'https://synergy-form.example.com/lead-capture', urlParams: [{paramName: 'lead_id', vicidialField: 'lead_id'}, {paramName: 'phone', vicidialField: 'phone_number'}], invoicingType: 'none', companyId: 'comp-1', clientDescription: "", createClientProfile: false },
    { id: 'camp-4', name: 'Venta de Merchandising', type: 'TPV Virtual', fields: [], status: 'Activa', invoicingType: 'single', companyId: 'comp-1', clientDescription: "", createClientProfile: false }
];

const productCatalog = [
    { id: 'prod-01', name: 'Chaqueta Corporativa', price: 49.99, stock: 50, image: 'https://picsum.photos/id/10/200/200', dataAiHint: "jacket", termsOfUse: "Las devoluciones de este producto solo se aceptan en los primeros 15 días con el embalaje original." },
    { id: 'prod-02', name: 'Zapatillas Deportivas', price: 79.99, stock: 30, image: 'https://picsum.photos/id/20/200/200', dataAiHint: "shoes", termsOfUse: "Garantía de 2 años por defectos de fabricación." },
    { id: 'prod-03', name: 'Gorra Synergy', price: 19.99, stock: 100, image: 'https://picsum.photos/id/30/200/200', dataAiHint: "hat", termsOfUse: "" },
];

export type CartItem = typeof productCatalog[0] & { quantity: number };

// --- Componente para el TPV Virtual ---
function TpvVirtualView({ campaign }: { campaign: Campaign }) {
    const [cart, setCart] = React.useState<CartItem[]>([]);
    const [searchTerm, setSearchTerm] = React.useState("");

    const addToCart = (product: typeof productCatalog[0]) => {
        setCart(prev => {
            const existingItem = prev.find(item => item.id === product.id);
            if (existingItem) {
                return prev.map(item => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item);
            }
            return [...prev, { ...product, quantity: 1 }];
        });
    };

    const cartTotal = cart.reduce((total, item) => total + item.price * item.quantity, 0);

    const filteredProducts = productCatalog.filter(p => p.name.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const termsInCart = cart.filter(item => item.termsOfUse).map(item => ({name: item.name, terms: item.termsOfUse}));

    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2"><ShoppingCart /> {campaign.name}</CardTitle>
                <CardDescription>Terminal Punto de Venta para productos físicos.</CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="md:col-span-2">
                    <div className="flex items-center gap-2 mb-4">
                         <Search className="h-5 w-5 text-muted-foreground"/>
                         <Input placeholder="Buscar producto..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                        {filteredProducts.map(product => (
                            <Card key={product.id} className="cursor-pointer hover:border-primary" onClick={() => addToCart(product)}>
                                <CardContent className="p-2 flex flex-col items-center justify-center">
                                    <img src={product.image} alt={product.name} data-ai-hint={product.dataAiHint} className="w-24 h-24 object-cover rounded-md mb-2" />
                                    <p className="text-sm font-medium text-center">{product.name}</p>
                                    <p className="text-xs text-muted-foreground">{product.price.toFixed(2)} €</p>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                </div>
                <div className="flex flex-col">
                     <h3 className="text-lg font-semibold mb-2">Carrito</h3>
                     <div className="border rounded-lg p-4 space-y-2 flex-grow">
                        {cart.length === 0 ? (
                            <p className="text-sm text-muted-foreground text-center pt-10">El carrito está vacío.</p>
                        ) : (
                             <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Producto</TableHead>
                                        <TableHead>Cant.</TableHead>
                                        <TableHead className="text-right">Total</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {cart.map(item => (
                                        <TableRow key={item.id}>
                                            <TableCell className="font-medium text-sm p-2">{item.name}</TableCell>
                                            <TableCell className="p-2">{item.quantity}</TableCell>
                                            <TableCell className="text-right p-2">{(item.price * item.quantity).toFixed(2)}€</TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        )}
                     </div>
                     <Separator className="my-4"/>
                     <div className="flex justify-between font-bold text-lg">
                        <span>TOTAL</span>
                        <span>{cartTotal.toFixed(2)} €</span>
                     </div>
                     <Button className="w-full mt-4" disabled={cart.length === 0}>Crear Pedido</Button>
                      {termsInCart.length > 0 && (
                        <div className="mt-4">
                             <h4 className="text-sm font-semibold mb-2">Condiciones de Uso Aplicables:</h4>
                             <Textarea
                                readOnly
                                value={termsInCart.map(t => `Producto: ${t.name}\nCondiciones: ${t.terms}`).join('\n\n')}
                                className="text-xs h-32 bg-muted/50"
                             />
                        </div>
                    )}
                </div>
            </CardContent>
        </Card>
    )
}


// --- Componente para el formulario dinámico de Synergy ---
function SynergyForm({ campaign, formMethods }: { campaign: Campaign, formMethods: any }) {
    const { toast } = useToast();
    const [isAccessDialogOpen, setIsAccessDialogOpen] = React.useState(false);
    const [lastSaleInfo, setLastSaleInfo] = React.useState<{ name: string; accessLink: string } | null>(null);

    const onSubmit = async (data: any) => {
        console.log('Synergy Form Data:', data);
        
        if (campaign.createClientProfile) {
             // 1. Crear el cliente automáticamente
            const clientData = {
                name: data["Nombre Cliente"] || data["Nombre Titular"] || "Cliente",
                contact: data["Nombre Cliente"] || data["Nombre Titular"] || "Contacto",
                email: data["Email"] || "",
                phone: data["Teléfono"] || data["Teléfono de Contacto"] || ""
            };
            
            try {
                const newClient = await createClient(clientData);
                console.log("Cliente creado automáticamente:", newClient);
                
                // 2. Simular generación de enlace de acceso
                const accessLink = `https://synergy.hub/cliente/acceso?token=${btoa(newClient.email)}`;

                setLastSaleInfo({ name: newClient.name, accessLink });
                setIsAccessDialogOpen(true);
                formMethods.reset();

            } catch (error) {
                toast({
                    variant: "destructive",
                    title: "Error al crear cliente",
                    description: "No se pudo registrar el cliente automáticamente."
                });
            }
        } else {
            toast({
                title: "Venta Registrada",
                description: `La venta para la campaña "${campaign.name}" ha sido guardada.`
            });
            formMethods.reset();
        }
    };
    
    return (
        <FormProvider {...formMethods}>
            <form onSubmit={formMethods.handleSubmit(onSubmit)} className="space-y-4">
                <Card>
                    <CardHeader>
                        <CardTitle>{campaign.name}</CardTitle>
                        <CardDescription>Rellena los campos para registrar la venta.</CardDescription>
                    </CardHeader>
                    <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {campaign.fields.map((field: CampaignField) => (
                             <div key={field.label}>
                                <Label htmlFor={field.label}>{field.label} {field.required && <span className="text-destructive">*</span>}</Label>
                                <Input id={field.label} {...formMethods.register(field.label, { required: field.required })} />
                             </div>
                        ))}
                    </CardContent>
                </Card>
                 <div className="flex justify-end">
                    <Button type="submit">
                        <FileText className="mr-2 h-4 w-4" />
                        Registrar Venta
                    </Button>
                </div>
            </form>

            <AlertDialog open={isAccessDialogOpen} onOpenChange={setIsAccessDialogOpen}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle className="flex items-center gap-2">
                           <CheckCircle className="h-6 w-6 text-green-600"/> Cliente y Venta Registrados
                        </AlertDialogTitle>
                        <AlertDialogDescription>
                            La venta para <strong>{lastSaleInfo?.name}</strong> ha sido guardada y se ha creado el cliente. Ahora puedes enviar el acceso a su portal.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <div className="py-4">
                        <p className="text-sm font-semibold">Enlace de acceso al portal:</p>
                        <div className="p-2 mt-2 font-mono text-xs rounded-md bg-muted text-muted-foreground overflow-x-auto">
                            {lastSaleInfo?.accessLink}
                        </div>
                    </div>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cerrar</AlertDialogCancel>
                        <Button variant="outline" onClick={() => toast({ title: 'Simulación', description: 'Enviando enlace por WhatsApp...' })}>
                            <MessageSquare className="mr-2 h-4 w-4"/> Enviar por WhatsApp
                        </Button>
                        <Button onClick={() => toast({ title: 'Simulación', description: 'Enviando enlace por Email...' })}>
                            <Mail className="mr-2 h-4 w-4"/> Enviar por Email
                        </Button>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </FormProvider>
    );
}

// --- Componente para el iframe externo ---
function ExternalUrlForm({ campaign }: { campaign: Campaign }) {
    const generateFinalUrl = () => {
        if (!campaign.externalUrl || !campaign.urlParams) return campaign.externalUrl || '';
        const params = new URLSearchParams();
        campaign.urlParams.forEach(p => {
            if (p.paramName && p.vicidialField) {
                params.append(p.paramName, `--A--${p.vicidialField}--B--`);
            }
        });
        const queryString = params.toString();
        return `${campaign.externalUrl}${queryString ? `?${queryString}` : ''}`;
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2"><Link className="h-5 w-5"/>{campaign.name}</CardTitle>
                <CardDescription>Utiliza el formulario del proveedor integrado a continuación.</CardDescription>
            </CardHeader>
            <CardContent>
                <iframe
                    src={generateFinalUrl()}
                    className="w-full h-[60vh] border rounded-md"
                    title={campaign.name}
                ></iframe>
            </CardContent>
        </Card>
    );
}

export default function VentasPage() {
    const { toast } = useToast();
    const [campaigns] = React.useState(initialCampaigns.filter(c => c.status === 'Activa'));
    const [selectedCampaign, setSelectedCampaign] = React.useState<Campaign | null>(campaigns[0] || null);
    const [isSimDialogOpen, setIsSimDialogOpen] = React.useState(false);
    const [isMsgDialogOpen, setIsMsgDialogOpen] = React.useState(false);
    const [isZeusLoading, setIsZeusLoading] = React.useState(false);
    const [zeusPhone, setZeusPhone] = React.useState("");
    const [customerInfo, setCustomerInfo] = React.useState<any>(null); // To store fetched customer data


    const formMethods = useForm();
    
    const handleSyncZeus = async () => {
        if (!zeusPhone) {
            toast({ variant: 'destructive', title: 'Error', description: 'Introduce un número de teléfono para buscar.' });
            return;
        }
        setIsZeusLoading(true);
        setCustomerInfo(null);
        try {
            const customerData = await getCustomerDataFromZeus({ phoneNumber: zeusPhone });
            if (customerData.found && selectedCampaign?.fields) {
                setCustomerInfo(customerData); // Store all data
                selectedCampaign.fields.forEach(field => {
                    const vicidialKey = field.vicidialField as keyof typeof customerData;
                    if (vicidialKey && customerData[vicidialKey]) {
                        formMethods.setValue(field.label, customerData[vicidialKey]);
                    }
                });
                toast({ title: 'Datos Sincronizados', description: 'Los datos del cliente se han cargado en el formulario.' });
            } else {
                 toast({ variant: 'destructive', title: 'No Encontrado', description: 'No se encontraron datos para este teléfono.' });
            }
        } catch (error) {
             toast({ variant: 'destructive', title: 'Error de Red', description: 'No se pudo conectar con el servidor de Zeus.' });
        } finally {
            setIsZeusLoading(false);
        }
    }
    
    const renderCampaignContent = () => {
        if (!selectedCampaign) return null;

        switch(selectedCampaign.type) {
            case 'TPV Virtual':
                return <TpvVirtualView campaign={selectedCampaign} />;
            case 'URL Externa (iframe)':
                return <ExternalUrlForm campaign={selectedCampaign} />;
            default: // Energía, Telefonía, Genérica...
                return <SynergyForm campaign={selectedCampaign} formMethods={formMethods} />;
        }
    }

    const canSyncWithZeus = selectedCampaign && selectedCampaign.type !== 'URL Externa (iframe)' && selectedCampaign.type !== 'TPV Virtual';


    return (
        <>
            <div className="flex-1 space-y-6 p-4 md:p-8">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between">
                        <div>
                            <CardTitle>Plataforma de Ventas Unificada</CardTitle>
                            <CardDescription>Selecciona una campaña para mostrar su interfaz de venta específica.</CardDescription>
                        </div>
                        <div className="flex items-center gap-2">
                            <Button variant="outline" onClick={() => setIsMsgDialogOpen(true)}>
                                <MessageSquare className="mr-2 h-4 w-4" />
                                Mensajería
                            </Button>
                            <Button variant="outline" onClick={() => setIsSimDialogOpen(true)}>
                                <Calculator className="mr-2 h-4 w-4"/>
                                Simulador
                            </Button>
                        </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <Label htmlFor="campaign-select">Campaña Activa</Label>
                                <Select
                                    value={selectedCampaign?.id}
                                    onValueChange={(id) => {
                                        setSelectedCampaign(campaigns.find(c => c.id === id) || null);
                                        formMethods.reset();
                                        setCustomerInfo(null);
                                    }}
                                >
                                    <SelectTrigger id="campaign-select">
                                        <SelectValue placeholder="Selecciona una campaña..." />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {campaigns.map(c => (
                                            <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                            
                                <div className="flex items-end gap-2">
                                    <div className="flex-1">
                                        <Label htmlFor="zeus-sync">Sincronizar desde Zeus</Label>
                                        <Input id="zeus-sync" placeholder="Nº de teléfono del lead..." value={zeusPhone} onChange={(e) => setZeusPhone(e.target.value)} disabled={!canSyncWithZeus} />
                                    </div>
                                    <Button onClick={handleSyncZeus} disabled={isZeusLoading || !canSyncWithZeus}>
                                        {isZeusLoading ? <Loader2 className="h-4 w-4 animate-spin"/> : <Bot className="h-4 w-4" />}
                                    </Button>
                                </div>
                            
                        </div>
                         {customerInfo && (
                            <Alert>
                                <Info className="h-4 w-4" />
                                <AlertTitle>Información del Cliente Recuperada</AlertTitle>
                                <AlertDescription>
                                    Cliente: <strong>{customerInfo.firstName} {customerInfo.lastName}</strong>. DNI/CIF: <strong>{customerInfo.dni}</strong>.
                                    {/* Aquí se podrían mostrar más datos como contratos previos, etc. */}
                                </AlertDescription>
                            </Alert>
                        )}
                    </CardContent>
                </Card>
                
                {selectedCampaign && (
                    <div className="mt-6">
                       {renderCampaignContent()}
                    </div>
                )}
            </div>
            <SimulationDialog open={isSimDialogOpen} onOpenChange={setIsSimDialogOpen} />
            <MessageCreationDialog open={isMsgDialogOpen} onOpenChange={setIsMsgDialogOpen} />
        </>
    );
}
