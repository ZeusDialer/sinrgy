

"use client";

import React, { useState, useEffect, useMemo } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  SidebarProvider,
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarInset,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  Collapsible,
  CollapsibleTrigger,
  CollapsibleContent,
} from "@/components/ui/sidebar";
import { User, Briefcase, BarChart2, HeartHandshake, Settings, Building, ChevronDown, Package, Users as UsersIcon, ShoppingCart, FileCheck, Banknote, FileText, Landmark, Truck, HandCoins, Recycle, Calculator, PlusCircle, ArrowRightLeft, Contact2, HelpCircle, UserSquare, Megaphone, PenSquare, Cog, Gamepad2, BrainCircuit, ShieldCheck, MicOff, Wifi, Warehouse, ArrowLeftRight, Undo2, LayoutGrid, Sparkles, Sun, Moon, BriefcaseBusiness, Columns3, UserSearch, FilePlus2, TestTubeDiagonal, GraduationCap, Bot, Paintbrush, FileWarning, Globe, DraftingCompass, Brain, MessageSquare, DollarSign, Code, History, UserPlus } from "lucide-react";
import { UserCreationDialog } from "@/components/user-creation-dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { HelpPanel } from "@/components/help-panel";
import { useAuth } from "@/context/auth-context";
import { SignatureCreationDialog } from "@/components/signature-creation-dialog";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useTheme } from "@/context/theme-provider";
import { Toaster } from "./ui/toaster";

const MainAppMenu = ({ hasPermission, router, isSectionActive, pathname, setIsSignatureDialogOpen }: any) => (
     <SidebarMenu>
        {hasPermission('dashboard') && (
                <SidebarMenuItem>
                <SidebarMenuButton tooltip="Dashboard" onClick={() => router.push('/')} isActive={pathname === '/'}>
                    <BarChart2 />
                    <span className="group-data-[collapsible=icon]:hidden">Dashboard</span>
                </SidebarMenuButton>
                </SidebarMenuItem>
        )}
        {hasPermission('dashboard-personalizado') && (
                <SidebarMenuItem>
                <SidebarMenuButton tooltip="Mi Panel" onClick={() => router.push('/dashboard/personalizado')} isActive={pathname==='/dashboard/personalizado'}>
                    <Columns3 />
                    <span className="group-data-[collapsible=icon]:hidden">Mi Panel</span>
                </SidebarMenuButton>
                </SidebarMenuItem>
        )}

        {hasPermission('perfil') && (
            <SidebarMenuItem>
                <SidebarMenuButton tooltip="Perfil" onClick={() => router.push('/perfil')} isActive={isSectionActive('/perfil')}>
                    <User />
                    <span className="group-data-[collapsible=icon]:hidden">Perfil</span>
                </SidebarMenuButton>
            </SidebarMenuItem>
        )}
        
        {hasPermission('soporte') && (
            <SidebarMenuItem>
                <SidebarMenuButton tooltip="Soporte" onClick={() => router.push('/soporte')} isActive={isSectionActive('/soporte')}>
                    <MessageSquare />
                    <span className="group-data-[collapsible=icon]:hidden">Soporte</span>
                </SidebarMenuButton>
            </SidebarMenuItem>
        )}

        {hasPermission('comercial-panel') && (
                <SidebarMenuItem>
                <SidebarMenuButton tooltip="Panel de Comercial" onClick={() => router.push('/comercial')} isActive={isSectionActive('/comercial')}>
                    <Briefcase />
                    <span className="group-data-[collapsible=icon]:hidden">Panel Comercial</span>
                </SidebarMenuButton>
            </SidebarMenuItem>
        )}

        {hasPermission('backoffice') && (
            <SidebarMenuItem>
                <SidebarMenuButton tooltip="Backoffice" onClick={() => router.push('/backoffice')} isActive={isSectionActive('/backoffice')}>
                        <BriefcaseBusiness />
                        <span className="group-data-[collapsible=icon]:hidden">Backoffice</span>
                    </SidebarMenuButton>
            </SidebarMenuItem>
        )}
        
        {hasPermission('ventas') && (
                <SidebarMenuItem>
                <SidebarMenuButton tooltip="Ventas" onClick={() => router.push('/ventas')} isActive={isSectionActive('/ventas')}>
                    <ShoppingCart />
                    <span className="group-data-[collapsible=icon]:hidden">Ventas</span>
                </SidebarMenuButton>
            </SidebarMenuItem>
        )}

        {hasPermission('gamificacion') && (
                <SidebarMenuItem asChild>
                <Collapsible defaultOpen={isSectionActive('/herramientas/gamificacion') || isSectionActive('/gestion/gamificacion')}>
                    <CollapsibleTrigger asChild>
                        <SidebarMenuButton tooltip="Gamificación">
                            <Gamepad2 />
                            <span className="group-data-[collapsible=icon]:hidden">Gamificación</span>
                            <ChevronDown className="ml-auto h-4 w-4 transition-transform group-data-[state=open]:rotate-180 group-data-[collapsible=icon]:hidden" />
                        </SidebarMenuButton>
                    </CollapsibleTrigger>
                    <CollapsibleContent asChild>
                        <SidebarMenuSub>
                            <SidebarMenuSubItem>
                                <SidebarMenuSubButton onClick={() => router.push('/herramientas/gamificacion')} isActive={pathname==='/herramientas/gamificacion'}>
                                    <span>Panel de Juegos</span>
                                </SidebarMenuSubButton>
                            </SidebarMenuSubItem>
                            {hasPermission('gestion-gamificacion') && (
                                <SidebarMenuSubItem>
                                    <SidebarMenuSubButton onClick={() => router.push('/gestion/gamificacion')} isActive={pathname==='/gestion/gamificacion'}>
                                        <span>Gestión de Juegos</span>
                                    </SidebarMenuSubButton>
                                </SidebarMenuSubItem>
                            )}
                        </SidebarMenuSub>
                    </CollapsibleContent>
                </Collapsible>
                </SidebarMenuItem>
        )}

        {hasPermission('rrhh') && (
            <SidebarMenuItem asChild>
                <Collapsible defaultOpen={isSectionActive('/recursos-humanos')}>
                    <CollapsibleTrigger asChild>
                        <SidebarMenuButton tooltip="RRHH">
                            <HeartHandshake />
                            <span className="group-data-[collapsible=icon]:hidden">RRHH</span>
                            <ChevronDown className="ml-auto h-4 w-4 transition-transform group-data-[state=open]:rotate-180 group-data-[collapsible=icon]:hidden" />
                        </SidebarMenuButton>
                    </CollapsibleTrigger>
                    <CollapsibleContent asChild>
                        <SidebarMenuSub>
                            {hasPermission('rrhh-panel') && (
                            <SidebarMenuSubItem>
                                <SidebarMenuSubButton onClick={() => router.push('/recursos-humanos')} isActive={pathname==='/recursos-humanos'}>
                                    <UsersIcon />
                                    <span>Panel de Control</span>
                                </SidebarMenuSubButton>
                            </SidebarMenuSubItem>
                            )}
                            {hasPermission('rrhh-crear-usuario') && (
                                <SidebarMenuSubItem>
                                    <SidebarMenuSubButton onClick={() => router.push('/recursos-humanos/crear-usuario')} isActive={pathname.startsWith('/recursos-humanos/crear-usuario')}>
                                        <UserPlus />
                                        <span>Crear Usuario</span>
                                    </SidebarMenuSubButton>
                                </SidebarMenuSubItem>
                            )}
                            {hasPermission('rrhh-nominas') && (
                            <SidebarMenuSubItem>
                                <SidebarMenuSubButton onClick={() => router.push('/recursos-humanos/pagos-nominas')} isActive={pathname.startsWith('/recursos-humanos/pagos-nominas')}>
                                    <HandCoins />
                                    <span>Pago de Nóminas</span>
                                </SidebarMenuSubButton>
                            </SidebarMenuSubItem>
                            )}
                                {hasPermission('rrhh-amonestaciones') && (
                            <SidebarMenuSubItem>
                                <SidebarMenuSubButton onClick={() => router.push('/recursos-humanos/amonestaciones')} isActive={pathname.startsWith('/recursos-humanos/amonestaciones')}>
                                    <FileWarning />
                                    <span>Amonestaciones</span>
                                </SidebarMenuSubButton>
                            </SidebarMenuSubItem>
                            )}
                                {hasPermission('rrhh-reclutamiento') && (
                            <SidebarMenuSubItem asChild>
                                <Collapsible defaultOpen={isSectionActive('/recursos-humanos/reclutamiento')}>
                                <CollapsibleTrigger asChild>
                                    <SidebarMenuButton>
                                        <UserSearch />
                                        <span>Reclutamiento</span>
                                        <ChevronDown className="ml-auto h-4 w-4 transition-transform group-data-[state=open]:rotate-180 group-data-[collapsible=icon]:hidden" />
                                    </SidebarMenuButton>
                                </CollapsibleTrigger>
                                <CollapsibleContent asChild>
                                    <SidebarMenuSub>
                                    <SidebarMenuSubItem>
                                        <SidebarMenuSubButton onClick={() => router.push('/recursos-humanos/reclutamiento')} isActive={pathname==='/recursos-humanos/reclutamiento'}>
                                        <span>Panel de Candidatos</span>
                                        </SidebarMenuSubButton>
                                    </SidebarMenuSubItem>
                                    <SidebarMenuSubItem>
                                        <SidebarMenuSubButton onClick={() => router.push('/recursos-humanos/reclutamiento/formularios')} isActive={pathname==='/recursos-humanos/reclutamiento/formularios'}>
                                        <FilePlus2 />
                                        <span>Formularios</span>
                                        </SidebarMenuSubButton>
                                    </SidebarMenuSubItem>
                                    <SidebarMenuSubItem>
                                        <SidebarMenuSubButton onClick={() => router.push('/recursos-humanos/reclutamiento/gestion-tests')} isActive={pathname==='/recursos-humanos/reclutamiento/gestion-tests'}>
                                        <TestTubeDiagonal />
                                        <span>Gestión de Tests</span>
                                        </SidebarMenuSubButton>
                                    </SidebarMenuSubItem>
                                    </SidebarMenuSub>
                                </CollapsibleContent>
                                </Collapsible>
                            </SidebarMenuSubItem>
                            )}
                            {hasPermission('rrhh-lms') && (
                            <SidebarMenuSubItem asChild>
                                <Collapsible defaultOpen={isSectionActive('/recursos-humanos/lms')}>
                                <CollapsibleTrigger asChild>
                                    <SidebarMenuButton>
                                        <GraduationCap />
                                        <span>Formación (LMS)</span>
                                        <ChevronDown className="ml-auto h-4 w-4 transition-transform group-data-[state=open]:rotate-180 group-data-[collapsible=icon]:hidden" />
                                    </SidebarMenuButton>
                                </CollapsibleTrigger>
                                <CollapsibleContent asChild>
                                    <SidebarMenuSub>
                                        <SidebarMenuSubItem>
                                        <SidebarMenuSubButton onClick={() => router.push('/recursos-humanos/lms/cursos')} isActive={pathname==='/recursos-humanos/lms/cursos'}>
                                            <span>Ver Cursos</span>
                                        </SidebarMenuSubButton>
                                    </SidebarMenuSubItem>
                                    <SidebarMenuSubItem>
                                        <SidebarMenuSubButton onClick={() => router.push('/recursos-humanos/lms/crear-curso')} isActive={pathname==='/recursos-humanos/lms/crear-curso'}>
                                            <span>Constructor de Cursos</span>
                                        </SidebarMenuSubButton>
                                    </SidebarMenuSubItem>
                                    <SidebarMenuSubItem>
                                        <SidebarMenuSubButton onClick={() => router.push('/recursos-humanos/lms/automatizacion')} isActive={pathname==='/recursos-humanos/lms/automatizacion'}>
                                        <Bot />
                                        <span>Automatización</span>
                                        </SidebarMenuSubButton>
                                    </SidebarMenuSubItem>
                                    </SidebarMenuSub>
                                </CollapsibleContent>
                                </Collapsible>
                            </SidebarMenuSubItem>
                            )}
                        </SidebarMenuSub>
                    </CollapsibleContent>
                </Collapsible>
            </SidebarMenuItem>
        )}
        
        {hasPermission('gestion') && (
            <SidebarMenuItem asChild>
                <Collapsible defaultOpen={isSectionActive('/gestion')} id="sidebar-gestion">
                    <CollapsibleTrigger asChild>
                        <SidebarMenuButton tooltip="Gestión">
                            <Building />
                            <span className="group-data-[collapsible=icon]:hidden">Gestión</span>
                            <ChevronDown className="ml-auto h-4 w-4 transition-transform group-data-[state=open]:rotate-180 group-data-[collapsible=icon]:hidden" />
                        </SidebarMenuButton>
                    </CollapsibleTrigger>
                    <CollapsibleContent asChild>
                        <SidebarMenuSub>
                            {hasPermission('ventas-clientes') && (
                            <SidebarMenuSubItem asChild>
                                <Collapsible>
                                    <CollapsibleTrigger asChild>
                                        <SidebarMenuButton tooltip="Ventas y Clientes">
                                            <Briefcase />
                                            <span className="group-data-[collapsible=icon]:hidden">Ventas y Clientes</span>
                                            <ChevronDown className="ml-auto h-4 w-4 transition-transform group-data-[state=open]:rotate-180 group-data-[collapsible=icon]:hidden" />
                                        </SidebarMenuButton>
                                    </CollapsibleTrigger>
                                    <CollapsibleContent asChild>
                                        <SidebarMenuSub>
                                            {hasPermission('gestion-campanas') && <SidebarMenuSubItem><SidebarMenuSubButton onClick={() => router.push('/gestion/campanas')} isActive={pathname==='/gestion/campanas'}><Megaphone /><span>Campañas</span></SidebarMenuSubButton></SidebarMenuSubItem>}
                                            {hasPermission('gestion-productos') && <SidebarMenuSubItem><SidebarMenuSubButton onClick={() => router.push('/gestion/productos')} isActive={pathname==='/gestion/productos'}><Package /><span>Productos</span></SidebarMenuSubButton></SidebarMenuSubItem>}
                                            {hasPermission('gestion-proveedores') && <SidebarMenuSubItem><SidebarMenuSubButton onClick={() => router.push('/gestion/proveedores')} isActive={pathname==='/gestion/proveedores'}><Landmark /><span>Proveedores</span></SidebarMenuSubButton></SidebarMenuSubItem>}
                                            {hasPermission('gestion-clientes') && <SidebarMenuSubItem><SidebarMenuSubButton onClick={() => router.push('/gestion/clientes')} isActive={pathname==='/gestion/clientes'}><Contact2 /><span>Clientes</span></SidebarMenuSubButton></SidebarMenuSubItem>}
                                            {hasPermission('gestion-equipos') && <SidebarMenuSubItem><SidebarMenuSubButton onClick={() => router.push('/gestion/equipos')} isActive={pathname==='/gestion/equipos'}><UsersIcon /><span>Equipos</span></SidebarMenuSubButton></SidebarMenuSubItem>}
                                            {hasPermission('gestion-ventas') && <SidebarMenuSubItem><SidebarMenuSubButton onClick={() => router.push('/gestion/ventas')} isActive={pathname==='/gestion/ventas'}><ShoppingCart /><span>Gestión de Ventas</span></SidebarMenuSubButton></SidebarMenuSubItem>}
                                        </SidebarMenuSub>
                                    </CollapsibleContent>
                                </Collapsible>
                            </SidebarMenuSubItem>
                            )}
                            {hasPermission('logistica') && (
                            <SidebarMenuSubItem asChild>
                            <Collapsible>
                                <CollapsibleTrigger asChild>
                                    <SidebarMenuButton tooltip="Logística y Operaciones">
                                        <LayoutGrid />
                                        <span className="group-data-[collapsible=icon]:hidden">Logística y Operaciones</span>
                                        <ChevronDown className="ml-auto h-4 w-4 transition-transform group-data-[state=open]:rotate-180 group-data-[collapsible=icon]:hidden" />
                                    </SidebarMenuButton>
                                </CollapsibleTrigger>
                                <CollapsibleContent asChild>
                                    <SidebarMenuSub>
                                            {hasPermission('gestion-pedidos') && <SidebarMenuSubItem><SidebarMenuSubButton onClick={() => router.push('/gestion/pedidos')} isActive={pathname==='/gestion/pedidos'}><FileCheck /><span>Gestión de Pedidos</span></SidebarMenuSubButton></SidebarMenuSubItem>}
                                            {hasPermission('gestion-inventario') && <SidebarMenuSubItem><SidebarMenuSubButton onClick={() => router.push('/gestion/inventario')} isActive={pathname==='/gestion/inventario'}><Warehouse /><span>Inventario</span></SidebarMenuSubButton></SidebarMenuSubItem>}
                                            {hasPermission('gestion-envios') && <SidebarMenuSubItem><SidebarMenuSubButton onClick={() => router.push('/gestion/envios')} isActive={pathname==='/gestion/envios'}><ArrowLeftRight /><span>Envíos</span></SidebarMenuSubButton></SidebarMenuSubItem>}
                                            {hasPermission('gestion-devoluciones') && <SidebarMenuSubItem><SidebarMenuSubButton onClick={() => router.push('/gestion/devoluciones')} isActive={pathname==='/gestion/devoluciones'}><Undo2 /><span>Devoluciones</span></SidebarMenuSubButton></SidebarMenuSubItem>}
                                    </SidebarMenuSub>
                                </CollapsibleContent>
                            </Collapsible>
                            </SidebarMenuSubItem>
                            )}
                            {hasPermission('operaciones-calidad') && (
                            <SidebarMenuSubItem asChild>
                            <Collapsible>
                                <CollapsibleTrigger asChild>
                                    <SidebarMenuButton tooltip="Operaciones y Calidad">
                                        <ShieldCheck />
                                        <span className="group-data-[collapsible=icon]:hidden">Operaciones y Calidad</span>
                                        <ChevronDown className="ml-auto h-4 w-4 transition-transform group-data-[state=open]:rotate-180 group-data-[collapsible=icon]:hidden" />
                                    </SidebarMenuButton>
                                </CollapsibleTrigger>
                                <CollapsibleContent asChild>
                                    <SidebarMenuSub>
                                        {hasPermission('gestion-ofertas') && <SidebarMenuSubItem><SidebarMenuSubButton onClick={() => router.push('/gestion/ofertas')} isActive={pathname==='/gestion/ofertas'}><Sparkles /><span>Ofertas a Clientes</span></SidebarMenuSubButton></SidebarMenuSubItem>}
                                        {hasPermission('gestion-control') && <SidebarMenuSubItem><SidebarMenuSubButton onClick={() => router.push('/gestion/control')} isActive={pathname==='/gestion/control'}><FileCheck /><span>Control de Ventas</span></SidebarMenuSubButton></SidebarMenuSubItem>}
                                            {hasPermission('gestion-dnc') && <SidebarMenuSubItem><SidebarMenuSubButton onClick={() => router.push('/gestion/dnc')} isActive={pathname==='/gestion/dnc'}><MicOff /><span>Gestión DNC</span></SidebarMenuSubButton></SidebarMenuSubItem>}
                                        {hasPermission('gestion-reciclaje') && <SidebarMenuSubItem><SidebarMenuSubButton onClick={() => router.push('/gestion/reciclaje')} isActive={pathname==='/gestion/reciclaje'}><Recycle /><span>Reciclaje de Leads</span></SidebarMenuSubButton></SidebarMenuSubItem>}
                                    </SidebarMenuSub>
                                </CollapsibleContent>
                            </Collapsible>
                            </SidebarMenuSubItem>
                            )}
                            {hasPermission('financiero') && (
                            <SidebarMenuSubItem asChild>
                                <Collapsible defaultOpen={isSectionActive('/gestion/facturacion') || isSectionActive('/gestion/liquidaciones')}>
                                    <CollapsibleTrigger asChild>
                                        <SidebarMenuButton tooltip="Financiero">
                                            <Banknote />
                                            <span className="group-data-[collapsible=icon]:hidden">Financiero</span>
                                            <ChevronDown className="ml-auto h-4 w-4 transition-transform group-data-[state=open]:rotate-180 group-data-[collapsible=icon]:hidden" />
                                        </SidebarMenuButton>
                                    </CollapsibleTrigger>
                                    <CollapsibleContent asChild>
                                        <SidebarMenuSub>
                                            {hasPermission('gestion-facturacion') && <SidebarMenuSubItem><SidebarMenuSubButton onClick={() => router.push('/gestion/facturacion')} isActive={pathname==='/gestion/facturacion'}><FileText /><span>Facturación</span></SidebarMenuSubButton></SidebarMenuSubItem>}
                                            {hasPermission('gestion-liquidaciones') && <SidebarMenuSubItem><SidebarMenuSubButton onClick={() => router.push('/gestion/liquidaciones')} isActive={pathname==='/gestion/liquidaciones'}><Banknote /><span>Liquidaciones</span></SidebarMenuSubButton></SidebarMenuSubItem>}
                                                {hasPermission('gestion-pagos-externos') && <SidebarMenuSubItem><SidebarMenuSubButton onClick={() => router.push('/gestion/pagos-externos')} isActive={pathname==='/gestion/pagos-externos'}><Landmark /><span>Pago a Externos</span></SidebarMenuSubButton></SidebarMenuSubItem>}
                                            {hasPermission('gestion-pagos-servicios') && <SidebarMenuSubItem><SidebarMenuSubButton onClick={() => router.push('/gestion/pagos-servicios')} isActive={pathname==='/gestion/pagos-servicios'}><Truck /><span>Pago de Servicios</span></SidebarMenuSubButton></SidebarMenuSubItem>}
                                            {hasPermission('gestion-contabilidad') && <SidebarMenuSubItem><SidebarMenuSubButton onClick={() => router.push('/gestion/contabilidad')} isActive={pathname==='/gestion/contabilidad'}><Calculator /><span>Contabilidad</span></SidebarMenuSubButton></SidebarMenuSubItem>}
                                        </SidebarMenuSub>
                                    </CollapsibleContent>
                                </Collapsible>
                            </SidebarMenuSubItem>
                            )}
                        </SidebarMenuSub>
                    </CollapsibleContent>
                </Collapsible>
            </SidebarMenuItem>
        )}
            {hasPermission('ajustes') && (
            <SidebarMenuItem asChild>
            <Collapsible defaultOpen={isSectionActive('/ajustes')}>
                <CollapsibleTrigger asChild>
                    <SidebarMenuButton tooltip="Ajustes">
                        <Settings />
                        <span className="group-data-[collapsible=icon]:hidden">Ajustes</span>
                        <ChevronDown className="ml-auto h-4 w-4 transition-transform group-data-[state=open]:rotate-180 group-data-[collapsible=icon]:hidden" />
                    </SidebarMenuButton>
                </CollapsibleTrigger>
                <CollapsibleContent asChild>
                    <SidebarMenuSub>
                        {hasPermission('ajustes-empresa') && <SidebarMenuSubItem><SidebarMenuSubButton onClick={() => router.push('/ajustes/empresa')} isActive={pathname==='/ajustes/empresa'}><Cog /><span>Configuración de Empresa</span></SidebarMenuSubButton></SidebarMenuSubItem>}
                        {hasPermission('ajustes-personalizar-marca') && <SidebarMenuSubItem><SidebarMenuSubButton onClick={() => router.push('/ajustes/personalizar-marca')} isActive={pathname.startsWith('/ajustes/personalizar-marca')}><Paintbrush /><span>Personalizar Marca</span></SidebarMenuSubButton></SidebarMenuSubItem>}
                        {hasPermission('ajustes-idioma') && <SidebarMenuSubItem><SidebarMenuSubButton onClick={() => router.push('/ajustes/idioma')} isActive={pathname==='/ajustes/idioma'}><Globe /><span>Idioma y Región</span></SidebarMenuSubButton></SidebarMenuSubItem>}
                        {hasPermission('ajustes-zeus') && <SidebarMenuSubItem><SidebarMenuSubButton onClick={() => router.push('/ajustes/zeus')} isActive={pathname==='/ajustes/zeus'}><Wifi /><span>Ajustes de Zeus</span></SidebarMenuSubButton></SidebarMenuSubItem>}
                        {hasPermission('ajustes-voss') && <SidebarMenuSubItem><SidebarMenuSubButton onClick={() => router.push('/ajustes/voss')} isActive={pathname==='/ajustes/voss'}><DollarSign /><span>Ajustes de Voss 3000</span></SidebarMenuSubButton></SidebarMenuSubItem>}
                        {hasPermission('ajustes-ia') && <SidebarMenuSubItem><SidebarMenuSubButton onClick={() => router.push('/ajustes/ia')} isActive={pathname==='/ajustes/ia'}><Brain /><span>Ajustes de IA</span></SidebarMenuSubButton></SidebarMenuSubItem>}
                        {hasPermission('ajustes-firma') && <SidebarMenuSubItem><SidebarMenuSubButton onClick={() => setIsSignatureDialogOpen(true)}><PenSquare /><span>Firma Digital</span></SidebarMenuSubButton></SidebarMenuSubItem>}
                        {hasPermission('ajustes-roles') && <SidebarMenuSubItem><SidebarMenuSubButton onClick={() => router.push('/ajustes/roles')} isActive={pathname==='/ajustes/roles'}><UsersIcon /><span>Roles y Permisos</span></SidebarMenuSubButton></SidebarMenuSubItem>}
                        {hasPermission('ajustes-gestion-documentos') && <SidebarMenuSubItem><SidebarMenuSubButton onClick={() => router.push('/ajustes/gestion-documentos')} isActive={pathname.startsWith('/ajustes/gestion-documentos')}><FileText /><span>Plantillas de Texto</span></SidebarMenuSubButton></SidebarMenuSubItem>}
                        {hasPermission('ajustes-code-editor') && <SidebarMenuSubItem><SidebarMenuSubButton onClick={() => router.push('/ajustes/code-editor')} isActive={pathname.startsWith('/ajustes/code-editor')}><Code /><span>Editor de Código</span></SidebarMenuSubButton></SidebarMenuSubItem>}
                        {hasPermission('ajustes-restaurar') && <SidebarMenuSubItem><SidebarMenuSubButton onClick={() => router.push('/ajustes/restaurar')} isActive={pathname.startsWith('/ajustes/restaurar')}><History /><span>Restaurar y Logs</span></SidebarMenuSubButton></SidebarMenuSubItem>}
                    </SidebarMenuSub>
                </CollapsibleContent>
            </Collapsible>
            </SidebarMenuItem>
            )}
    </SidebarMenu>
);

const SuperAdminMenu = ({ hasPermission, router, pathname, isSectionActive }: any) => (
    <SidebarMenu>
        {hasPermission('super-admin-dashboard') && (
           <SidebarMenuItem>
               <SidebarMenuButton tooltip="Dashboard Global" onClick={() => router.push('/super-admin/dashboard')} isActive={pathname === '/super-admin/dashboard'}>
                   <BarChart2 />
                   <span className="group-data-[collapsible=icon]:hidden">Dashboard Global</span>
               </SidebarMenuButton>
           </SidebarMenuItem>
        )}
       {hasPermission('super-admin-clientes') && (
           <SidebarMenuItem>
               <SidebarMenuButton tooltip="Gestión de Clientes" onClick={() => router.push('/super-admin/clientes')} isActive={pathname.startsWith('/super-admin/clientes')}>
                   <UsersIcon />
                   <span className="group-data-[collapsible=icon]:hidden">Gestión de Clientes</span>
               </SidebarMenuButton>
           </SidebarMenuItem>
       )}
       {hasPermission('super-admin-marketing') && (
            <SidebarMenuItem asChild>
                <Collapsible defaultOpen={isSectionActive('/super-admin/marketing')}>
                    <CollapsibleTrigger asChild>
                        <SidebarMenuButton tooltip="Marketing">
                            <Megaphone />
                            <span className="group-data-[collapsible=icon]:hidden">Marketing</span>
                            <ChevronDown className="ml-auto h-4 w-4 transition-transform group-data-[state=open]:rotate-180 group-data-[collapsible=icon]:hidden" />
                        </SidebarMenuButton>
                    </CollapsibleTrigger>
                    <CollapsibleContent asChild>
                        <SidebarMenuSub>
                             <SidebarMenuSubItem>
                                <SidebarMenuSubButton onClick={() => router.push('/super-admin/marketing/orchestrator')} isActive={pathname.startsWith('/super-admin/marketing/orchestrator')}>
                                    <BrainCircuit />
                                    <span>Orquestador de Campañas</span>
                                </SidebarMenuSubButton>
                            </SidebarMenuSubItem>
                            <SidebarMenuSubItem>
                                <SidebarMenuSubButton onClick={() => router.push('/super-admin/marketing/pipeline')} isActive={pathname.startsWith('/super-admin/marketing/pipeline')}>
                                    <UsersIcon />
                                    <span>Pipeline de Ventas</span>
                                </SidebarMenuSubButton>
                            </SidebarMenuSubItem>
                            <SidebarMenuSubItem>
                                <SidebarMenuSubButton onClick={() => router.push('/super-admin/marketing/captacion')} isActive={pathname.startsWith('/super-admin/marketing/captacion')}>
                                    <DraftingCompass />
                                    <span>Creador Webs</span>
                                </SidebarMenuSubButton>
                            </SidebarMenuSubItem>
                        </SidebarMenuSub>
                    </CollapsibleContent>
                </Collapsible>
            </SidebarMenuItem>
        )}
         {hasPermission('super-admin-contabilidad') && (
            <SidebarMenuItem asChild>
                 <Collapsible defaultOpen={isSectionActive('/super-admin/contabilidad')}>
                    <CollapsibleTrigger asChild>
                        <SidebarMenuButton tooltip="Contabilidad">
                            <Calculator />
                            <span className="group-data-[collapsible=icon]:hidden">Contabilidad</span>
                            <ChevronDown className="ml-auto h-4 w-4 transition-transform group-data-[state=open]:rotate-180 group-data-[collapsible=icon]:hidden" />
                        </SidebarMenuButton>
                    </CollapsibleTrigger>
                    <CollapsibleContent asChild>
                        <SidebarMenuSub>
                             <SidebarMenuSubItem>
                                <SidebarMenuSubButton onClick={() => router.push('/super-admin/contabilidad')} isActive={pathname === '/super-admin/contabilidad'}>
                                    <span>Panel General</span>
                                </SidebarMenuSubButton>
                            </SidebarMenuSubItem>
                            {hasPermission('super-admin-facturacion') && (
                                <SidebarMenuSubItem>
                                    <SidebarMenuSubButton onClick={() => router.push('/super-admin/contabilidad/facturacion')} isActive={pathname.startsWith('/super-admin/contabilidad/facturacion')}>
                                        <FileText />
                                        <span>Facturación</span>
                                    </SidebarMenuSubButton>
                                </SidebarMenuSubItem>
                            )}
                            {hasPermission('super-admin-analisis') && (
                                <SidebarMenuSubItem>
                                    <SidebarMenuSubButton onClick={() => router.push('/super-admin/contabilidad/analisis-estrategico')} isActive={pathname.startsWith('/super-admin/contabilidad/analisis-estrategico')}>
                                        <BrainCircuit />
                                        <span>Análisis Estratégico</span>
                                    </SidebarMenuSubButton>
                                </SidebarMenuSubItem>
                            )}
                        </SidebarMenuSub>
                    </CollapsibleContent>
                </Collapsible>
            </SidebarMenuItem>
        )}
        {hasPermission('super-admin-soporte') && (
           <SidebarMenuItem>
               <SidebarMenuButton tooltip="Tickets de Soporte" onClick={() => router.push('/super-admin/soporte')} isActive={pathname.startsWith('/super-admin/soporte')}>
                   <MessageSquare />
                   <span className="group-data-[collapsible=icon]:hidden">Soporte</span>
               </SidebarMenuButton>
           </SidebarMenuItem>
        )}
       {hasPermission('super-admin-configuracion') && (
           <SidebarMenuItem asChild>
                <Collapsible defaultOpen={isSectionActive('/super-admin/configuracion')}>
                    <CollapsibleTrigger asChild>
                        <SidebarMenuButton tooltip="Configuración Plataforma">
                            <Settings />
                            <span className="group-data-[collapsible=icon]:hidden">Configuración</span>
                            <ChevronDown className="ml-auto h-4 w-4 transition-transform group-data-[state=open]:rotate-180 group-data-[collapsible=icon]:hidden" />
                        </SidebarMenuButton>
                    </CollapsibleTrigger>
                    <CollapsibleContent asChild>
                        <SidebarMenuSub>
                            <SidebarMenuSubItem>
                                <SidebarMenuSubButton onClick={() => router.push('/super-admin/configuracion')} isActive={pathname === '/super-admin/configuracion'}>
                                    <span>Ajustes Generales</span>
                                </SidebarMenuSubButton>
                            </SidebarMenuSubItem>
                             {hasPermission('super-admin-roles') && (
                                <SidebarMenuSubItem>
                                    <SidebarMenuSubButton onClick={() => router.push('/super-admin/configuracion/roles')} isActive={pathname.startsWith('/super-admin/configuracion/roles')}>
                                        <UsersIcon />
                                        <span>Roles y Permisos</span>
                                    </SidebarMenuSubButton>
                                </SidebarMenuSubItem>
                             )}
                             {hasPermission('ajustes-gestion-documentos') && (
                                <SidebarMenuSubItem>
                                    <SidebarMenuSubButton onClick={() => router.push('/ajustes/gestion-documentos')} isActive={pathname.startsWith('/ajustes/gestion-documentos')}>
                                        <FileText />
                                        <span>Plantillas de Texto</span>
                                    </SidebarMenuSubButton>
                                </SidebarMenuSubItem>
                             )}
                        </SidebarMenuSub>
                    </CollapsibleContent>
                </Collapsible>
           </SidebarMenuItem>
       )}
   </SidebarMenu>
);

const superAdminRoles = ['Super Admin', 'Marketing', 'Soporte N1 (Junior)', 'Soporte N2 (Senior)', 'Soporte N3 (Experto)', 'Contabilidad'];

export function MainLayout({ children }: { children: React.ReactNode }) {
    const { user, userRoles, currentRole, setCurrentRole, menuPermissions: permissions } = useAuth();
    const router = useRouter();
    const pathname = usePathname();
    const { theme, setTheme } = useTheme();
    const [isUserDialogOpen, setIsUserDialogOpen] = useState(false);
    const [isSignatureDialogOpen, setIsSignatureDialogOpen] = useState(false);
    const [isHelpOpen, setIsHelpOpen] = useState(false);
    
    useEffect(() => {
        const specialRoles = ['Proveedor CRM', 'Proveedor Synergy', 'Cliente'];
        const mainAppRoles = ['Master', 'Coordinador', 'Comercial Interno', 'Comercial Externo', 'Backoffice', 'Financiero', 'Responsable de RRHH', 'Reclutador', 'Vendedor en Pruebas'];

        const isSpecialPath = pathname.startsWith('/proveedor');
        const isClientPath = pathname.startsWith('/cliente');
        const isSuperAdminPath = pathname.startsWith('/super-admin');
        const isSharedPath = pathname.startsWith('/ajustes');
        const isMainAppPath = !isSpecialPath && !isSuperAdminPath && !isClientPath && !isSharedPath;
        
        let targetPath = '';

        if (specialRoles.includes(currentRole) && !isSpecialPath && !isClientPath) {
            if (currentRole === 'Proveedor CRM') targetPath = '/proveedor/dashboard';
            if (currentRole === 'Proveedor Synergy') targetPath = '/proveedor-synergy/dashboard';
            if (currentRole === 'Cliente') targetPath = '/cliente/acceso';
        } else if (superAdminRoles.includes(currentRole) && !isSuperAdminPath && !isSharedPath) {
            targetPath = '/';
        } else if (mainAppRoles.includes(currentRole) && (isSpecialPath || isSuperAdminPath || isClientPath)) {
             if (pathname !== '/') targetPath = '/';
        }
        
        if (targetPath && pathname !== targetPath) {
            router.push(targetPath);
        }
    }, [currentRole, pathname, router]);

    const noLayoutPaths = ['/login', '/landing', '/cliente/acceso', '/ofertas/empleo/agente-ventas'];
    if (noLayoutPaths.some(p => pathname.startsWith(p)) || ['Proveedor CRM', 'Proveedor Synergy', 'Cliente'].includes(currentRole)) {
        return <>{children}</>;
    }
    
    const isSectionActive = (sectionPath: string) => pathname.startsWith(sectionPath);
    const hasPermission = (menuId: string) => permissions.includes(menuId);
    
    const renderMenu = () => {
        const isSuperAdminView = superAdminRoles.includes(currentRole);
        const shouldShowMainAppMenu = isSuperAdminView || permissions.some(p => !p.startsWith('super-admin-'));
        
        return (
            <>
                {shouldShowMainAppMenu && (
                    <MainAppMenu hasPermission={hasPermission} router={router} isSectionActive={isSectionActive} pathname={pathname} setIsSignatureDialogOpen={setIsSignatureDialogOpen} />
                )}
                {isSuperAdminView && <SuperAdminMenu hasPermission={hasPermission} router={router} pathname={pathname} isSectionActive={isSectionActive} />}
            </>
        )
    };
    
    const getHeader = () => {
        if (superAdminRoles.includes(currentRole)) {
            return { icon: <ShieldCheck className="h-6 w-6" />, title: 'Panel Super Admin' };
        }
        return { icon: <Briefcase className="h-6 w-6" />, title: 'Synergy Sales Hub' };
    }
    
    const headerInfo = getHeader();


  return (
    <SidebarProvider>
      <Sidebar>
        <SidebarHeader>
           <div className="flex items-center gap-2 p-2 group-data-[collapsible=icon]:justify-center">
            <div className="p-2 rounded-full bg-primary text-primary-foreground">
                {headerInfo.icon}
            </div>
            <h1 className="text-lg font-semibold group-data-[collapsible=icon]:hidden">{headerInfo.title}</h1>
           </div>
        </SidebarHeader>
        <SidebarContent>
            {renderMenu()}
        </SidebarContent>
      </Sidebar>
      <SidebarInset>
        <header className="flex items-center justify-between p-4 border-b">
            <div className="flex items-center gap-2">
                 {userRoles.length > 1 && (
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="outline" size="sm">
                                <ArrowRightLeft className="mr-2 h-4 w-4" />
                                <span>Vista: {currentRole}</span>
                                <ChevronDown className="ml-2 h-4 w-4" />
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                            <DropdownMenuLabel>Cambiar Vista</DropdownMenuLabel>
                            <DropdownMenuSeparator />
                            {userRoles.map((role) => (
                                <DropdownMenuItem key={role} onSelect={() => setCurrentRole(role)}>
                                    {role}
                                </DropdownMenuItem>
                            ))}
                        </DropdownMenuContent>
                    </DropdownMenu>
                )}
                 <Button variant="ghost" size="icon" onClick={() => setIsHelpOpen(true)}>
                    <HelpCircle className="h-5 w-5" />
                </Button>
            </div>
            <div className="flex items-center gap-2">
                 <Button variant="ghost" size="icon" onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}>
                    <Sun className="h-5 w-5 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
                    <Moon className="absolute h-5 w-5 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
                    <span className="sr-only">Cambiar tema</span>
                </Button>
                 <Avatar className="h-8 w-8">
                    <AvatarFallback>{user?.name?.charAt(0) ?? 'U'}</AvatarFallback>
                </Avatar>
                <span className="font-medium text-sm">{user?.name}</span>
            </div>
        </header>
        <main className="flex-1 overflow-auto min-w-0">
            {children}
        </main>
      </SidebarInset>
      <UserCreationDialog open={isUserDialogOpen} onOpenChange={setIsUserDialogOpen} />
      <SignatureCreationDialog open={isSignatureDialogOpen} onOpenChange={setIsSignatureDialogOpen} onSignatureSave={(data) => console.log(data)} />
      <HelpPanel open={isHelpOpen} onOpenChange={setIsHelpOpen} role={currentRole} />
      <Toaster />
    </SidebarProvider>
  )
}

    