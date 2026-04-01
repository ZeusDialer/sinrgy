"use client";

import React, { useEffect } from 'react';
import { useToast } from "@/hooks/use-toast";
import { AlertCircle } from 'lucide-react';
import { cn } from "@/lib/utils";


interface ToastNotificationProps {
  message: string;
  severity: "low" | "medium" | "high";
}

const ToastNotification: React.FC<ToastNotificationProps> = ({ message, severity }) => {
  const { toast } = useToast();

  useEffect(() => {
    if (message) {
      toast({
        title: (
          <div className="flex items-center gap-2">
            <AlertCircle className={cn(
                "h-5 w-5",
                severity === "high" && "text-red-500",
                severity === "medium" && "text-yellow-500",
                severity === "low" && "text-blue-500",
            )} />
            <span>Alerta de Backoffice</span>
          </div>
        ),
        description: message,
        variant: severity === "high" ? "destructive" : "default",
      });
    }
  }, [message, severity, toast]);

  return null;
};

export default ToastNotification;
