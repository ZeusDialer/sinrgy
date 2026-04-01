

"use client"

import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Responsive, WidthProvider } from 'react-grid-layout';
import 'react-grid-layout/css/styles.css';
import 'react-resizable/css/styles.css';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { cn } from '@/lib/utils';
import { useAuth } from '@/context/auth-context';
import { WIDGET_CATALOG, WIDGET_COMPONENTS, Widget, KpiCategory, PlaceholderChart } from './widget-catalog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Info, Search } from 'lucide-react';
import { AlertDialog, AlertDialogContent, AlertDialogDescription, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger, AlertDialogAction } from '@/components/ui/alert-dialog';
import { Input } from '@/components/ui/input';


const ResponsiveGridLayout = WidthProvider(Responsive);

type WidgetId = typeof WIDGET_CATALOG[number]['id'];

const getCatalogItem = (id: WidgetId) => WIDGET_CATALOG.find(item => item.id === id);


// --- Widget Selector Component ---
interface WidgetSelectorProps {
  availableWidgets: readonly Widget[];
  selected: WidgetId[];
  onConfirm: (selected: WidgetId[]) => void;
  onCancel: () => void;
}

const WidgetSelector = ({ availableWidgets, selected, onConfirm, onCancel }: WidgetSelectorProps) => {
  const [localSelection, setLocalSelection] = useState<WidgetId[]>(selected);
  const [searchTerm, setSearchTerm] = useState("");

  const toggleSelection = (id: WidgetId) => {
    setLocalSelection(prev =>
      prev.includes(id) ? prev.filter(sId => sId !== id) : [...prev, id]
    );
  };
  
  const groupedWidgets = useMemo(() => {
    const groups: { [key in KpiCategory]: Widget[] } = {
        'General': [], 'Ventas': [], 'CS': [], 'Híbrido': []
    };
    
    const filteredWidgets = availableWidgets.filter(widget => 
        widget.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
        widget.description.toLowerCase().includes(searchTerm.toLowerCase())
    );

    filteredWidgets.forEach(widget => {
        if(groups[widget.category]) {
            groups[widget.category].push(widget);
        }
    });
    return groups;
  }, [availableWidgets, searchTerm]);

  return (
    <Card className="shadow-2xl">
      <CardHeader>
        <CardTitle>Seleccionar Widgets para el Panel</CardTitle>
        <CardDescription>Elige los KPIs y gráficos que quieres visualizar. Puedes buscar por nombre o descripción.</CardDescription>
        <div className="relative pt-2">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input 
                placeholder="Buscar widget..."
                className="pl-10"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
            />
        </div>
      </CardHeader>
      <CardContent>
          <ScrollArea className="h-96 pr-4">
              <Accordion type="multiple" defaultValue={['General', 'Ventas', 'CS', 'Híbrido']}>
                 {Object.entries(groupedWidgets).map(([category, widgets]) => (
                     widgets.length > 0 && (
                        <AccordionItem value={category} key={category}>
                            <AccordionTrigger className="text-lg font-semibold">{category}</AccordionTrigger>
                            <AccordionContent className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
                                {widgets.map(item => (
                                <div
                                    key={item.id}
                                    className="flex items-start gap-3 p-3 border rounded-md cursor-pointer hover:bg-muted/50 transition-colors"
                                    onClick={() => toggleSelection(item.id)}
                                >
                                    <Checkbox checked={localSelection.includes(item.id)} className="mt-1"/>
                                    <div className='flex flex-col'>
                                        <span className="font-medium text-sm">{item.title}</span>
                                        <span className="text-xs text-muted-foreground">{item.description}</span>
                                        {item.isEconomic && <p className="text-xs text-destructive mt-1">Este widget contiene datos económicos sensibles.</p>}
                                    </div>
                                </div>
                                ))}
                            </AccordionContent>
                        </AccordionItem>
                     )
                 ))}
              </Accordion>
          </ScrollArea>
      </CardContent>
      <div className="flex justify-end gap-2 p-6 pt-0">
        <Button variant="ghost" onClick={onCancel}>Cancelar</Button>
        <Button onClick={() => onConfirm(localSelection)}>Aplicar Cambios</Button>
      </div>
    </Card>
  );
}


// 4. Componente Principal del Dashboard
// ===============================================
export default function PersonalizadoDashboard() {
  const { widgetPermissions, currentRole } = useAuth();
  const [loading, setLoading] = useState(true);
  const [openSelector, setOpenSelector] = useState(false);
  const [data, setData] = useState<any>({});
  const [layouts, setLayouts] = useState<{ [key: string]: any[] }>({});
  
  const [isMounted, setIsMounted] = useState(false);
  useEffect(() => {
    setIsMounted(true);
  }, []);

  const availableWidgetsForRole = React.useMemo(() => {
    return WIDGET_CATALOG.filter(widget => widgetPermissions.includes(widget.id as WidgetId));
  }, [widgetPermissions]);

  const activeWidgetIds = useMemo(() => {
    return Object.values(layouts).flat().map(i => i.i) as WidgetId[];
  }, [layouts]);


  const fetchDataForWidgets = async (widgetIds: WidgetId[]) => {
      if (widgetIds.length === 0) {
        setData({});
        return;
      }
      try {
        // SIMULACIÓN DE LA LLAMADA A LA API
        const mockKpis = {
            ingresos_totales: '125,000€',
            coste_total_operativo: '85,000€',
            margen_neto: '25.5%',
            roi_por_campaña: '150%',
            kpi_llamadas_atendidas: 1234,
            kpi_conversion_global: '12.5%',
            kpi_total_pedidos: 450,
            kpi_cumplimiento: '98%',
        };
         const mockChartData = {
          chart_quality: [{ month: 'Ene', pedidos: 100, incidencias: 5 }, { month: 'Feb', pedidos: 120, incidencias: 8 }],
          chart_profitability: [{ month: 'Ene', ingresos: 15000, costes: 9000 }, { month: 'Feb', ingresos: 18000, costes: 11000 }],
        }
        setData({kpis: mockKpis, charts: mockChartData});
      } catch (error) {
        console.error("Failed to fetch KPIs:", error);
      }
  };


  useEffect(() => {
    const savedLayouts = localStorage.getItem('dashboard-layouts');
    let initialLayouts: { [key: string]: any[] } = {};
    if (savedLayouts) {
      initialLayouts = JSON.parse(savedLayouts);
      // Filter layouts based on current role permissions
      Object.keys(initialLayouts).forEach(breakpoint => {
        initialLayouts[breakpoint] = initialLayouts[breakpoint].filter(item => widgetPermissions.includes(item.i));
      });
    } else {
      // Default layout uses only widgets available for the role
      const defaultWidgets: WidgetId[] = ['kpi_total_pedidos','kpi_cumplimiento','kpi_llamadas_atendidas','kpi_conversion_global', 'chart_quality'];
      const permittedDefaults = defaultWidgets.filter(id => widgetPermissions.includes(id as WidgetId));
      initialLayouts = { lg: makeDefaultLayout(permittedDefaults) };
    }
    setLayouts(initialLayouts);
    fetchDataForWidgets(Object.values(initialLayouts).flat().map((item: any) => item.i));
    setLoading(false);
  }, [widgetPermissions]);

  const persist = (allLayouts: { [key: string]: any[] }) => {
    localStorage.setItem('dashboard-layouts', JSON.stringify(allLayouts));
  }

  const makeDefaultLayout = (widgetIds: WidgetId[]) => {
    return widgetIds.map((id, index) => {
      const catalogItem = getCatalogItem(id);
      return {
        i: id, 
        x: (index * 4) % 12,
        y: Infinity,
        w: catalogItem?.minW || 4,
        h: catalogItem?.minH || 4,
      };
    });
  }

  const onLayoutChange = (currentLayout: any[], allLayouts: { [key: string]: any[] }) => {
    setLayouts(allLayouts);
    persist(allLayouts);
  }

  const addWidgetsFromSelection = (ids: WidgetId[]) => {
    const currentIds = new Set(Object.values(layouts).flat().map(i => i.i));
    
    const widgetsToAdd = ids.filter(id => !currentIds.has(id));
    const newItemsLayout = makeDefaultLayout(widgetsToAdd);

    const widgetsToRemove = Array.from(currentIds).filter(id => !ids.includes(id as WidgetId));
    
    const updatedLayouts = { ...layouts };
    Object.keys(updatedLayouts).forEach(breakpoint => {
        updatedLayouts[breakpoint] = updatedLayouts[breakpoint].filter(item => !widgetsToRemove.includes(item.i));
    });

    if (updatedLayouts['lg']) {
        updatedLayouts['lg'] = [...updatedLayouts['lg'], ...newItemsLayout];
    } else {
        updatedLayouts['lg'] = newItemsLayout;
    }
    
    setLayouts(updatedLayouts);
    persist(updatedLayouts);
    fetchDataForWidgets(ids);
    setOpenSelector(false);
  }
  
   const onCancelSelector = () => {
    setOpenSelector(false);
  }

  const removeWidget = (i: string) => {
    const newLayouts = { ...layouts };
    Object.keys(newLayouts).forEach(breakpoint => {
      newLayouts[breakpoint] = newLayouts[breakpoint].filter(item => item.i !== i);
    });
    setLayouts(newLayouts);
    persist(newLayouts);
    fetchDataForWidgets(Object.values(newLayouts).flat().map(item => item.i));
  }
  
   const getItemsForRender = () => {
    return layouts['lg'] || [];
  }


  if (loading || !isMounted) return <div className="p-6">Cargando panel…</div>

  return (
    <div className="p-4 md:p-6 space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Mi Panel Personalizable</h1>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setOpenSelector(true)}>Añadir/Quitar KPIs</Button>
          <Button variant="secondary" onClick={() => { 
            const defaultWidgets: WidgetId[] = ['kpi_total_pedidos','kpi_cumplimiento','kpi_llamadas_atendidas','kpi_conversion_global', 'chart_quality'];
            const permittedDefaults = defaultWidgets.filter(id => widgetPermissions.includes(id as WidgetId));
            const defaultLayouts = { lg: makeDefaultLayout(permittedDefaults) };
            setLayouts(defaultLayouts); 
            persist(defaultLayouts);
            fetchDataForWidgets(permittedDefaults);
          }}>Restaurar por defecto</Button>
        </div>
      </div>

      {openSelector && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4" onClick={onCancelSelector}>
          <div className="w-full max-w-4xl" onClick={(e) => e.stopPropagation()}>
            <WidgetSelector availableWidgets={availableWidgetsForRole} selected={activeWidgetIds} onConfirm={addWidgetsFromSelection} onCancel={onCancelSelector} />
          </div>
        </div>
      )}

      <AlertDialog>
        <ResponsiveGridLayout
          className="layout"
          layouts={layouts}
          onLayoutChange={onLayoutChange}
          draggableHandle=".drag-handle"
          isDraggable={true}
          isResizable={true}
          margin={[12, 12]}
          cols={{ lg: 12, md: 10, sm: 6, xs: 4, xxs: 2 }}
          breakpoints={{ lg: 1200, md: 996, sm: 768, xs: 480, xxs: 0 }}
        >
          {getItemsForRender().map((item) => {
            const catalogItem = getCatalogItem(item.i as WidgetId);
            if (!catalogItem) return <div key={item.i} />;
            
            const Comp = WIDGET_COMPONENTS[item.i as WidgetId];

            return (
              <div key={item.i} className="rounded-lg p-px bg-gradient-to-tr from-primary to-chart-1">
                <Card className="h-full w-full">
                  <div className="flex items-center justify-between px-3 py-1 border-b">
                    <div className="flex items-center gap-2">
                        {currentRole === "Master" && (
                            <AlertDialogTrigger asChild>
                                <Button variant="ghost" size="icon" className="h-6 w-6">
                                    <Info className="h-4 w-4 text-muted-foreground"/>
                                </Button>
                            </AlertDialogTrigger>
                        )}
                        <div className="drag-handle cursor-move text-sm text-muted-foreground font-medium">{catalogItem.title}</div>
                    </div>
                    <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => removeWidget(item.i)}>
                        <span className="text-xs text-red-500 hover:text-red-700">X</span>
                    </Button>
                  </div>
                  <div className="p-3 h-[calc(100%-37px)]">
                    {catalogItem.isChart 
                        ? <PlaceholderChart data={data?.charts?.[catalogItem.id] || []} title={catalogItem.title} />
                        : <Comp data={data} />
                    }
                  </div>
                   <AlertDialogContent>
                        <AlertDialogHeader>
                            <AlertDialogTitle>{catalogItem.title}</AlertDialogTitle>
                            <AlertDialogDescription>
                                {catalogItem.description}
                            </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogAction>Entendido</AlertDialogAction>
                    </AlertDialogContent>
                </Card>
              </div>
            )
          })}
        </ResponsiveGridLayout>
      </AlertDialog>
    </div>
  )
}
