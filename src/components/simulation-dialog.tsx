"use client";

import { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from '@/components/ui/separator';
import { SimulationEmailDialog } from '@/components/simulation-email-dialog';
import { useAuth } from '@/context/auth-context';
import { getGenderForName } from '@/ai/flows/gender-flow';
import { Loader2 } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from './ui/dialog';
import { ScrollArea } from './ui/scroll-area';
import { useToast } from '@/hooks/use-toast';

interface SimulationDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
}

export function SimulationDialog({ open, onOpenChange }: SimulationDialogProps) {
    const { user } = useAuth();
    const { toast } = useToast();
    const [activeTab, setActiveTab] = useState('luz');
    const [clientName, setClientName] = useState('');
    const [clientPhone, setClientPhone] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    // State for Luz
    const [potenciaActual, setPotenciaActual] = useState('4.6');
    const [consumoActual, setConsumoActual] = useState('250');
    const [precioPotenciaActual, setPrecioPotenciaActual] = useState('0.1042');
    const [precioEnergiaActual, setPrecioEnergiaActual] = useState('0.135');
    const [diasFacturacion, setDiasFacturacion] = useState('30');
    const [ivaActual, setIvaActual] = useState('10');
    const [potenciaPropuesta, setPotenciaPropuesta] = useState('4.6');
    const [precioPotenciaPropuesta, setPrecioPotenciaPropuesta] = useState('0.095');
    const [precioEnergiaPropuesta, setPrecioEnergiaPropuesta] = useState('0.12');

    // State for Gas
    const [consumoGasActual, setConsumoGasActual] = useState('600');
    const [diasFacturacionGas, setDiasFacturacionGas] = useState('30');
    const [terminoFijoActual, setTerminoFijoActual] = useState('9.52');
    const [precioEnergiaGasActual, setPrecioEnergiaGasActual] = useState('0.075');
    const [ivaGasActual, setIvaGasActual] = useState('10');
    const [terminoFijoPropuesta, setTerminoFijoPropuesta] = useState('8.50');
    const [precioEnergiaGasPropuesta, setPrecioEnergiaGasPropuesta] = useState('0.068');

    // State for Telefonía
    const [cuotaMensualActual, setCuotaMensualActual] = useState('20.00');
    const [datosExtraActual, setDatosExtraActual] = useState('2');
    const [smsExtraActual, setSmsExtraActual] = useState('20');
    const [otrosServiciosActual, setOtrosServiciosActual] = useState('3.00');
    const [ivaTelefoniaActual, setIvaTelefoniaActual] = useState('21');
    const [cuotaMensualPropuesta, setCuotaMensualPropuesta] = useState('18.00');
    const [otrosServiciosPropuesta, setOtrosServiciosPropuesta] = useState('0.00');


    const [resultado, setResultado] = useState({
        totalActual: "0.00",
        totalPropuesta: "0.00",
        ahorro: "0.00",
        ahorroAnual: "0.00",
        porcentajeAhorro: "0.00",
    });

    const [isEmailDialogOpen, setIsEmailDialogOpen] = useState(false);
    const [emailBody, setEmailBody] = useState("");


    const handleCalculate = async () => {
        setIsLoading(true);
        let totalActual = 0;
        let totalPropuesta = 0;

        if (activeTab === 'luz') {
            const pPotenciaActual = parseFloat(potenciaActual);
            const pConsumoActual = parseFloat(consumoActual);
            const pPrecioPotenciaActual = parseFloat(precioPotenciaActual);
            const pPrecioEnergiaActual = parseFloat(precioEnergiaActual);
            const pDiasFacturacion = parseInt(diasFacturacion, 10);
            const pIva = parseFloat(ivaActual) / 100;

            const costePotenciaAct = pPotenciaActual * pPrecioPotenciaActual * pDiasFacturacion;
            const costeEnergiaAct = pConsumoActual * pPrecioEnergiaActual;
            const subtotalAct = costePotenciaAct + costeEnergiaAct;
            totalActual = subtotalAct * (1 + pIva);

            const pPotenciaPropuesta = parseFloat(potenciaPropuesta);
            const pPrecioPotenciaPropuesta = parseFloat(precioPotenciaPropuesta);
            const pPrecioEnergiaPropuesta = parseFloat(precioEnergiaPropuesta);
            
            const costePotenciaProp = pPotenciaPropuesta * pPrecioPotenciaPropuesta * pDiasFacturacion;
            const costeEnergiaProp = pConsumoActual * pPrecioEnergiaPropuesta; // Using same consumption
            const subtotalProp = costePotenciaProp + costeEnergiaProp;
            totalPropuesta = subtotalProp * (1 + pIva);
        } else if (activeTab === 'gas') {
            const pConsumoGas = parseFloat(consumoGasActual);
            const pTerminoFijoAct = parseFloat(terminoFijoActual);
            const pPrecioEnergiaGasAct = parseFloat(precioEnergiaGasActual);
            const pIvaGas = parseFloat(ivaGasActual) / 100;
            
            totalActual = (pTerminoFijoAct + (pConsumoGas * pPrecioEnergiaGasAct)) * (1 + pIvaGas);
            
            const pTerminoFijoProp = parseFloat(terminoFijoPropuesta);
            const pPrecioEnergiaGasProp = parseFloat(precioEnergiaGasPropuesta);
            
            totalPropuesta = (pTerminoFijoProp + (pConsumoGas * pPrecioEnergiaGasProp)) * (1 + pIvaGas);
        } else if (activeTab === 'telefonia') {
            // Simplified calculation for demo purposes
            const pCuotaAct = parseFloat(cuotaMensualActual);
            const pOtrosAct = parseFloat(otrosServiciosActual);
            const pIvaTel = parseFloat(ivaTelefoniaActual) / 100;
            totalActual = (pCuotaAct + pOtrosAct) * (1 + pIvaTel);

            const pCuotaProp = parseFloat(cuotaMensualPropuesta);
            const pOtrosProp = parseFloat(otrosServiciosPropuesta);
            totalPropuesta = (pCuotaProp + pOtrosProp) * (1 + pIvaTel);
        }

        const ahorro = totalActual - totalPropuesta;
        const ahorroAnual = ahorro * 12;
        const porcentajeAhorro = totalActual > 0 ? (ahorro / totalActual) * 100 : 0;
        
        const newResultado = {
            totalActual: totalActual.toFixed(2),
            totalPropuesta: totalPropuesta.toFixed(2),
            ahorro: ahorro.toFixed(2),
            ahorroAnual: ahorroAnual.toFixed(2),
            porcentajeAhorro: porcentajeAhorro.toFixed(2),
        };

        setResultado(newResultado);

        // Get gender for salutation
        let salutation = "Sr./Sra.";
        if (clientName) {
            try {
                const { gender } = await getGenderForName({ name: clientName.split(' ')[0] });
                if (gender === 'masculino') salutation = 'Sr.';
                if (gender === 'femenino') salutation = 'Sra.';
            } catch (error) {
                console.error("Could not determine gender:", error);
            }
        }
        
        generateEmailBody(newResultado, salutation);
        setIsLoading(false);
    }
    
    const generateEmailBody = (currentResult: typeof resultado, salutation: string) => {
        const campaignName = {
            luz: "suministro de Luz",
            gas: "suministro de Gas",
            telefonia: "servicios de Telefonía",
        }[activeTab] || "servicios";

        const body = `
Hola, soy ${user.name}, como hemos comentado ${salutation} ${clientName || '(Nombre del Cliente)'},<br/><br/>

Le adjunto resumen de la propuesta de mejora en su ${campaignName}. Como puede ver, tiene un ahorro anual con nuestra propuesta de <b>${currentResult.ahorroAnual} €</b> sobre el servicio que tenía antes.<br/><br/>

---<br/>
<b>RESUMEN DE LA SIMULACIÓN</b><br/>
<ul>
    <li><b>Coste Factura Actual:</b> ${currentResult.totalActual} € / mes</li>
    <li><b>Coste con Nuestra Propuesta:</b> ${currentResult.totalPropuesta} € / mes</li>
    <li><b>Ahorro Mensual Estimado:</b> ${currentResult.ahorro} € (${currentResult.porcentajeAhorro}%)</li>
    <li><b>AHORRO ANUAL ESTIMADO:</b> <b>${currentResult.ahorroAnual} €</b></li>
</ul>
---<br/><br/>

Estos datos muestran el potencial de ahorro que podría conseguir con nuestras tarifas y gestionar el alta es completamente gratuito, ya que quien nos paga a nosotros es directamente la compañía.<br/><br/>

Si tiene alguna pregunta, no dude en consultarme. Desde ahora voy a ser tu nuevo asesor y estoy aquí para ahorrarle mucho dinero ofertándole las mejores tarifas del mercado en cada momento.<br/><br/>

<a href="#" style="background-color: #1a73e8; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; display: inline-block; margin-top: 15px;">Agendar Llamada</a><br/><br/>

Un saludo,<br/>
${user.name}<br/>
Synergy Sales Hub
        `;
        setEmailBody(body);
    }

    const handleSendEmail = () => {
        setIsEmailDialogOpen(true);
    }

    const handleSendWhatsApp = () => {
        if (!clientPhone) {
            toast({
                variant: 'destructive',
                title: 'Teléfono no especificado',
                description: 'Por favor, introduce el número de teléfono del cliente para enviar por WhatsApp.',
            });
            return;
        }

        const campaignName = {
            luz: "suministro de Luz",
            gas: "suministro de Gas",
            telefonia: "servicios de Telefonía",
        }[activeTab] || "servicios";

        const text = `Hola ${clientName || 'cliente'}, soy ${user.name} de Synergy Sales Hub.\n\nComo hemos hablado, te envío el resumen de la propuesta para tu ${campaignName}:\n\n*Factura Actual:* ${resultado.totalActual} €/mes\n*Nuestra Propuesta:* ${resultado.totalPropuesta} €/mes\n*Ahorro Mensual:* ${resultado.ahorro} €\n*AHORRO ANUAL:* *${resultado.ahorroAnual} €*\n\n¡Estoy a tu disposición para cualquier duda!`;
        
        const whatsappUrl = `https://wa.me/${clientPhone}?text=${encodeURIComponent(text)}`;
        window.open(whatsappUrl, '_blank');
    }


  return (
    <>
    <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-7xl">
            <DialogHeader>
                <DialogTitle>Simulador Comparativo de Facturas</DialogTitle>
                <DialogDescription>
                    Compara la factura actual de tu cliente con nuestra propuesta y muéstrale el ahorro.
                </DialogDescription>
            </DialogHeader>
            <ScrollArea className='h-[80vh]'>
                <div className="flex-1 space-y-6 p-4 md:p-8">
                     <Card className="mb-6">
                        <CardContent className="p-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <Label htmlFor="client-name">Nombre del Cliente</Label>
                                <Input 
                                    id="client-name" 
                                    placeholder="Ej: Ana García" 
                                    value={clientName} 
                                    onChange={(e) => setClientName(e.target.value)}
                                />
                            </div>
                            <div>
                                <Label htmlFor="client-phone">Teléfono del Cliente (para WhatsApp)</Label>
                                <Input 
                                    id="client-phone" 
                                    placeholder="Ej: 34600112233" 
                                    value={clientPhone} 
                                    onChange={(e) => setClientPhone(e.target.value)}
                                />
                            </div>
                        </CardContent>
                    </Card>
                    
                    <Tabs defaultValue="luz" className="w-full" onValueChange={setActiveTab}>
                        <TabsList className="grid w-full grid-cols-3 md:max-w-md">
                            <TabsTrigger value="luz">Luz</TabsTrigger>
                            <TabsTrigger value="gas">Gas</TabsTrigger>
                            <TabsTrigger value="telefonia">Telefonía</TabsTrigger>
                        </TabsList>
                        <TabsContent value="luz">
                            <Card>
                                <CardHeader>
                                    <CardTitle>Factura de Luz</CardTitle>
                                    <CardDescription>Introduce los datos para simular el coste.</CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-6">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                        {/* Current Bill Section */}
                                        <div className="space-y-4">
                                            <h3 className="text-lg font-semibold text-center">Factura Actual del Cliente</h3>
                                            <div className="grid grid-cols-2 gap-4">
                                                <div>
                                                    <Label htmlFor="potencia-actual">Potencia Contratada (kW)</Label>
                                                    <Input id="potencia-actual" type="number" placeholder="4.6" value={potenciaActual} onChange={(e) => setPotenciaActual(e.target.value)} />
                                                </div>
                                                <div>
                                                    <Label htmlFor="consumo-actual">Consumo Mensual (kWh)</Label>
                                                    <Input id="consumo-actual" type="number" placeholder="250" value={consumoActual} onChange={(e) => setConsumoActual(e.target.value)} />
                                                </div>
                                            </div>
                                            <div className="grid grid-cols-2 gap-4">
                                                <div>
                                                    <Label htmlFor="precio-potencia-actual">Precio Potencia (€/kW/día)</Label>
                                                    <Input id="precio-potencia-actual" type="number" placeholder="0.1042" value={precioPotenciaActual} onChange={(e) => setPrecioPotenciaActual(e.target.value)} />
                                                </div>
                                                <div>
                                                    <Label htmlFor="precio-energia-actual">Precio Energía (€/kWh)</Label>
                                                    <Input id="precio-energia-actual" type="number" placeholder="0.135" value={precioEnergiaActual} onChange={(e) => setPrecioEnergiaActual(e.target.value)} />
                                                </div>
                                            </div>
                                            <div className="grid grid-cols-2 gap-4">
                                                <div>
                                                    <Label htmlFor="dias-facturacion">Días de Facturación</Label>
                                                    <Input id="dias-facturacion" type="number" placeholder="30" value={diasFacturacion} onChange={(e) => setDiasFacturacion(e.target.value)} />
                                                </div>
                                                <div>
                                                    <Label htmlFor="iva-actual">IVA Aplicado</Label>
                                                    <Select value={ivaActual} onValueChange={setIvaActual}>
                                                        <SelectTrigger id="iva-actual">
                                                            <SelectValue placeholder="Selecciona IVA" />
                                                        </SelectTrigger>
                                                        <SelectContent>
                                                            <SelectItem value="21">21%</SelectItem>
                                                            <SelectItem value="10">10%</SelectItem>
                                                        </SelectContent>
                                                    </Select>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Our Proposal Section */}
                                        <div className="space-y-4">
                                            <h3 className="text-lg font-semibold text-center">Nuestra Propuesta</h3>
                                            <div className="grid grid-cols-2 gap-4">
                                                <div>
                                                    <Label htmlFor="potencia-propuesta">Potencia Contratada (kW)</Label>
                                                    <Input id="potencia-propuesta" type="number" placeholder="4.6" className="border-primary" value={potenciaPropuesta} onChange={(e) => setPotenciaPropuesta(e.target.value)} />
                                                </div>
                                                <div>
                                                    <Label htmlFor="consumo-propuesta">Consumo Mensual (kWh)</Label>
                                                    <Input id="consumo-propuesta" type="number" placeholder="250" readOnly className="bg-muted" value={consumoActual} />
                                                </div>
                                            </div>
                                            <div className="grid grid-cols-2 gap-4">
                                                <div>
                                                    <Label htmlFor="precio-potencia-propuesta">Precio Potencia (€/kW/día)</Label>
                                                    <Input id="precio-potencia-propuesta" type="number" placeholder="0.095" className="border-primary" value={precioPotenciaPropuesta} onChange={(e) => setPrecioPotenciaPropuesta(e.target.value)} />
                                                </div>
                                                <div>
                                                    <Label htmlFor="precio-energia-propuesta">Precio Energía (€/kWh)</Label>
                                                    <Input id="precio-energia-propuesta" type="number" placeholder="0.12" className="border-primary" value={precioEnergiaPropuesta} onChange={(e) => setPrecioEnergiaPropuesta(e.target.value)} />
                                                </div>
                                            </div>
                                            <div>
                                                <Label htmlFor="dias-facturacion-propuesta">Días de Facturación</Label>
                                                <Input id="dias-facturacion-propuesta" type="number" placeholder="30" readOnly className="bg-muted" value={diasFacturacion} />
                                            </div>
                                        </div>
                                    </div>
                                    
                                    <Separator />

                                    {/* Results Section */}
                                    <div className="space-y-4 pt-4">
                                        <div className="flex justify-center">
                                            <Button onClick={handleCalculate} disabled={isLoading}>
                                                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                                Calcular Ahorro
                                            </Button>
                                        </div>
                                        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-center">
                                            <Card>
                                                <CardHeader>
                                                    <CardTitle>Total Factura Actual</CardTitle>
                                                </CardHeader>
                                                <CardContent>
                                                    <p className="text-2xl font-bold">€{resultado.totalActual}</p>
                                                </CardContent>
                                            </Card>
                                            <Card className="border-green-500 bg-green-50 dark:bg-green-900/20">
                                                <CardHeader>
                                                    <CardTitle className="text-green-700 dark:text-green-400">Ahorro Mensual</CardTitle>
                                                </CardHeader>
                                                <CardContent>
                                                    <p className="text-2xl font-bold text-green-600 dark:text-green-400">€{resultado.ahorro}</p>
                                                    <p className="text-sm text-green-500">({resultado.porcentajeAhorro}%)</p>
                                                </CardContent>
                                            </Card>
                                            <Card className="border-primary bg-primary/10 dark:bg-primary/20">
                                                <CardHeader>
                                                    <CardTitle className="text-primary">Ahorro Anual</CardTitle>
                                                </CardHeader>
                                                <CardContent>
                                                    <p className="text-2xl font-bold text-primary">€{resultado.ahorroAnual}</p>
                                                </CardContent>
                                            </Card>
                                            <Card>
                                                <CardHeader>
                                                    <CardTitle>Total con Propuesta</CardTitle>
                                                </CardHeader>
                                                <CardContent>
                                                    <p className="text-2xl font-bold">€{resultado.totalPropuesta}</p>
                                                </CardContent>
                                            </Card>
                                        </div>
                                        <div className="flex justify-end gap-2 pt-4">
                                            <Button variant="outline" onClick={handleSendWhatsApp} disabled={resultado.ahorro === "0.00" || isLoading}>Enviar por WhatsApp</Button>
                                            <Button variant="outline" onClick={handleSendEmail} disabled={resultado.ahorro === "0.00" || isLoading}>Enviar por Email</Button>
                                            <Button variant="secondary" disabled={resultado.ahorro === "0.00" || isLoading}>Descargar PDF</Button>
                                        </div>
                                    </div>

                                </CardContent>
                            </Card>
                        </TabsContent>
                        <TabsContent value="gas">
                           <p>Contenido Gas...</p>
                        </TabsContent>
                        <TabsContent value="telefonia">
                            <p>Contenido Telefonía...</p>
                        </TabsContent>
                    </Tabs>
                </div>
            </ScrollArea>
        </DialogContent>
    </Dialog>
    <SimulationEmailDialog 
        open={isEmailDialogOpen}
        onOpenChange={setIsEmailDialogOpen}
        initialBody={emailBody}
        initialSubject={`Propuesta de Ahorro para tu factura de ${activeTab}`}
    />
    </>
  );
}
