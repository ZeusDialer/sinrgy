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
  Collapsible,
  CollapsibleTrigger,
  CollapsibleContent,
  SidebarMenuSub,
  SidebarMenuSubItem,
  SidebarMenuSubButton
} from "@/components/ui/sidebar";
import { User, Briefcase, BarChart2, HelpCircle, Bell, FileUp, FileText, MicOff, Settings, Cog, ChevronDown, ArrowRightLeft } from "lucide-react";
import { useState } from "react";
import { HelpPanel } from "@/components/help-panel";
import { useAuth } from "@/context/auth-context";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";

export default function ProveedorLayout({
  children,
}: {
  children: React.ReactNode
}) {
    const { user, userRoles, currentRole, setCurrentRole, logout } = useAuth();
    const router = useRouter();
    const [isHelpOpen, setIsHelpOpen] = useState(false);
    
  return (
    <SidebarProvider>
      <Sidebar>
        <SidebarHeader>
           <div className="flex items-center gap-2 p-2 group-data-[collapsible=icon]:justify-center">
            <div className="p-2 rounded-full bg-primary text-primary-foreground">
                <Briefcase className="h-6 w-6" />
            </div>
            <h1 className="text-lg font-semibold group-data-[collapsible=icon]:hidden">Synergy Sales Hub</h1>
           </div>
        </SidebarHeader>
        <SidebarContent>
            <SidebarMenu>
                <SidebarMenuItem>
                    <SidebarMenuButton tooltip="Dashboard" onClick={() => router.push('/proveedor/dashboard')}>
                        <BarChart2 />
                        <span className="group-data-[collapsible=icon]:hidden">Dashboard</span>
                    </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                    <SidebarMenuButton tooltip="Notificaciones" onClick={() => router.push('/proveedor/notificaciones')}>
                        <Bell />
                        <span className="group-data-[collapsible=icon]:hidden">Notificaciones</span>
                    </SidebarMenuButton>
                </SidebarMenuItem>
                    <SidebarMenuItem>
                    <SidebarMenuButton tooltip="Liquidaciones" onClick={() => router.push('/proveedor/liquidaciones')}>
                        <FileUp />
                        <span className="group-data-[collapsible=icon]:hidden">Liquidaciones</span>
                    </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                    <SidebarMenuButton tooltip="Facturación" onClick={() => router.push('/proveedor/facturacion')}>
                        <FileText />
                        <span className="group-data-[collapsible=icon]:hidden">Facturación</span>
                    </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                    <SidebarMenuButton onClick={() => router.push('/gestion/dnc')} tooltip="Gestión DNC">
                        <MicOff />
                        <span className="group-data-[collapsible=icon]:hidden">Gestión DNC</span>
                    </SidebarMenuButton>
                </SidebarMenuItem>
                 <SidebarMenuItem asChild>
                   <Collapsible>
                        <CollapsibleTrigger asChild>
                            <SidebarMenuButton>
                                <Settings />
                                <span className="group-data-[collapsible=icon]:hidden">Ajustes</span>
                                <ChevronDown className="ml-auto h-4 w-4 transition-transform group-data-[state=open]:rotate-180 group-data-[collapsible=icon]:hidden" />
                            </SidebarMenuButton>
                        </CollapsibleTrigger>
                        <CollapsibleContent asChild>
                            <SidebarMenuSub>
                                <SidebarMenuSubItem>
                                    <SidebarMenuSubButton onClick={() => router.push('/proveedor/ajustes')}>
                                        <Cog />
                                        <span>Ajustes de Zeus</span>
                                    </SidebarMenuSubButton>
                                </SidebarMenuSubItem>
                            </SidebarMenuSub>
                        </CollapsibleContent>
                   </Collapsible>
                </SidebarMenuItem>
                <SidebarMenuItem>
                    <SidebarMenuButton onClick={() => setIsHelpOpen(true)} tooltip="Ayuda">
                        <HelpCircle />
                        <span className="group-data-[collapsible=icon]:hidden">Ayuda</span>
                    </SidebarMenuButton>
                </SidebarMenuItem>
            </SidebarMenu>
        </SidebarContent>
      </Sidebar>
      <SidebarInset>
        <header className="flex items-center justify-between p-4 border-b">
            <h1 className="text-xl font-semibold">Portal de Proveedores</h1>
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
                 <User />
            </div>
        </header>
        {children}
      </SidebarInset>
      <HelpPanel open={isHelpOpen} onOpenChange={setIsHelpOpen} role={currentRole} />
    </SidebarProvider>
  )
}