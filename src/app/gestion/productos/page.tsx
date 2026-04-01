
"use client";

import { useState, useMemo, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PlusCircle, Upload, Map, ArrowUpDown } from "lucide-react";
import { ProductCreationDialog } from "@/components/product-creation-dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Tour, TourStep } from "@/components/ui/tour";
import { ProductUploadDialog } from "@/components/product-upload-dialog";
import { getCampaignsWithProducts, type CampaignWithProducts, type Product } from "@/services/productos";

const tourSteps: TourStep[] = [
    {
        selector: '#products-title',
        title: 'Gestión de Productos',
        content: 'En esta sección se definen todos los productos, servicios o acuerdos comerciales que se pueden vender, junto con sus comisiones asociadas.',
    },
    {
        selector: '#create-product-btn',
        title: 'Crear Producto Nuevo',
        content: 'Utiliza este botón para abrir un formulario detallado y crear un nuevo producto. Podrás definir su precio, comisiones, condiciones de clawback y a qué campañas pertenece.',
    },
    {
        selector: '#bulk-upload-btn',
        title: 'Carga Masiva',
        content: 'Si tienes un listado de productos en un fichero Excel o CSV, puedes importarlos todos de una vez para agilizar la configuración.',
    },
    {
        selector: '#products-accordion',
        title: 'Listado de Productos',
        content: 'Los productos se muestran agrupados por la campaña a la que pertenecen. Despliega cada campaña para ver los productos asociados y el detalle de sus comisiones.',
        placement: 'top',
    },
];


export default function GestionProductosPage() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isUploadDialogOpen, setIsUploadDialogOpen] = useState(false);
  const [isTourOpen, setIsTourOpen] = useState(false);
  const [campaignsWithProducts, setCampaignsWithProducts] = useState<CampaignWithProducts[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [sortConfig, setSortConfig] = useState<{ key: keyof Product; direction: 'ascending' | 'descending' } | null>(null);

  useEffect(() => {
    async function fetchData() {
        const data = await getCampaignsWithProducts();
        setCampaignsWithProducts(data);
        setIsLoading(false);
    }
    fetchData();
  }, []);

  const requestSort = (key: keyof Product) => {
    let direction: 'ascending' | 'descending' = 'ascending';
    if (sortConfig && sortConfig.key === key && sortConfig.direction === 'ascending') {
      direction = 'descending';
    }
    setSortConfig({ key, direction });
  };
  
  const sortedProducts = useMemo(() => {
    return (products: Product[]) => {
      let sortableProducts = [...products];
      if (sortConfig !== null) {
        sortableProducts.sort((a, b) => {
          if (a[sortConfig.key] < b[sortConfig.key]) {
            return sortConfig.direction === 'ascending' ? -1 : 1;
          }
          if (a[sortConfig.key] > b[sortConfig.key]) {
            return sortConfig.direction === 'ascending' ? 1 : -1;
          }
          return 0;
        });
      }
      return sortableProducts;
    };
  }, [sortConfig]);

  if (isLoading) {
      return <div className="flex-1 p-4 md:p-8 text-center">Cargando productos...</div>
  }

  return (
    <>
    <div className="flex flex-1 flex-col p-4 md:p-8">
      <div className="flex items-center justify-between mb-6">
        <div id="products-title">
            <h1 className="text-3xl font-bold">Gestión de Productos</h1>
            <p className="text-muted-foreground">
                Crea y administra los productos y acuerdos comerciales de tus campañas.
            </p>
        </div>
        <div className="flex gap-2">
            <Button variant="outline" onClick={() => setIsTourOpen(true)}>
                <Map className="mr-2 h-4 w-4" />
                Hacer un Tour
            </Button>
            <ProductUploadDialog open={isUploadDialogOpen} onOpenChange={setIsUploadDialogOpen}>
                <Button variant="outline" id="bulk-upload-btn" onClick={() => setIsUploadDialogOpen(true)}>
                    <Upload className="mr-2 h-4 w-4" />
                    Carga Masiva
                </Button>
            </ProductUploadDialog>
            <ProductCreationDialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <Button onClick={() => setIsDialogOpen(true)} id="create-product-btn">
                    <PlusCircle className="mr-2 h-4 w-4" />
                    Crear Producto Nuevo
                </Button>
            </ProductCreationDialog>
        </div>
      </div>
      <Card id="products-accordion">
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
                         <div className="overflow-hidden rounded-lg border">
                           {campaign.products.length > 0 ? (
                                <Table>
                                    <TableHeader>
                                        <TableRow className="bg-gradient-to-r from-primary to-chart-1 text-white">
                                            <TableHead className="text-white rounded-tl-lg">
                                                <Button variant="ghost" className="text-white hover:text-white hover:bg-transparent p-2" onClick={() => requestSort('name')}>Nombre del Producto <ArrowUpDown className="ml-2 h-4 w-4" /></Button>
                                            </TableHead>
                                            <TableHead className="text-white">
                                                <Button variant="ghost" className="text-white hover:text-white hover:bg-transparent p-2" onClick={() => requestSort('sku')}>SKU / Cód. Barras <ArrowUpDown className="ml-2 h-4 w-4" /></Button>
                                            </TableHead>
                                            <TableHead className="text-white">
                                                <Button variant="ghost" className="text-white hover:text-white hover:bg-transparent p-2" onClick={() => requestSort('price')}>Precio Venta (€) <ArrowUpDown className="ml-2 h-4 w-4" /></Button>
                                            </TableHead>
                                            <TableHead className="text-white">
                                                <Button variant="ghost" className="text-white hover:text-white hover:bg-transparent p-2" onClick={() => requestSort('agentCommission')}>Comisión Agente (€) <ArrowUpDown className="ml-2 h-4 w-4" /></Button>
                                            </TableHead>
                                            <TableHead className="text-white rounded-tr-lg">
                                                <Button variant="ghost" className="text-white hover:text-white hover:bg-transparent p-2" onClick={() => requestSort('stockMin')}>Stock Mín/Máx <ArrowUpDown className="ml-2 h-4 w-4" /></Button>
                                            </TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {sortedProducts(campaign.products).map((product) => (
                                            <TableRow key={product.id}>
                                                <TableCell className="font-medium">{product.name}</TableCell>
                                                <TableCell>
                                                    <Badge variant="secondary">{product.sku}</Badge>
                                                </TableCell>
                                                <TableCell>{product.price.toFixed(2)}</TableCell>
                                                <TableCell>{product.agentCommission.toFixed(2)}</TableCell>
                                                <TableCell>{product.stockMin} / {product.stockMax}</TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            ) : (
                                <div className="text-center py-6 px-4">
                                    <h3 className="text-md font-medium">No hay productos en esta campaña</h3>
                                    <p className="text-sm text-muted-foreground">
                                        Crea un producto nuevo y asígnalo a esta campaña.
                                    </p>
                                </div>
                            )}
                         </div>
                    </AccordionContent>
                </AccordionItem>
            ))}
          </Accordion>
        </CardContent>
      </Card>
    </div>
    <Tour steps={tourSteps} isOpen={isTourOpen} onOpenChange={setIsTourOpen} />
    </>
  );
}
