

"use client";

import * as React from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Shield, Users, Briefcase, BarChart2, HeartHandshake, Building, Settings, Banknote, BrainCircuit, Gamepad2, FileCheck, Recycle, MicOff, Sparkles, Warehouse, ArrowLeftRight, Undo2, LayoutGrid, ShoppingCart, Contact2, Megaphone, Package, Wifi, Cog, PenSquare, ShieldCheck, FileText, Truck, Calculator, Landmark, Columns3, History, Code, Paintbrush, Globe, DraftingCompass, Brain as BrainIcon, MessageSquare, DollarSign, BriefcaseBusiness, Users as UsersIcon } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
import { useAuth, ALL_WIDGETS } from "@/context/auth-context";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";

// Menu config is now the single source of truth for the menu structure.
const menuConfig = [
    { id: 'dashboard', label: 'Dashboard', icon: BarChart2, submenus: [
         { id: 'dashboard-personalizado', label: 'Mi Panel', icon: Columns3 },
    ] },
    { id: 'perfil', label: 'Perfil', icon: Users },
    { id: 'soporte', label: 'Soporte', icon: MessageSquare },
    { id: 'comercial-panel', label: 'Panel Comercial', icon: Briefcase },
    { id: 'backoffice', label: 'Backoffice', icon: BriefcaseBusiness },
    { id: 'ventas', label: 'Ventas', icon: ShoppingCart },
    { id: 'gamificacion', label: 'Gamificación', icon: Gamepad2, submenus: [
        { id: 'gestion-gamificacion', label: 'Gestión de Juegos' }
    ]},
    { id: 'rrhh', label: 'RRHH', icon: HeartHandshake, submenus: [
        { id: 'rrhh-panel', label: 'Panel de Control' },
        { id: 'rrhh-nominas', label: 'Pago de Nóminas' },
        { id: 'rrhh-amonestaciones', label: 'Amonestaciones' },
        { id: 'rrhh-reclutamiento', label: 'Reclutamiento' },
        { id: 'rrhh-lms', label: 'Formación (LMS)' }
    ]},
    { id: 'gestion', label: 'Gestión', icon: Building, submenus: [
        { id: 'ventas-clientes', label: 'Ventas y Clientes', submenus: [
            { id: 'gestion-campanas', label: 'Campañas', icon: Megaphone },
            { id: 'gestion-productos', label: 'Productos', icon: Package },
            { id: 'gestion-proveedores', label: 'Proveedores', icon: Landmark },
            { id: 'gestion-clientes', label: 'Clientes', icon: Contact2 },
            { id: 'gestion-equipos', label: 'Equipos', icon: UsersIcon },
            { id: 'gestion-ventas', label: 'Gestión de Ventas', icon: ShoppingCart },
        ]},
        { id: 'logistica', label: 'Logística y Operaciones', submenus: [
             { id: 'gestion-pedidos', label: 'Gestión de Pedidos', icon: FileCheck },
             { id: 'gestion-inventario', label: 'Inventario', icon: Warehouse },
             { id: 'gestion-envios', label: 'Envíos', icon: ArrowLeftRight },
             { id: 'gestion-devoluciones', label: 'Devoluciones', icon: Undo2 },
        ]},
        { id: 'operaciones-calidad', label: 'Operaciones y Calidad', submenus: [
            { id: 'gestion-ofertas', label: 'Ofertas a Clientes', icon: Sparkles },
            { id: 'gestion-control', label: 'Control de Ventas', icon: FileCheck },
            { id: 'gestion-dnc', label: 'Gestión DNC', icon: MicOff },
            { id: 'gestion-reciclaje', label: 'Reciclaje de Leads', icon: Recycle },
        ]},
        { id: 'financiero', label: 'Financiero', submenus: [
             { id: 'gestion-facturacion', label: 'Facturación', icon: FileText },
             { id: 'gestion-liquidaciones', label: 'Liquidaciones', icon: Banknote },
             { id: 'gestion-pagos-externos', label: 'Pago a Externos', icon: Landmark },
             { id: 'gestion-pagos-servicios', label: 'Pago de Servicios', icon: Truck },
             { id: 'gestion-contabilidad', label: 'Contabilidad', icon: Calculator },
        ] },
    ]},
    { id: 'ajustes', label: 'Ajustes', icon: Settings, submenus: [
        { id: 'ajustes-empresa', label: 'Empresa', icon: Cog },
        { id: 'ajustes-personalizar-marca', label: 'Personalizar Marca', icon: Paintbrush },
        { id: 'ajustes-idioma', label: 'Idioma y Región', icon: Globe },
        { id: 'ajustes-zeus', label: 'Zeus', icon: Wifi },
        { id: 'ajustes-voss', label: 'Voss 3000', icon: DollarSign },
        { id: 'ajustes-ia', label: 'Ajustes de IA', icon: BrainIcon },
        { id: 'ajustes-firma', label: 'Firma Digital', icon: PenSquare },
        { id: 'ajustes-gestion-documentos', label: 'Plantillas de Texto', icon: FileText },
        { id: 'ajustes-document-designer', label: 'Diseño de Documentos', icon: DraftingCompass },
        { id: 'ajustes-code-editor', label: 'Editor de Código', icon: Code },
        { id: 'ajustes-restaurar', label: 'Restaurar y Logs', icon: History },
    ]},
];

type WidgetId = typeof ALL_WIDGETS[number]['id'];

export default function RolesPermisosPage() {
    const { toast } = useToast();
    const { allMenuPermissions, setAllMenuPermissions, allWidgetPermissions, setAllWidgetPermissions } = useAuth();
    
    const [localMenuPermissions, setLocalMenuPermissions] = React.useState(allMenuPermissions);
    const [localWidgetPermissions, setLocalWidgetPermissions] = React.useState(allWidgetPermissions);


    React.useEffect(() => {
        setLocalMenuPermissions(allMenuPermissions);
    }, [allMenuPermissions]);
    
    React.useEffect(() => {
        setLocalWidgetPermissions(allWidgetPermissions);
    }, [allWidgetPermissions]);

    const handleMenuPermissionChange = (role: string, menuId: string, checked: boolean) => {
        setLocalMenuPermissions(prev => {
            const currentMenus = prev[role].menus;
            const newMenus = checked
                ? [...currentMenus, menuId]
                : currentMenus.filter(id => id !== menuId);
            return { ...prev, [role]: { ...prev[role], menus: newMenus } };
        });
    };

    const handleWidgetPermissionChange = (role: string, widgetId: WidgetId, checked: boolean) => {
        setLocalWidgetPermissions(prev => {
            const currentWidgets = prev[role] || [];
            const newWidgets = checked
                ? [...currentWidgets, widgetId]
                : currentWidgets.filter(id => id !== widgetId);
            return { ...prev, [role]: newWidgets };
        });
    };
    
    const handleRoleActivation = (role: string, isActive: boolean) => {
        setLocalMenuPermissions(prev => ({ ...prev, [role]: { ...prev[role], active: isActive } }));
    };

    const handleSave = () => {
        setAllMenuPermissions(localMenuPermissions);
        setAllWidgetPermissions(localWidgetPermissions);
        toast({
            title: "Permisos Guardados",
            description: "La configuración de roles y permisos ha sido actualizada.",
        });
    };
    
    const renderMenuCheckboxes = (role: string, menus: any[], level = 0) => {
        return menus.map(menu => (
            <div key={menu.id} className={cn(level > 0 && `pl-4`)}>
                <div className="flex items-center space-x-2 my-1">
                    <Checkbox
                        id={`${role}-${menu.id}`}
                        checked={localMenuPermissions[role]?.menus.includes(menu.id)}
                        onCheckedChange={(checked) => handleMenuPermissionChange(role, menu.id, !!checked)}
                        disabled={(role === 'Master' || role === 'Super Admin') && menu.id === 'ajustes-roles'}
                    />
                    <Label htmlFor={`${role}-${menu.id}`} className={cn("font-medium flex items-center gap-2", !menu.icon && "pl-6", !menu.submenus && level > 0 && "font-normal")}>
                        {menu.icon && <menu.icon className="h-4 w-4 text-muted-foreground"/>}
                        {menu.label}
                    </Label>
                </div>
                {menu.submenus && (
                    <div className="pt-1 pl-4 border-l ml-3">
                        {renderMenuCheckboxes(role, menu.submenus, level + 1)}
                    </div>
                )}
            </div>
        ));
    };

    const renderWidgetCheckboxes = (role: string) => {
        return ALL_WIDGETS.map(widget => (
             <div key={widget.id} className="flex items-center space-x-2 my-1">
                <Checkbox
                    id={`${role}-${widget.id}`}
                    checked={(localWidgetPermissions[role] || []).includes(widget.id as WidgetId)}
                    onCheckedChange={(checked) => handleWidgetPermissionChange(role, widget.id as WidgetId, !!checked)}
                    disabled={role === 'Master' || role === 'Super Admin'}
                />
                <Label htmlFor={`${role}-${widget.id}`} className="font-normal flex items-center gap-2">
                    {widget.title}
                     {widget.isEconomic && <Badge variant="destructive">Económico</Badge>}
                </Label>
            </div>
        ));
    }


  return (
    <div className="flex flex-1 flex-col space-y-6 p-4 md:p-8">
       <div>
            <h1 className="text-3xl font-bold">Roles y Permisos</h1>
            <p className="text-muted-foreground">
                Configura qué perfiles de usuario están activos y a qué secciones o widgets tienen acceso.
            </p>
        </div>
      <Card>
        <CardHeader>
          <CardTitle>Configuración de Perfiles</CardTitle>
          <CardDescription>Activa o desactiva perfiles y gestiona sus permisos de acceso.</CardDescription>
        </CardHeader>
        <CardContent>
           <Tabs defaultValue="menu" className="w-full">
                <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="menu">Permisos de Menú</TabsTrigger>
                    <TabsTrigger value="widgets">Permisos de Widgets (Mi Panel)</TabsTrigger>
                </TabsList>
                <TabsContent value="menu" className="pt-2">
                     <Accordion type="multiple" className="w-full">
                        {Object.keys(localMenuPermissions).map(role => (
                            <AccordionItem value={role} key={role}>
                                <div className="flex items-center justify-between w-full pr-4 py-1 border-b">
                                    <AccordionTrigger className="hover:no-underline flex-1">
                                        <span className="flex items-center gap-2 text-lg font-semibold">
                                            <Shield className="h-5 w-5 text-primary"/>
                                            {role}
                                        </span>
                                    </AccordionTrigger>
                                    <div className="flex items-center space-x-2 pl-4" onClick={(e) => e.stopPropagation()}>
                                        <Label htmlFor={`switch-${role}`}>{localMenuPermissions[role].active ? 'Activo' : 'Inactivo'}</Label>
                                        <Switch
                                            id={`switch-${role}`}
                                            checked={localMenuPermissions[role].active}
                                            onCheckedChange={(checked) => handleRoleActivation(role, checked)}
                                            disabled={role === 'Super Admin'}
                                        />
                                    </div>
                                </div>
                                <AccordionContent>
                                <div className="p-4 space-y-2">
                                    {renderMenuCheckboxes(role, menuConfig)}
                                </div>
                                </AccordionContent>
                            </AccordionItem>
                        ))}
                    </Accordion>
                </TabsContent>
                 <TabsContent value="widgets" className="pt-2">
                     <Accordion type="multiple" className="w-full">
                        {Object.keys(localMenuPermissions).map(role => (
                            <AccordionItem value={`widget-${role}`} key={`widget-${role}`}>
                                <AccordionTrigger className="hover:no-underline">
                                     <span className="flex items-center gap-2 text-lg font-semibold">
                                        <Shield className="h-5 w-5 text-primary"/>
                                        {role}
                                    </span>
                                </AccordionTrigger>
                                <AccordionContent>
                                    <div className="p-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-4 gap-y-2">
                                        {renderWidgetCheckboxes(role)}
                                    </div>
                                </AccordionContent>
                            </AccordionItem>
                        ))}
                    </Accordion>
                 </TabsContent>
            </Tabs>
        </CardContent>
      </Card>
      <div className="flex justify-end">
        <Button onClick={handleSave}>Guardar Configuración de Permisos</Button>
      </div>
    </div>
  );
}
