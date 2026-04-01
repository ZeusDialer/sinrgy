# Perfiles de Usuario y Flujo de Información

Este documento detalla la jerarquía de roles en la plataforma Synergy Sales Hub y explica cómo cada perfil interactúa con la información, de dónde la recibe y qué datos genera.

---

### 1. Master

-   **Descripción:** Es el rol con el máximo nivel de permisos. Tiene una visibilidad de 360 grados sobre toda la operación, incluyendo la configuración global, las finanzas, los recursos humanos y el rendimiento de todos los equipos.
-   **¿Cómo recibe la información?**
    -   **Agregación de Datos:** Su dashboard y paneles de gestión **agregan y consolidan** la información generada por todos los roles inferiores (Coordinadores, Comerciales). Ve las ventas totales, la rentabilidad global y las métricas de cada equipo.
    -   **Sistemas Externos:** Es el receptor final de los datos que provienen de sistemas externos, como los **ficheros Excel de `clawback`** (bajas) que se procesan para actualizar el estado de las ventas, o las cargas masivas de clientes.
    -   **Entrada Directa:** Es el único rol que puede **crear y modificar** las entidades fundamentales del sistema, como Campañas, Productos, Equipos y la configuración de la empresa.

---

### 2. Coordinador

-   **Descripción:** Es el jefe de un equipo específico. Su función es supervisar y gestionar a los comerciales que tiene asignados, asegurando que se cumplen los objetivos de su grupo.
-   **¿Cómo recibe la información?**
    -   **Agregación de Equipo:** Recibe la información **agregada únicamente de los Comerciales de su equipo**. Ve el rendimiento, las ventas y la calidad de su grupo, pero no tiene visibilidad sobre otros equipos.
    -   **Solicitudes de RRHH:** Es el primer punto de contacto para las solicitudes de su equipo (vacaciones, ausencias). La información le llega directamente de los comerciales que gestiona.
    -   **Asignaciones del Master:** Recibe las directrices y objetivos establecidos por el rol **Master**, como las campañas en las que su equipo debe trabajar.

---

### 3. Comercial (Interno / Externo)

-   **Descripción:** Es el agente de ventas. Su interfaz está optimizada para la productividad: registrar ventas rápidamente, consultar su rendimiento y participar en las dinámicas de gamificación.
-   **¿Cómo recibe la información?**
    -   **Autogenerada:** La mayor parte de la información que ve es la que **él mismo genera**: su historial de ventas, sus comisiones calculadas y su progreso en los juegos.
    -   **Desde Zeus (Vicidial):** Este es el flujo de entrada más importante. Al recibir una llamada en Zeus, el sistema le envía automáticamente los **datos del lead** (nombre, teléfono, etc.) a su formulario de venta para autocompletarlo.
    -   **Desde el Sistema Central:** Recibe las **plantillas de venta (Campañas)** que el Master ha configurado, las tareas que le asigna su Coordinador y los mensajes internos de otros usuarios.

---

### 4. Proveedor Synergy

-   **Descripción:** Es un socio estratégico o un colaborador que opera de forma muy integrada en la plataforma. Tiene una vista de gestión casi tan completa como la del Master, pero enfocada en la operativa de sus propias campañas o equipos.
-   **¿Cómo recibe la información?**
    -   **Flujo similar al Master:** Al igual que el rol Master, recibe **datos agregados** del rendimiento de las campañas y agentes que están bajo su paraguas.
    -   **Entrada Directa y API:** Puede gestionar sus propias campañas, productos y equipos. Está diseñado para poder **intercambiar datos vía API** con sus propios sistemas si fuera necesario.

---

### 5. Proveedor CRM

-   **Descripción:** Es un proveedor o cliente externo que necesita una interacción limitada y específica con la plataforma, principalmente para consultar el estado de los contratos que ha subido y notificar incidencias.
-   **¿Cómo recibe la información?**
    -   **Autogenerada (Cargas):** La información principal que visualiza es la que **él mismo ha cargado** en el sistema (ej. contratos subidos).
    -   **Desde Synergy (Feedback):** Recibe el resultado y el estado de los contratos que ha cargado, viendo si han sido procesados, si están activos o si han causado baja (clawback). Es un flujo de **consulta y feedback**.
    -   **Notificaciones salientes:** Él **genera información** en forma de notificaciones o tareas hacia los equipos de Synergy para que realicen gestiones específicas.

---

### Roles de Soporte (Funcionales)

-   **Administrador y Contabilidad:**
    -   Estos roles están definidos en el sistema pero actualmente no tienen paneles dedicados. Están pensados para tener acceso a secciones específicas (como facturación o configuración) sin necesidad de tener todos los permisos del rol **Master**. Su flujo de información es de **consulta y gestión** sobre áreas específicas asignadas por un Master.