
import '@/app/globals.css';
import { Providers } from '@/context/providers';
import { cn } from '@/lib/utils';
import { useTheme } from '@/context/theme-provider';

// This is the RootLayout. It must be a Server Component.
export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    // The <html> and <body> tags are defined here as required by Next.js.
    // The Providers component wraps the application to provide context.
    <html lang="es" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;700&family=Space+Grotesk:wght@500;700&family=Poppins:wght@400;500;700&family=Roboto:wght@400;500;700&family=Lato:wght@400;700&display=swap" rel="stylesheet" />
      </head>
      <body>
        <Providers>
            {children}
        </Providers>
      </body>
    </html>
  );
}
