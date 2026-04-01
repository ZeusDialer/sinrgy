
"use client";

import { useRouter } from "next/navigation";
import {
  Sidebar,
  SidebarProvider,
  SidebarInset,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarContent,
} from "@/components/ui/sidebar";
import { User, Briefcase, BarChart2, Settings, ChevronDown, ArrowRightLeft, Megaphone, HandCoins, FileText } from "lucide-react";
import { useState } from "react";
import { useAuth } from "@/context/auth-context";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

export default function ProveedorSynergyLayout({
  children,
}: {
  children: React.ReactNode
}) {
    const { user, userRoles, currentRole, setCurrentRole } = useAuth();
    const router = useRouter();
    
  return (
    <SidebarProvider>
      <Sidebar>
        <SidebarHeader>
           <div className="flex items-center gap-2 p-2 group-data-[collapsible=icon]:justify-center">
            <div className="p-2 rounded-full bg-primary text-primary-foreground">
                <Briefcase className="h-6 w-6" />
            </div>
            <h1 className="text-lg font-semibold group-data-[collapsible=icon]:hidden">Portal Proveedor Synergy</h1>
           </div>
        </SidebarHeader>
        <SidebarContent>
            <SidebarMenu>
                 <SidebarMenuItem>
                    <SidebarMenuButton tooltip="Dashboard" onClick={() => router.push('/proveedor-synergy/dashboard')}>
                        <BarChart2 />
                        <span className="group-data-[collapsible=icon]:hidden">Dashboard</span>
                    </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                    <SidebarMenuButton tooltip="Gestión de Campañas" onClick={() => router.push('/proveedor-synergy/gestion/campanas')}>
                        <Megaphone />
                        <span className="group-data-[collapsible=icon]:hidden">Mis Campañas</span>
                    </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                    <SidebarMenuButton tooltip="Liquidaciones" onClick={() => router.push('/proveedor-synergy/liquidaciones')}>
                        <HandCoins />
                        <span className="group-data-[collapsible=icon]:hidden">Liquidaciones</span>
                    </SidebarMenuButton>
                </SidebarMenuItem>
                 <SidebarMenuItem>
                    <SidebarMenuButton tooltip="Facturación" onClick={() => router.push('/proveedor-synergy/facturacion')}>
                        <FileText />
                        <span className="group-data-[collapsible=icon]:hidden">Facturación</span>
                    </SidebarMenuButton>
                </SidebarMenuItem>
                 <SidebarMenuItem>
                    <SidebarMenuButton tooltip="Ajustes de API" onClick={() => router.push('/proveedor-synergy/ajustes')}>
                        <Settings />
                        <span className="group-data-[collapsible=icon]:hidden">Ajustes API</span>
                    </SidebarMenuButton>
                </SidebarMenuItem>
            </SidebarMenu>
        </SidebarContent>
      </Sidebar>
      <SidebarInset>
        <header className="flex items-center justify-between p-4 border-b">
            <h1 className="text-xl font-semibold">Portal Proveedor Synergy</h1>
            <div className="flex items-center gap-4">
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
                 <Avatar className="h-8 w-8">
                    <AvatarFallback>{user?.name?.charAt(0) ?? 'P'}</AvatarFallback>
                </Avatar>
            </div>
        </header>
        <main className="p-6">
            {children}
        </main>
      </SidebarInset>
    </SidebarProvider>
  )
}
