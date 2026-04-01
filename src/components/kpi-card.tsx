"use client";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

interface KPICardProps {
  titulo: string;
  valor: string | number;
}

export function KPICard({ titulo, valor }: KPICardProps) {
  return (
    <Card className="text-center">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium">{titulo}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold text-primary">{valor}</div>
      </CardContent>
    </Card>
  );
}
