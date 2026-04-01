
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
import { User, Briefcase, BarChart2, Bell, FileText, ArrowRightLeft, ChevronDown, PackageSearch, Sparkles } from "lucide-react";
import { useAuth } from "@/context/auth-context";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";


export default function ClienteLayout({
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
            <h1 className="text-lg font-semibold group-data-[collapsible=icon]:hidden">Portal de Cliente</h1>
           </div>
        </SidebarHeader>
        <SidebarContent>
            <SidebarMenu>
                 <SidebarMenuItem>
                    <SidebarMenuButton tooltip="Ofertas Especiales" onClick={() => router.push('/cliente/ofertas')}>
                        <Sparkles />
                        <span className="group-data-[collapsible=icon]:hidden">Ofertas</span>
                    </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                    <SidebarMenuButton tooltip="Mis Servicios" onClick={() => router.push('/cliente/dashboard')}>
                        <BarChart2 />
                        <span className="group-data-[collapsible=icon]:hidden">Mis Servicios</span>
                    </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                    <SidebarMenuButton tooltip="Seguimiento de Pedidos" onClick={() => router.push('/cliente/seguimiento')}>
                        <PackageSearch />
                        <span className="group-data-[collapsible=icon]:hidden">Seguimiento</span>
                    </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                    <SidebarMenuButton tooltip="Facturación">
                        <FileText />
                        <span className="group-data-[collapsible=icon]:hidden">Facturación</span>
                    </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                    <SidebarMenuButton tooltip="Notificaciones" onClick={() => router.push('/cliente/notificaciones')}>
                        <Bell />
                        <span className="group-data-[collapsible=icon]:hidden">Notificaciones</span>
                    </SidebarMenuButton>
                </SidebarMenuItem>
            </SidebarMenu>
        </SidebarContent>
      </Sidebar>
      <SidebarInset>
        <header className="flex items-center justify-between p-4 border-b">
            <h1 className="text-xl font-semibold">Bienvenido, {user?.name}</h1>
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
                    <AvatarFallback>{user?.name?.charAt(0) ?? 'C'}</AvatarFallback>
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
