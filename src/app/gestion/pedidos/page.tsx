"use client";

import { PedidosProvider } from "@/hooks/usePedidos";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { List, KanbanSquare } from "lucide-react";
import PedidosKanbanView from "./kanban-view";
import PedidosTableView from "./table-view";

export default function GestionPedidosPage() {
  return (
    <PedidosProvider>
      <div className="flex-1 space-y-6 p-4 md:p-8">
        <Card>
          <CardHeader>
             <div className="flex justify-between items-center">
                <div>
                  <CardTitle>Gestión de Pedidos</CardTitle>
                  <CardDescription>Supervisa y gestiona el ciclo de vida de cada pedido.</CardDescription>
                </div>
             </div>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="tabla" className="w-full">
              <TabsList>
                <TabsTrigger value="tabla"><List className="w-4 h-4 mr-2"/>Vista de Tabla</TabsTrigger>
                <TabsTrigger value="kanban"><KanbanSquare className="w-4 h-4 mr-2"/>Vista Kanban</TabsTrigger>
              </TabsList>
              <TabsContent value="tabla" className="pt-4">
                <PedidosTableView />
              </TabsContent>
              <TabsContent value="kanban" className="pt-4">
                <PedidosKanbanView />
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </PedidosProvider>
  );
}
