
"use client";

import * as React from "react";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { Calendar as CalendarIcon, Filter, TrendingUp, TrendingDown, Settings, Map, UserSearch } from "lucide-react";
import type { DateRange } from "react-day-picker";
import { useRouter } from "next/navigation";

import { cn } from "@/lib/utils";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/context/auth-context";
import { MultiSelectFilter } from "@/components/ui/multi-select-filter";
import { Tour, TourStep } from "@/components/ui/tour";

// This would come from a DB or config file
const taxRates: { [key: string]: number } = {
  "España": 0.25,
  "Portugal": 0.21,
  "Italia": 0.24,
  "México": 0.20,
  "Colombia": 0.19,
  "Perú": 0.18,
  "Otro": 0.22,
};

const getTaxRateForCountry = (country: string) => taxRates[country] || taxRates["Otro"];

// Mock data for payroll and performance
const allPayrollData = [
    { id: "1", commercial: "Juan Pérez", grossCommission: 2500, clawback: 300, fixedPay: 1200, country: "España" },
    { id: "2", commercial: "Ana López", grossCommission: 3200, clawback: 150, fixedPay: 1200, country: "Portugal" },
    { id: "3", commercial: "Carlos García", grossCommission: 1800, clawback: 500, fixedPay: 1200, country: "Italia" },
    { id: "4", commercial: "Lucía Martínez", grossCommission: 4500, clawback: 0, fixedPay: 1500, country: "España" },
    { id: "5", commercial: "Miguel Torres", grossCommission: 2800, clawback: 200, fixedPay: 1300, country: "México" },
    { id: "6", commercial: "Sofía Rojas", grossCommission: 3500, clawback: 100, fixedPay: 1300, country: "Colombia" },
];

const commercialOptions = [...new Set(allPayrollData.map(p => p.commercial))].map(name => ({
    value: name,
    label: name,
}));

const tourSteps: TourStep[] = [
    {
        selector: '#payroll-title',
        title: 'Liquidación de Nóminas',
        content: 'Esta es la página principal para calcular las liquidaciones de tus comerciales y analizar su rendimiento financiero para la empresa.',
    },
    {
        selector: '#payroll-filters',
        title: 'Filtros de Cálculo',
        content: 'Usa el calendario para definir el período de liquidación y selecciona los comerciales que quieres incluir en el cálculo. Por defecto, se incluyen todos.',
    },
    {
        selector: '#calculate-button',
        title: 'Calcular Liquidación',
        content: 'Una vez definidos los filtros, haz clic aquí para que el sistema procese los datos de ventas y comisiones y muestre los resultados en la tabla.',
    },
    {
        selector: '#results-table',
        title: 'Tabla de Resultados',
        content: 'Aquí verás el desglose completo: la comisión bruta generada, las penalizaciones por bajas (clawback), el salario fijo, el total a pagar al comercial, y lo más importante, la rentabilidad neta que ese comercial ha generado para la empresa después de todos los costes.',
    },
    {
        selector: '#config-button',
        title: 'Configurar Reglas',
        content: '¿Los cálculos no son correctos? Haz clic aquí para ir al Configurador de Nóminas. Si quieres, al hacer clic podemos continuar el tour en esa página.',
    },
];

export default function PagosNominasPage() {
  const { currentRole, user } = useAuth();
  const router = useRouter();
  const [date, setDate] = React.useState<DateRange | undefined>({
    from: new Date(new Date().getFullYear(), new Date().getMonth(), 1),
    to: new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0),
  });
  
  const [selectedCommercials, setSelectedCommercials] = React.useState<string[]>([]);
  const [payrollData, setPayrollData] = React.useState<typeof allPayrollData>([]);
  const [isTourOpen, setIsTourOpen] = React.useState(false);


  React.useEffect(() => {
    // Initial data load based on role
    handleCalculate();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentRole, user]);

  const calculatePerformance = (data: typeof payrollData[0]) => {
      const netCommission = data.grossCommission - data.clawback;
      const totalToPay = netCommission + data.fixedPay;
      const profitability = netCommission - data.fixedPay;
      const taxRate = getTaxRateForCountry(data.country);
      const taxes = profitability > 0 ? profitability * taxRate : 0;
      const netProfitability = profitability - taxes;
      const status = profitability >= 0 ? "Ganancias" : "Pérdidas";
      return { totalToPay, profitability, netProfitability, taxes, status };
  }
  
  const handleCalculate = () => {
      let filteredData = allPayrollData;
      
      const commercialsToFilter = currentRole === 'Master' ? selectedCommercials : user?.name ? [user.name] : [];
      
      if (commercialsToFilter.length > 0) {
          filteredData = allPayrollData.filter(p => commercialsToFilter.includes(p.commercial));
      } else if (currentRole !== 'Master' && user?.name) {
          filteredData = allPayrollData.filter(p => p.commercial === user.name);
      } else if (currentRole === 'Master' && selectedCommercials.length === 0) {
          filteredData = allPayrollData; // Show all for master if no filter is selected
      }
      
      setPayrollData(filteredData);
  }

  const handleNavigateToConfig = () => {
    if (isTourOpen) {
        if(confirm("Estás en medio de un tour. ¿Quieres continuar el tour en la página de configuración?")) {
            sessionStorage.setItem('startConfigTour', 'true');
            router.push('/recursos-humanos/pagos-nominas/configurador');
        }
    } else {
        router.push('/recursos-humanos/pagos-nominas/configurador');
    }
  }

  return (
    <>
    <div className="flex flex-1 flex-col p-4 md:p-8">
      <div className="flex items-center justify-between mb-6">
        <div id="payroll-title">
            <h1 className="text-3xl font-bold">Pago de Nóminas y Rentabilidad</h1>
            <p className="text-muted-foreground">
                {currentRole === 'Master'
                 ? "Calcula las nóminas y analiza la rentabilidad de cada comercial."
                 : "Consulta el detalle de tu liquidación para el período seleccionado."
                }
            </p>
        </div>
        <div className="flex items-center gap-2">
            <Button variant="outline" onClick={() => setIsTourOpen(true)}>
                <Map className="mr-2 h-4 w-4"/> Hacer un Tour
            </Button>
            {currentRole === 'Master' && (
                <Button onClick={handleNavigateToConfig} id="config-button">
                    <Settings className="mr-2 h-4 w-4" />
                    Configurar Nóminas
                </Button>
            )}
        </div>
      </div>
      
      {/* Filters Section */}
      <Card className="mb-6" id="payroll-filters">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Filter className="h-5 w-5"/>
            <span>Filtros</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="text-sm font-medium mb-2 block">Período de Liquidación</label>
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
            {currentRole === 'Master' && (
              <div>
                  <label className="text-sm font-medium mb-2 block">Comercial</label>
                  <MultiSelectFilter
                      options={commercialOptions}
                      selected={selectedCommercials}
                      onChange={setSelectedCommercials}
                      placeholder="Todos los comerciales..."
                  />
              </div>
            )}
            <div className="flex items-end">
              <Button className="w-full" onClick={handleCalculate} id="calculate-button">Calcular Liquidación</Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card id="results-table">
          <CardHeader>
          <CardTitle>Liquidación y Rendimiento de Agentes</CardTitle>
          <CardDescription>Análisis detallado de comisiones, clawbacks y rentabilidad por agente y país.</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
                <TableHeader>
                    <TableRow className="bg-gradient-to-r from-primary to-chart-1 text-white">
                        <TableHead className="text-white rounded-tl-lg">Comercial</TableHead>
                        {currentRole === 'Master' && <TableHead className="text-white">País</TableHead>}
                        <TableHead className="text-right text-white">Comisión Bruta (€)</TableHead>
                        <TableHead className="text-right text-white">Clawback (-) (€)</TableHead>
                        <TableHead className="text-right text-white">Fijo / Nómina (+)(€)</TableHead>
                        <TableHead className="text-right text-white font-bold">Total a Pagar (Bruto)</TableHead>
                        <TableHead className="text-right text-white">Rentabilidad Bruta</TableHead>
                        <TableHead className="text-right text-white">Impuestos</TableHead>
                        <TableHead className="text-right text-white font-bold">Rentabilidad Neta</TableHead>
                        <TableHead className="text-center text-white rounded-tr-lg">Estado</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {payrollData.length > 0 ? (
                        payrollData.map((data) => {
                            const { totalToPay, profitability, netProfitability, taxes, status } = calculatePerformance(data);
                            return (
                                <TableRow key={data.id}>
                                    <TableCell className="font-medium">{data.commercial}</TableCell>
                                    {currentRole === 'Master' && <TableCell>{data.country}</TableCell>}
                                    <TableCell className="text-right">{data.grossCommission.toFixed(2)}</TableCell>
                                    <TableCell className="text-right text-destructive">{data.clawback.toFixed(2)}</TableCell>
                                    <TableCell className="text-right">{data.fixedPay.toFixed(2)}</TableCell>
                                    <TableCell className="text-right font-bold bg-muted/30">{totalToPay.toFixed(2)}</TableCell>
                                    <TableCell className={`text-right ${profitability >= 0 ? '' : 'text-red-600'}`}>{profitability.toFixed(2)}</TableCell>
                                    <TableCell className="text-right text-destructive">{taxes.toFixed(2)}</TableCell>
                                    <TableCell className={`text-right font-bold ${netProfitability >= 0 ? 'text-primary' : 'text-red-600'}`}>{netProfitability.toFixed(2)}</TableCell>
                                    <TableCell className="text-center">
                                        <Badge variant={status === 'Ganancias' ? 'default' : 'destructive'} className={cn(status === 'Ganancias' && 'bg-green-600 hover:bg-green-700')}>
                                           {status === 'Ganancias' ? <TrendingUp className="mr-2 h-4 w-4" /> : <TrendingDown className="mr-2 h-4 w-4" />}
                                           {status}
                                        </Badge>
                                    </TableCell>
                                </TableRow>
                            )
                        })
                    ) : (
                        <TableRow>
                            <TableCell colSpan={currentRole === 'Master' ? 10 : 9} className="h-24 text-center">
                                No hay datos de nómina para los filtros seleccionados.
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
