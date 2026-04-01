# Synergy Sales Hub

Esta es una plataforma SaaS Multi-Tenant optimizada para la gestión de Call Centers y operaciones logísticas, integrada con Firebase (Firestore) y diseñada para trabajar junto a Zeus (Vicidial).

## Características principales

- **Dashboard Personalizable**: Basado en widgets para diferentes roles.
- **Gestión de Campañas**: Formularios dinámicos y mapeo con Zeus.
- **Módulo de RRHH**: Gestión de ausencias, nóminas y formación (LMS).
- **Logística**: Control de pedidos, inventario y envíos.
- **IA Integrada**: Análisis estratégico, generador de anuncios y digitalización de facturas.

## Guía de Instalación Local

Si decides ejecutar este proyecto fuera de Firebase Studio, sigue estos pasos:

1. **Clona el repositorio**:
   ```bash
   git clone [git@github.com:ZeusDialer/sinrgy.git]
   ```

2. **Instala las dependencias**:
   ```bash
   npm install
   ```

3. **Configura Firebase**:
   - Crea un proyecto en la consola de Firebase.
   - Crea una base de datos Firestore.
   - Configura las variables de entorno en un archivo `.env`.

4. **Ejecuta el servidor de desarrollo**:
   ```bash
   npm run dev
   ```

La aplicación estará disponible en `http://localhost:3000`.