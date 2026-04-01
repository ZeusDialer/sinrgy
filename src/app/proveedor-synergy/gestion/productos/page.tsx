
"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PlusCircle, Upload } from "lucide-react";
import { ProductCreationDialog } from "@/components/product-creation-dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

// Mock data: products are now grouped under campaigns
const campaignsWithProducts = [
  {
    id: "camp-1",
    name: "Campaña Verano Luz y Gas",
    products: [
      { id: "prod_001", name: "Luz - Tarifa Plana 24h", type: "Luz", price: 45.00, companyCommission: 10.00, agentCommission: 20.00, externalCommission: 25.00 },
      { id: "prod_002", name: "Gas - RL.2 Invierno", type: "Gas", price: 30.00, companyCommission: 5.00, agentCommission: 15.00, externalCommission: 18.00 },
      { id: "prod_004", name: "Luz - Tarifa Negocios", type: "Luz", price: 120.00, companyCommission: 25.00, agentCommission: 50.00, externalCommission: 60.00 },
    ],
  },
  {
    id: "camp-2",
    name: "Campaña Ahorro Telefonía",
    products: [
      { id: "prod_003", name: "Telefonía - Fibra + Móvil", type: "Telefonía", price: 39.99, companyCommission: 15.00, agentCommission: 30.00, externalCommission: 35.00 },
    ],
  },
   {
    id: "camp-3",
    name: "Campaña Pymes Septiembre",
    products: [],
  },
];


export default function GestionProductosPage() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const getBadgeVariant = (type: string) => {
    switch (type) {
        case 'Luz': return 'default';
        case 'Gas': return 'secondary';
        case 'Telefonía': return 'outline';
        default: return 'default';
    }
  }

  return (
    <div className="flex flex-1 flex-col p-4 md:p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
            <h1 className="text-3xl font-bold">Gestión de Productos</h1>
            <p className="text-muted-foreground">
                Crea y administra los productos y acuerdos comerciales de tus campañas.
            </p>
        </div>
        <div className="flex gap-2">
            <Button variant="outline">
                <Upload className="mr-2 h-4 w-4" />
                Carga Masiva
            </Button>
            <ProductCreationDialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <Button onClick={() => setIsDialogOpen(true)}>
                    <PlusCircle className="mr-2 h-4 w-4" />
                    Crear Producto Nuevo
                </Button>
            </ProductCreationDialog>
        </div>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Listado de Productos por Campaña</CardTitle>
          <CardDescription>Estos son los acuerdos comerciales que se pueden asignar a los usuarios, agrupados por su campaña correspondiente.</CardDescription>
        </CardHeader>
        <CardContent>
          <Accordion type="multiple" className="w-full" defaultValue={campaignsWithProducts.map(c => c.id)}>
            {campaignsWithProducts.map(campaign => (
                <AccordionItem value={campaign.id} key={campaign.id}>
                    <AccordionTrigger className="text-lg font-medium hover:no-underline">
                        <div className="flex items-center gap-4">
                            <span>{campaign.name}</span>
                            <Badge variant="outline">{campaign.products.length} productos</Badge>
                        </div>
                    </AccordionTrigger>
                    <AccordionContent>
                        {campaign.products.length > 0 ? (
                             <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Nombre</TableHead>
                                        <TableHead>Tipo</TableHead>
                                        <TableHead>Precio Venta (€)</TableHead>
                                        <TableHead>Comisión Empresa (€)</TableHead>
                                        <TableHead>Comisión Agente (€)</TableHead>
                                        <TableHead>Comisión Externo (€)</TableHead>
                                        <TableHead>Total Contabilidad (€)</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {campaign.products.map((product) => {
                                        const totalContabilidad = product.price - product.agentCommission;
                                        return (
                                            <TableRow key={product.id}>
                                                <TableCell className="font-medium">{product.name}</TableCell>
                                                <TableCell>
                                                    <Badge variant={getBadgeVariant(product.type) as any}>{product.type}</Badge>
                                                </TableCell>
                                                <TableCell>{product.price.toFixed(2)}</TableCell>
                                                <TableCell>{product.companyCommission.toFixed(2)}</TableCell>
                                                <TableCell>{product.agentCommission.toFixed(2)}</TableCell>
                                                <TableCell>{product.externalCommission.toFixed(2)}</TableCell>
                                                <TableCell className="font-semibold">{totalContabilidad.toFixed(2)}</TableCell>
                                            </TableRow>
                                        )
                                    })}
                                </TableBody>
                            </Table>
                        ) : (
                             <div className="text-center py-6 px-4 border-2 border-dashed rounded-lg">
                                <h3 className="text-md font-medium">No hay productos en esta campaña</h3>
                                <p className="text-sm text-muted-foreground">
                                    Crea un producto nuevo y asígnalo a esta campaña.
                                </p>
                            </div>
                        )}
                    </AccordionContent>
                </AccordionItem>
            ))}
          </Accordion>
        </CardContent>
      </Card>
    </div>
  );
}
