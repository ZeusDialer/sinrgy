
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function ProveedorLiquidacionesPage() {
  return (
    <div className="flex flex-1 flex-col p-4 md:p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
            <h1 className="text-3xl font-bold">Liquidaciones</h1>
            <p className="text-muted-foreground">
                Envíe sus ficheros de liquidación para su procesamiento.
            </p>
        </div>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Gestión de Liquidaciones</CardTitle>
          <CardDescription>Aquí podrá subir sus ficheros de liquidación.</CardDescription>
        </CardHeader>
        <CardContent>
            <div className="text-center py-10 border-2 border-dashed rounded-lg">
                <h3 className="text-lg font-medium">Panel en construcción</h3>
                <p className="text-sm text-muted-foreground">
                    Próximamente podrá gestionar sus liquidaciones desde aquí.
                </p>
            </div>
        </CardContent>
      </Card>
    </div>
  );
}
