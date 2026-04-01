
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
  Collapsible,
  CollapsibleTrigger,
  CollapsibleContent,
  SidebarMenuSub,
  SidebarMenuSubItem,
  SidebarMenuSubButton,
} from "@/components/ui/sidebar";
import { User, Briefcase, BarChart2, Settings, Users as UsersIcon, FileText, MessageSquare, ShieldCheck, Sun, Moon, Megaphone, DraftingCompass, ChevronDown, BrainCircuit, Calculator } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/auth-context";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useTheme } from "@/context/theme-provider";
import { Toaster } from "@/components/ui/toaster";

const SuperAdminMenu = ({ hasPermission, router, pathname, isSectionActive }: { hasPermission: (id: string) => boolean, router: any, pathname: string, isSectionActive: (path: string) => boolean }) => (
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
                <Collapsible defaultOpen={isSectionActive('/super-admin/configuracion') || isSectionActive('/ajustes/gestion-documentos')}>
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
                                <SidebarMenuSubButton onClick={() => router.push('/super-admin/configuracion')} isActive={pathname.startsWith('/super-admin/configuracion')}>
                                    <span>Ajustes Generales</span>
                                </SidebarMenuSubButton>
                            </SidebarMenuSubItem>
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


export default function SuperAdminLayout({ children }: { children: React.ReactNode }) {
    const { user, currentRole } = useAuth();
    const router = useRouter();
    const pathname = usePathname();
    const { theme, setTheme } = useTheme();
    const { menuPermissions: permissions } = useAuth();
    
    const hasPermission = (menuId: string) => permissions.includes(menuId);
    
    const headerInfo = { icon: <ShieldCheck className="h-6 w-6" />, title: 'Panel Super Admin' };
    
    const isSectionActive = (sectionPath: string) => pathname.startsWith(sectionPath);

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
            <SuperAdminMenu hasPermission={hasPermission} router={router} pathname={pathname} isSectionActive={isSectionActive}/>
        </SidebarContent>
      </Sidebar>
      <SidebarInset>
        <header className="flex items-center justify-between p-4 border-b">
            <h1 className="text-xl font-semibold">Bienvenido, {user?.name || currentRole}</h1>
            <div className="flex items-center gap-2">
                 <Button variant="ghost" size="icon" onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}>
                    <Sun className="h-5 w-5 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
                    <Moon className="absolute h-5 w-5 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
                    <span className="sr-only">Cambiar tema</span>
                </Button>
                 <Avatar className="h-8 w-8">
                    <AvatarFallback>{user?.name?.charAt(0) ?? 'SA'}</AvatarFallback>
                </Avatar>
                <span className="font-medium text-sm">{user?.name}</span>
            </div>
        </header>
        <main className="flex-1 overflow-auto p-4 md:p-6 space-y-6">
            {children}
        </main>
      </SidebarInset>
      <Toaster />
    </SidebarProvider>
  )
}
