
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function ProveedorFacturacionPage() {
  return (
    <div className="flex flex-1 flex-col p-4 md:p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
            <h1 className="text-3xl font-bold">Facturación</h1>
            <p className="text-muted-foreground">
                Consulte y solicite sus facturas.
            </p>
        </div>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Gestión de Facturas</CardTitle>
          <CardDescription>Aquí podrá solicitar nuevas facturas y descargar las existentes.</CardDescription>
        </CardHeader>
        <CardContent>
            <div className="text-center py-10 border-2 border-dashed rounded-lg">
                <h3 className="text-lg font-medium">Panel en construcción</h3>
                <p className="text-sm text-muted-foreground">
                    Próximamente podrá gestionar sus facturas desde aquí.
                </p>
            </div>
        </CardContent>
      </Card>
    </div>
  );
}
