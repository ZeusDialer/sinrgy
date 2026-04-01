

"use client";

import * as React from "react";
import { format } from "date-fns";
import { Calendar as CalendarIcon, CheckCircle, XCircle, Filter, Users as UsersIcon, FileWarning, Hourglass, Map, ShieldAlert, BookOpen, Star, Percent } from "lucide-react";
import type { DateRange } from "react-day-picker";

import { cn } from "@/lib/utils";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { getUserActivityFromZeus, ZeusActivityOutput } from "@/ai/flows/zeus-flow";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/context/auth-context";
import { Tour, TourStep } from "@/components/ui/tour";
import { useRouter } from "next/navigation";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";


const tourSteps: TourStep[] = [
    {
        selector: '#rrhh-title',
        title: 'Panel de Recursos Humanos',
        content: 'Desde aquí puedes supervisar la actividad de tu equipo, gestionar sus solicitudes de vacaciones o ausencias y tener una visión clara de su rendimiento horario.',
    },
    {
        selector: '#filters-card',
        title: 'Filtros de Búsqueda',
        content: 'Utiliza estos filtros para acotar la información. Puedes seleccionar un comercial específico y definir un rango de fechas para ver sus datos de actividad y solicitudes en ese período.',
        placement: 'bottom',
    },
    {
        selector: '#stats-cards',
        title: 'Indicadores Clave de Actividad',
        content: 'Estas tarjetas te ofrecen un resumen rápido del mes actual: total de horas trabajadas, número de faltas sin justificar y el total de permisos o bajas justificadas.',
        placement: 'bottom',
    },
    {
        selector: '#requests-card',
        title: 'Gestión de Solicitudes',
        content: 'Aquí verás todas las solicitudes de tu equipo. Puedes aprobar o denegar las que estén pendientes, y llevar un registro de todas las peticiones.',
        placement: 'top',
    },
    {
        selector: '#lms-button',
        title: 'Formación Automatizada',
        content: 'Esta es una de las herramientas más potentes. Haz clic aquí para acceder al panel donde podrás crear reglas para asignar cursos automáticamente a los comerciales según su rendimiento.',
        placement: 'bottom'
    },
];


export default function RRHHPage() {
  const { currentRole, user } = useAuth();
  const router = useRouter();
  const [date, setDate] = React.useState<DateRange | undefined>({
    from: new Date(),
    to: undefined,
  });
  const [isTourOpen, setIsTourOpen] = React.useState(false);

  const [activityData, setActivityData] = React.useState<ZeusActivityOutput | null>(null);
  const [isLoading, setIsLoading] = React.useState(true);
  
  const isManager = currentRole === 'Master' || currentRole === 'Coordinador' || currentRole === 'Reclutador';

  React.useEffect(() => {
    const fetchActivity = async () => {
        if (!user?.email) return;
        setIsLoading(true);
        try {
            // Use the master email for the Master role, and the specific user's email for the Comercial role.
            const emailToFetch = currentRole === "Master" ? "master@example.com" : user.email;
            const data = await getUserActivityFromZeus({ userEmail: emailToFetch });
            setActivityData(data);
        } catch (error) {
            console.error("Failed to fetch activity data:", error);
        } finally {
            setIsLoading(false);
        }
    };
    
    if (user) {
        fetchActivity();
    }
  }, [user, currentRole]);

  // Mock data for commercials list (for Master's filter)
  const commercials = [
    { id: "1", name: "Juan Pérez" },
    { id: "2", name: "Ana López" },
    { id: "3", name: "Carlos García" },
  ];

  // Mock data for requests - will be filtered based on role
  const allRequests = [
    { id: "1", commercial: "Ana López", type: "Vacaciones", dates: "15/08 - 20/08", status: "Pendiente" },
    { id: "2", commercial: "Carlos García", type: "Baja Médica", dates: "01/08 - 03/08", status: "Aprobada" },
    { id: "3", commercial: "Juan Pérez", type: "Asuntos Propios", dates: "10/09", status: "Rechazada" },
    { id: "4", commercial: "Juan Pérez", type: "Vacaciones", dates: "22/09 - 25/09", status: "Pendiente" },
  ];
  
  // Mock LMS Stats
  const lmsStats = {
      hours: '12h',
      progress: '85%',
      avgScore: '92%'
  }

  const requests = (isManager) ? allRequests : allRequests.filter(req => req.commercial === user?.name);
  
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
    <>
    <div className="flex flex-1 flex-col p-4 md:p-8">
      <div className="flex items-center justify-between mb-6" id="rrhh-title">
        <div>
            <h1 className="text-3xl font-bold">Recursos Humanos</h1>
            <p className="text-muted-foreground">
                Gestiona horarios, vacaciones, bajas, ausencias y formación del personal.
            </p>
        </div>
         <div className="flex items-center gap-2">
            <Button variant="outline" onClick={() => setIsTourOpen(true)}>
                <Map className="mr-2 h-4 w-4" />
                Hacer un Tour
            </Button>
             <Button id="lms-button" onClick={() => router.push('/recursos-humanos/lms/automatizacion')}>
                <BookOpen className="mr-2 h-4 w-4" />
                Formación Automatizada
            </Button>
        </div>
      </div>
      
      {/* Filters Section */}
        <Card className="mb-6" id="filters-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Filter className="h-5 w-5"/>
              <span>Filtros de Búsqueda</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label htmlFor="comercial-select" className="text-sm font-medium mb-2 block">Comercial</label>
                <Select>
                  <SelectTrigger id="comercial-select">
                    <SelectValue placeholder="Todos los comerciales" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="todos">Todos los comerciales</SelectItem>
                    {commercials.map((commercial) => (
                      <SelectItem key={commercial.id} value={commercial.id}>{commercial.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-sm font-medium mb-2 block">Rango de Fechas</label>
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
              <div className="flex items-end">
                <Button className="w-full">Aplicar Filtros</Button>
              </div>
            </div>
          </CardContent>
        </Card>

      {/* Stats Cards */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 mb-6" id="stats-cards">
          <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Horas Trabajadas (Mes)</CardTitle>
                <Hourglass className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                  {isLoading ? <Skeleton className="h-8 w-24" /> : (
                    <div className="text-2xl font-bold">{activityData?.workedHours?.month ?? 'N/A'}h</div>
                  )}
              </CardContent>
          </Card>
          <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Faltas No Justificadas (Mes)</CardTitle>
                <FileWarning className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                  {isLoading ? <Skeleton className="h-8 w-12" /> : (
                    <div className="text-2xl font-bold text-destructive">{activityData?.absences?.unjustified ?? 'N/A'}</div>
                  )}
              </CardContent>
          </Card>
           <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Bajas / Permisos (Mes)</CardTitle>
                <UsersIcon className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                  {isLoading ? <Skeleton className="h-8 w-12" /> : (
                    <div className="text-2xl font-bold">{activityData?.absences?.justified ?? 'N/A'}</div>
                  )}
              </CardContent>
          </Card>
           <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Horas Formación (LMS)</CardTitle>
                <BookOpen className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                  <div className="text-2xl font-bold">{lmsStats.hours}</div>
              </CardContent>
          </Card>
           <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Progreso Medio (LMS)</CardTitle>
                <Star className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                  <div className="text-2xl font-bold">{lmsStats.progress}</div>
              </CardContent>
          </Card>
           <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Nota Media (LMS)</CardTitle>
                <Percent className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                  <div className="text-2xl font-bold">{lmsStats.avgScore}</div>
              </CardContent>
          </Card>
      </div>

      <Card id="requests-card">
          <CardHeader>
            <CardTitle>Gestión de Solicitudes</CardTitle>
            <CardDescription>
                Gestiona las solicitudes pendientes de tu equipo.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
                <TableHeader>
                    <TableRow className="bg-gradient-to-r from-primary to-chart-1 text-white">
                    <TableHead className="text-white rounded-tl-lg">Comercial</TableHead>
                    <TableHead className="text-white">Tipo</TableHead>
                    <TableHead className="text-white">Fechas Solicitadas</TableHead>
                    <TableHead className="text-white">Estado</TableHead>
                    <TableHead className="text-right text-white rounded-tr-lg">Acciones</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {requests.length > 0 ? requests.map((request) => (
                    <TableRow key={request.id}>
                        <TableCell className="font-medium">{request.commercial}</TableCell>
                        <TableCell>{request.type}</TableCell>
                        <TableCell>{request.dates}</TableCell>
                        <TableCell>
                            <Badge variant={request.status === 'Pendiente' ? 'secondary' : request.status === 'Aprobada' ? 'default' : 'destructive'}>
                                {request.status}
                            </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                        {request.status === 'Pendiente' ? (
                            <div className="flex gap-2 justify-end">
                                <Button variant="ghost" size="icon">
                                    <CheckCircle className="h-5 w-5 text-green-600" />
                                </Button>
                                <Button variant="ghost" size="icon">
                                    <XCircle className="h-5 w-5 text-red-600" />
                                </Button>
                            </div>
                        ) : null}
                        </TableCell>
                    </TableRow>
                    )) : (
                        <TableRow>
                            <TableCell colSpan={5} className="h-24 text-center">
                                No hay solicitudes que mostrar.
                            </TableCell>
                        </TableRow>
                    )}
                </TableBody>
            </Table>
          </CardContent>
      </Card>
    </div>
     <Tour steps={tourSteps} isOpen={isTourOpen} onOpenChange={setIsTourOpen} />
    </>
  );
}
