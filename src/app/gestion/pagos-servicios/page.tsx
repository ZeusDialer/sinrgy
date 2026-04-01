
"use client";

import * as React from "react";
import { format } from "date-fns";
import { Calendar as CalendarIcon, Filter, Upload, Paperclip, Loader2, Sparkles, AlertCircle, Camera, Check, RefreshCw, BadgeCheck } from "lucide-react";
import type { DateRange } from "react-day-picker";

import { cn } from "@/lib/utils";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { processInvoice, type InvoiceOutput } from "@/ai/flows/invoice-flow";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { Switch } from "@/components/ui/switch";


type ServicePayment = { 
  id: string; 
  provider: string; 
  concept: string; 
  type: string; 
  issueDate: string; 
  dueDate: string; 
  amount: number; 
  status: 'Pagado' | 'Pendiente' | 'Vencido';
  receiptUrl?: string | null;
};

export default function PagosServiciosPage() {
  const { toast } = useToast();
  const [date, setDate] = React.useState<DateRange | undefined>({
    from: new Date(new Date().getFullYear(), new Date().getMonth(), 1),
    to: new Date(),
  });

  const [servicePayments, setServicePayments] = React.useState<ServicePayment[]>([
    { id: '1', provider: 'Empresa Logística Global', concept: 'Envío Pedido #1024', type: 'Transporte', issueDate: '2024-08-05', dueDate: '2024-08-25', amount: 45.50, status: 'Pagado', receiptUrl: 'https://placehold.co/200x283.png' },
    { id: '2', provider: 'Cajas y Embalajes S.L.', concept: 'Material de embalaje', type: 'Material', issueDate: '2024-08-10', dueDate: '2024-09-01', amount: 250.00, status: 'Pendiente', receiptUrl: null },
    { id: '3', provider: 'TeleFibra Pro', concept: 'Conexión Internet Almacén', type: 'Internet', issueDate: '2024-08-01', dueDate: '2024-08-10', amount: 75.00, status: 'Pagado', receiptUrl: null },
    { id: '4', provider: 'Inmobiliaria Naves', concept: 'Alquiler Almacén Agosto', type: 'Alquiler', issueDate: '2024-08-01', dueDate: '2024-08-05', amount: 2100.00, status: 'Pagado', receiptUrl: 'https://placehold.co/200x283.png' },
    { id: '5', provider: 'Software & Cloud, Inc.', concept: 'Suscripción ERP', type: 'Proveedores', issueDate: '2024-08-15', dueDate: '2024-08-30', amount: 250.00, status: 'Pendiente', receiptUrl: null },
  ]);

  const [isDialogOpen, setIsDialogOpen] = React.useState(false);
  const [selectedPayment, setSelectedPayment] = React.useState<ServicePayment | null>(null);
  const [receiptImage, setReceiptImage] = React.useState<string | null>(null);
  const [isLoading, setIsLoading] = React.useState(false);
  const [iaResult, setIaResult] = React.useState<InvoiceOutput | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [markAsPaid, setMarkAsPaid] = React.useState(false);

  const [activeTab, setActiveTab] = React.useState('upload');
  const [hasCameraPermission, setHasCameraPermission] = React.useState<boolean | null>(null);
  const videoRef = React.useRef<HTMLVideoElement>(null);
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const [stream, setStream] = React.useState<MediaStream | null>(null);


  const handleOpenDialog = (payment: ServicePayment) => {
    setSelectedPayment(payment);
    setIsDialogOpen(true);
    setReceiptImage(payment.receiptUrl || null);
    setIaResult(null);
    setError(null);
    setActiveTab('upload');
    setMarkAsPaid(payment.status === 'Pagado');
    setHasCameraPermission(null);
  };
  
  const handleCloseDialog = () => {
    setIsDialogOpen(false);
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
  }

  const processImage = async (dataUri: string) => {
    setReceiptImage(dataUri);
    setIsLoading(true);
    setError(null);
    setIaResult(null);
    try {
      const result = await processInvoice({ photoDataUri: dataUri });
      setIaResult(result);
      if (result) setMarkAsPaid(true); // Default to paid if IA succeeds
    } catch (err) {
      setError("No se pudo procesar la factura. Por favor, inténtalo de nuevo.");
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const dataUri = reader.result as string;
        await processImage(dataUri);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleCapturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
        const video = videoRef.current;
        const canvas = canvasRef.current;
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        const context = canvas.getContext('2d');
        if (context) {
            context.drawImage(video, 0, 0, video.videoWidth, video.videoHeight);
            const dataUri = canvas.toDataURL('image/jpeg');
            processImage(dataUri);
            if (stream) {
                stream.getTracks().forEach(track => track.stop());
                setStream(null);
            }
        }
    }
  };

  React.useEffect(() => {
    const getCameraPermission = async () => {
      if (isDialogOpen && activeTab === 'camera') {
        try {
          const cameraStream = await navigator.mediaDevices.getUserMedia({ video: true });
          setHasCameraPermission(true);
          setStream(cameraStream);
          if (videoRef.current) {
            videoRef.current.srcObject = cameraStream;
          }
        } catch (error) {
          console.error('Error accessing camera:', error);
          setHasCameraPermission(false);
          toast({
            variant: 'destructive',
            title: 'Acceso a la Cámara Denegado',
            description: 'Por favor, activa los permisos de cámara en tu navegador para usar esta función.',
          });
        }
      } else {
        if (stream) {
           stream.getTracks().forEach(track => track.stop());
           setStream(null);
        }
      }
    };
    getCameraPermission();
    
    return () => {
        if (stream) {
            stream.getTracks().forEach(track => track.stop());
        }
    }
  }, [isDialogOpen, activeTab, stream, toast]);

  const handleConfirmData = () => {
    if (iaResult && selectedPayment) {
      const updatedPayments = servicePayments.map(p => {
        if (p.id === selectedPayment.id) {
          return {
            ...p,
            provider: iaResult.provider || p.provider,
            issueDate: iaResult.invoiceDate ? format(new Date(iaResult.invoiceDate), 'yyyy-MM-dd') : p.issueDate,
            amount: iaResult.totalAmount || p.amount,
            receiptUrl: receiptImage,
            status: markAsPaid ? 'Pagado' : p.status,
          };
        }
        return p;
      });
      setServicePayments(updatedPayments);
      toast({
          title: "Registro Actualizado",
          description: "La información del pago se ha guardado correctamente."
      });
    }
    handleCloseDialog();
  }

  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case 'Pagado':
        return 'default';
      case 'Pendiente':
        return 'secondary';
      case 'Vencido':
        return 'destructive';
      default:
        return 'outline';
    }
  };

  return (
    <>
      <div className="flex flex-1 flex-col p-4 md:p-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold">Pago de Servicios</h1>
            <p className="text-muted-foreground">
              Gestiona, digitaliza y archiva los pagos de servicios, proveedores y gastos.
            </p>
          </div>
          <Button>
              <Upload className="mr-2 h-4 w-4" />
              Cargar Factura
          </Button>
        </div>

        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Filter className="h-5 w-5"/>
              <span>Filtros de Búsqueda</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <Label className="text-sm font-medium mb-2 block">Rango de Fechas</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      id="date"
                      variant={"outline"}
                      className={cn(
                        "w-full justify-start text-left font-normal",
                        !date && "text-muted-foreground"
                      )}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {date?.from ? (
                        date.to ? (
                          <>
                            {format(date.from, "LLL dd, y")} -{" "}
                            {format(date.to, "LLL dd, y")}
                          </>
                        ) : (
                          format(date.from, "LLL dd, y")
                        )
                      ) : (
                        <span>Selecciona un rango</span>
                      )}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      initialFocus
                      mode="range"
                      defaultMonth={date?.from}
                      selected={date}
                      onSelect={setDate}
                      numberOfMonths={2}
                    />
                  </PopoverContent>
                </Popover>
              </div>
              <div>
                <Label htmlFor="service-type-select" className="text-sm font-medium mb-2 block">Tipo de Servicio</Label>
                <Select>
                  <SelectTrigger id="service-type-select">
                    <SelectValue placeholder="Todos los tipos" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="todos">Todos los tipos</SelectItem>
                    <SelectItem value="transporte">Transporte</SelectItem>
                    <SelectItem value="material">Material</SelectItem>
                    <SelectItem value="internet">Internet y Telefonía</SelectItem>
                    <SelectItem value="alquiler">Alquiler</SelectItem>
                    <SelectItem value="proveedores">Proveedores</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-end">
                <Button className="w-full">Aplicar Filtros</Button>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader>
            <CardTitle>Listado de Pagos</CardTitle>
            <CardDescription>Aquí aparecerán todos los pagos a servicios y proveedores.</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Proveedor</TableHead>
                  <TableHead>Concepto</TableHead>
                  <TableHead>Tipo</TableHead>
                  <TableHead>Fecha Emisión</TableHead>
                  <TableHead>Fecha Vencimiento</TableHead>
                  <TableHead className="text-right">Importe (€)</TableHead>
                  <TableHead className="text-center">Estado</TableHead>
                  <TableHead className="text-center">Recibo / Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {servicePayments.map((payment) => (
                  <TableRow key={payment.id}>
                    <TableCell className="font-medium">{payment.provider}</TableCell>
                    <TableCell>{payment.concept}</TableCell>
                    <TableCell>
                      <Badge variant="outline">{payment.type}</Badge>
                    </TableCell>
                    <TableCell>{format(new Date(payment.issueDate + 'T00:00:00'), 'dd/MM/yyyy')}</TableCell>
                    <TableCell>{format(new Date(payment.dueDate + 'T00:00:00'), 'dd/MM/yyyy')}</TableCell>
                    <TableCell className={`text-right font-semibold ${payment.amount < 0 ? 'text-green-600' : ''}`}>
                      {payment.amount.toFixed(2)}
                    </TableCell>
                    <TableCell className="text-center">
                      <Badge variant={getStatusBadgeVariant(payment.status) as any}>
                        {payment.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-center">
                        <Button variant="outline" size="sm" onClick={() => handleOpenDialog(payment)}>
                            <Paperclip className="mr-2 h-4 w-4"/>
                            {payment.receiptUrl ? "Ver Recibo" : "Adjuntar"}
                        </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>

      <Dialog open={isDialogOpen} onOpenChange={handleCloseDialog}>
          <DialogContent className="sm:max-w-3xl">
              <DialogHeader>
                  <DialogTitle>Digitalizar Factura de Servicio</DialogTitle>
                  <DialogDescription>
                      Sube una imagen de la factura o usa tu cámara. La IA extraerá los datos para verificar y actualizar el registro.
                  </DialogDescription>
              </DialogHeader>
               <div className="grid grid-cols-1 md:grid-cols-2 gap-6 py-4">
                 <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                    <TabsList className="grid w-full grid-cols-2">
                        <TabsTrigger value="upload">Subir Fichero</TabsTrigger>
                        <TabsTrigger value="camera">Hacer Foto</TabsTrigger>
                    </TabsList>
                    <TabsContent value="upload">
                        <div className="flex flex-col gap-4 items-center justify-center pt-4">
                            <Label htmlFor="receipt-upload" className="w-full aspect-[3/4] border-2 border-dashed rounded-lg flex flex-col items-center justify-center cursor-pointer hover:border-primary bg-muted/20">
                                {receiptImage && activeTab === 'upload' ? (
                                    <img src={receiptImage} alt="Recibo" className="max-h-full max-w-full object-contain rounded-md" data-ai-hint="receipt document" />
                                ) : (
                                    <div className="text-center text-muted-foreground">
                                        <Upload className="h-10 w-10 mx-auto mb-2"/>
                                        <p>Sube o arrastra la factura</p>
                                    </div>
                                )}
                            </Label>
                            <Input id="receipt-upload" type="file" className="hidden" onChange={handleFileChange} accept="image/*"/>
                        </div>
                    </TabsContent>
                    <TabsContent value="camera">
                        <div className="w-full aspect-[3/4] border-2 border-dashed rounded-lg flex flex-col items-center justify-center bg-muted/20 relative overflow-hidden">
                           <canvas ref={canvasRef} className="hidden" />
                            {receiptImage && activeTab === 'camera' ? (
                                <img src={receiptImage} alt="Recibo Capturado" className="max-h-full max-w-full object-contain rounded-md" />
                            ) : (
                                <>
                                    <video ref={videoRef} className={cn("w-full h-full object-cover", { 'hidden': !hasCameraPermission })} autoPlay muted playsInline />
                                    {hasCameraPermission === false && (
                                        <Alert variant="destructive" className="m-4">
                                            <AlertTitle>Acceso a Cámara Denegado</AlertTitle>
                                            <AlertDescription>
                                                Por favor, habilita el permiso en tu navegador para continuar.
                                            </AlertDescription>
                                        </Alert>
                                    )}
                                    {hasCameraPermission === null && !stream && (
                                        <div className="text-center text-muted-foreground">
                                            <Loader2 className="h-10 w-10 mx-auto mb-2 animate-spin"/>
                                            <p>Iniciando cámara...</p>
                                        </div>
                                    )}
                                </>
                            )}
                        </div>
                         <div className="flex justify-center mt-4">
                            {receiptImage && activeTab === 'camera' ? (
                                <Button onClick={() => setReceiptImage(null)}>
                                    <RefreshCw className="mr-2 h-4 w-4"/> Tomar otra vez
                                </Button>
                            ) : (
                                <Button onClick={handleCapturePhoto} disabled={!hasCameraPermission || isLoading}>
                                    <Camera className="mr-2 h-4 w-4"/> Capturar Foto
                                </Button>
                            )}
                        </div>
                    </TabsContent>
                </Tabs>

                  <div className="flex flex-col space-y-4">
                      <h3 className="text-lg font-semibold flex items-center"><Sparkles className="h-5 w-5 mr-2 text-primary" /> Datos Extraídos por IA</h3>
                      {isLoading && (
                          <div className="flex items-center justify-center h-full text-muted-foreground">
                              <Loader2 className="h-8 w-8 animate-spin mr-2"/>
                              <span>Procesando factura...</span>
                          </div>
                      )}
                      {error && (
                        <Alert variant="destructive">
                            <AlertCircle className="h-4 w-4" />
                            <AlertTitle>Error</AlertTitle>
                            <AlertDescription>{error}</AlertDescription>
                        </Alert>
                      )}
                      {iaResult && !isLoading && (
                          <Card>
                              <CardContent className="p-4 space-y-3">
                                  <div className="flex justify-between">
                                      <span className="font-medium text-muted-foreground">Proveedor:</span>
                                      <span className="font-semibold">{iaResult.provider || "N/A"}</span>
                                  </div>
                                  <div className="flex justify-between">
                                      <span className="font-medium text-muted-foreground">Fecha Factura:</span>
                                      <span className="font-semibold">{iaResult.invoiceDate || "N/A"}</span>
                                  </div>
                                  <div className="flex justify-between">
                                      <span className="font-medium text-muted-foreground">Importe Total:</span>
                                      <span className="font-semibold">{iaResult.totalAmount ? `€${iaResult.totalAmount.toFixed(2)}` : "N/A"}</span>
                                  </div>
                                  <div className="flex justify-between">
                                      <span className="font-medium text-muted-foreground">Impuestos (IVA):</span>
                                      <span className="font-semibold">{iaResult.taxAmount ? `€${iaResult.taxAmount.toFixed(2)}` : "N/A"}</span>
                                  </div>
                                  <div className="flex items-center justify-between pt-3 mt-3 border-t">
                                     <Label htmlFor="mark-as-paid" className="font-medium">Registrar como Pagada</Label>
                                     <Switch id="mark-as-paid" checked={markAsPaid} onCheckedChange={setMarkAsPaid} />
                                  </div>
                              </CardContent>
                          </Card>
                      )}
                      {!iaResult && !isLoading && !error && (
                          <div className="flex items-center justify-center h-full text-center text-muted-foreground border-2 border-dashed rounded-lg p-8">
                                <p>Los datos extraídos de la factura aparecerán aquí.</p>
                          </div>
                      )}
                  </div>
              </div>
              <DialogFooter>
                  <Button variant="ghost" onClick={handleCloseDialog}>Cancelar</Button>
                  <Button onClick={handleConfirmData} disabled={!iaResult || isLoading}>
                      {markAsPaid ? <BadgeCheck className="mr-2 h-4 w-4" /> : <Check className="mr-2 h-4 w-4" />}
                      {markAsPaid ? "Confirmar y Marcar como Pagada" : "Confirmar Datos"}
                  </Button>
              </DialogFooter>
          </DialogContent>
      </Dialog>
    </>
  );
}
    
