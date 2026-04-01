
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function PagosExternosPage() {
  return (
    <div className="flex flex-1 flex-col p-4 md:p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
            <h1 className="text-3xl font-bold">Pago a Externos</h1>
            <p className="text-muted-foreground">
                Gestiona los pagos a equipos y colaboradores externos.
            </p>
        </div>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Gestión de Pagos a Externos</CardTitle>
          <CardDescription>Aquí podrás gestionar las liquidaciones y pagos a externos.</CardDescription>
        </CardHeader>
        <CardContent>
            <div className="text-center py-10 border-2 border-dashed rounded-lg">
                <h3 className="text-lg font-medium">Panel en construcción</h3>
                <p className="text-sm text-muted-foreground">
                    Próximamente podrás gestionar los pagos desde aquí.
                </p>
            </div>
        </CardContent>
      </Card>
    </div>
  );
}
