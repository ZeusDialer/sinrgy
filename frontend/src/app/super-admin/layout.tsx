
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
import { User, Briefcase, BarChart2, Settings, Users as UsersIcon, FileText, MessageSquare, ShieldCheck, Sun, Moon, Megaphone, DraftingCompass, ChevronDown } from "lucide-react";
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
        {hasPermission('super-admin-facturacion') && (
           <SidebarMenuItem>
               <SidebarMenuButton tooltip="Facturación y Consumo" onClick={() => router.push('/super-admin/facturacion')} isActive={pathname.startsWith('/super-admin/facturacion')}>
                   <FileText />
                   <span className="group-data-[collapsible=icon]:hidden">Facturación y Consumo</span>
               </SidebarMenuButton>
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
           <SidebarMenuItem>
               <SidebarMenuButton tooltip="Configuración Plataforma" onClick={() => router.push('/super-admin/configuracion')} isActive={pathname.startsWith('/super-admin/configuracion')}>
                   <Settings />
                   <span className="group-data-[collapsible=icon]:hidden">Configuración</span>
               </SidebarMenuButton>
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
        <main className="flex-1 overflow-auto p-6">
            {children}
        </main>
      </SidebarInset>
      <Toaster />
    </SidebarProvider>
  )
}
