"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/auth-context";
import { login as authFlowLogin } from "@/ai/flows/auth-flow";
import { useToast } from "@/hooks/use-toast";
import { Globe, Loader2 } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { getTranslations, type Locale } from "@/lib/translations";
import { useTheme } from "@/context/theme-provider";


export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();
  const { toast } = useToast();
  const { locale, setLocale } = useTheme();
  
  const t = getTranslations(locale);

  const [username, setUsername] = React.useState("admin");
  const [password, setPassword] = React.useState("vicidial");
  const [isLoading, setIsLoading] = React.useState(false);
  
  const handleLogin = React.useCallback(async () => {
    setIsLoading(true);
    
    try {
      const result = await authFlowLogin({ username, password });

      if (result.success) {
        login(result.user);
        toast({
            title: t.loginSuccessTitle,
            description: t.loginSuccessDescription(result.user.name),
        });
        router.push("/");
      } else {
        toast({
          variant: "destructive",
          title: t.loginErrorTitle,
          description: t.loginErrorDescription,
        });
      }
    } catch (error) {
        console.error("Login error:", error);
         toast({
          variant: "destructive",
          title: t.connectionErrorTitle,
          description: t.connectionErrorDescription,
        });
    } finally {
        setIsLoading(false);
    }
  }, [username, password, login, toast, router, t]);


  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleLogin();
  };

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-muted/40 p-4">
      <Card className="w-full max-w-sm">
        <form onSubmit={handleFormSubmit}>
          <CardHeader>
            <CardTitle className="text-2xl">{t.title}</CardTitle>
            <CardDescription>
              {t.description}
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor="username">{t.usernameLabel}</Label>
              <Input
                id="username"
                type="text"
                placeholder={t.usernamePlaceholder}
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="password">{t.passwordLabel}</Label>
              <Input 
                id="password" 
                type="password" 
                required 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
          </CardContent>
          <CardFooter>
            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {t.loginButton}
            </Button>
          </CardFooter>
        </form>
      </Card>
    </main>
  );
}
