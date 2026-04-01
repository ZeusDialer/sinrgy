# Manual de Usuario: Synergy Sales Hub

## 1. Introducción: ¿Qué es Synergy Sales Hub?

Bienvenido a **Synergy Sales Hub**, la plataforma diseñada para potenciar y simplificar la gestión de tu call center. Nuestra aplicación se integra directamente con **Zeus (Vicidial)** para crear un flujo de trabajo unificado donde tus agentes pueden registrar ventas, los managers pueden supervisar el rendimiento y la administración puede gestionar toda la operación de forma centralizada.

**La filosofía es simple:**
*   **Zeus se encarga de llamar.**
*   **Synergy Sales Hub se encarga de todo lo demás:** registrar la venta, gestionar clientes, calcular comisiones, analizar el rendimiento y mucho más.

Este manual te guiará paso a paso para que saques el máximo partido a la plataforma.

---

## 2. Primeros Pasos: Acceso y Dashboard

### 2.1. Iniciar Sesión

Para acceder a la plataforma, utiliza las credenciales que te ha proporcionado el administrador.

*   **URL de Acceso:** `https://tu-dominio.com/login`
*   **Usuario:** Tu nombre de usuario (ej. `juan.perez`)
*   **Contraseña:** Tu contraseña asignada

![Captura de pantalla de la página de inicio de sesión.](https://placehold.co/800x450.png)
*<p align="center">Interfaz de inicio de sesión de Synergy Sales Hub.</p>*

### 2.2. El Dashboard Principal

Una vez dentro, lo primero que verás es el **Dashboard**. Este es tu centro de control y te ofrece una vista rápida de los indicadores más importantes (KPIs).

*   **Para Agentes:** Verás tu rendimiento personal, tus ventas recientes y tus comisiones.
*   **Para Managers (Rol Master):** Verás una vista agregada de todo el equipo, incluyendo rendimiento general, calidad de las ventas (ventas vs. bajas) y rentabilidad.

![Captura de pantalla del dashboard principal con gráficos de rendimiento.](https://placehold.co/1200x600.png)
*<p align="center">El Dashboard ofrece una visión 360º del rendimiento.</p>*

---

## 3. Flujo de Trabajo del Agente: De la Llamada a la Venta

Este es el proceso más común y el corazón de la operación.

### Paso 1: Recibir la Llamada en Zeus

El agente inicia sesión en Zeus como lo hace habitualmente. El sistema de marcación predictiva le asigna una llamada. Cuando un cliente contesta, la ficha del cliente aparece en la pantalla de Zeus.

### Paso 2: Cargar Datos en Synergy Sales Hub

En la ficha del agente de Zeus, habrá un enlace o botón llamado **"Registrar Venta en Synergy"**. Al hacer clic, se abrirá automáticamente la página de **Ventas** de Synergy Sales Hub en una nueva pestaña.

**La magia ocurre aquí:** La URL que se abre contiene los datos del cliente que Zeus conoce (teléfono, nombre, etc.). Nuestra aplicación lee estos datos y **rellena automáticamente** el formulario de venta.

![GIF animado que muestra cómo se hace clic en Zeus y los datos se autocomplimentan en Synergy.](https://placehold.co/1200x600.png)
*<p align="center">Flujo automático: Zeus envía los datos del cliente a Synergy Sales Hub con un solo clic.</p>*

### Paso 3: Completar el Formulario de Venta

El agente solo necesita completar los campos que faltan, que son específicos de la campaña (por ejemplo, el CUPS para una venta de energía o el operador actual para una de telefonía).

1.  **Seleccionar Campaña:** Elige la campaña correcta (ej. "Campaña Verano Luz y Gas").
2.  **Verificar Datos:** Comprueba que los datos autocompletados son correctos.
3.  **Rellenar Campos Específicos:** Completa la información que te pide el formulario de la campaña.
4.  **Añadir Comentarios:** Anota cualquier detalle importante sobre la conversación.

![Captura del formulario de registro de venta con campos de campaña específicos.](https://placehold.co/1200x600.png)
*<p align="center">Formulario de venta con los campos específicos de la campaña seleccionada.</p>*

### Paso 4: Utilizar Herramientas de Apoyo (Simulador)

Si necesitas convencer al cliente, puedes usar el **Simulador Comparativo**.

1.  Haz clic en **"Realizar Simulación"**.
2.  Introduce los datos de la factura actual del cliente y los de tu propuesta.
3.  El sistema calculará el ahorro mensual y anual.
4.  Puedes **enviar esta simulación por email** al cliente directamente desde la aplicación para que tenga una prueba tangible del ahorro.

![Captura de la interfaz del simulador mostrando el ahorro.](https://placehold.co/1200x600.png)
*<p align="center">El simulador es una herramienta potente para cerrar ventas complejas.</p>*

### Paso 5: Registrar la Venta

Una vez que tengas toda la información y el "sí" del cliente, haz clic en **"Registrar Venta"**. La venta quedará registrada y aparecerá en tu listado de "Últimas Ventas Registradas" y en el panel de gestión para el administrador.

---

## 4. Módulos de Gestión (Para Managers)

Si tienes el rol de **Master**, tendrás acceso a secciones adicionales para gestionar toda la operación.

### 4.1. Gestión de Campañas y Productos

*   **Campañas:** Define las plantillas de datos para cada campaña. Puedes crear nuevas campañas (Energía, Telefonía, etc.) y especificar qué campos deben rellenar los agentes. También puedes mapear estos campos a los de Zeus para que el autocompletado funcione.
*   **Productos:** Crea los productos o servicios que se venden, y define las comisiones para la empresa, el agente y los colaboradores externos.

![Vista de la gestión de campañas y productos.](https://placehold.co/1200x600.png)
*<p align="center">Configura los productos y las comisiones para cada campaña.</p>*

### 4.2. Gestión de Contratos (Ventas)

Visualiza **todos los contratos** de todos los agentes. Puedes filtrar por fecha, comercial o estado (Activa, Pendiente, Cancelada). Cada contrato tiene asociado los datos específicos de su campaña, la grabación de la llamada y el historial de interacciones.

### 4.3. Reciclaje de Leads

Gestiona las bajas (clawbacks) para recuperarlas.
1.  Filtra los leads que han causado baja en un período determinado.
2.  Descarga el listado en un fichero Excel o CSV.
3.  Sube este fichero a una nueva lista de marcación en Zeus para que el equipo de recuperación intente volver a venderles un producto.

![Panel de reciclaje de leads con filtros y opciones de descarga.](https://placehold.co/1200x600.png)
*<p align="center">El panel de reciclaje te permite gestionar y reasignar las bajas.</p>*

---

## 5. Recursos Humanos y Gamificación

### 5.1. Panel de RRHH

*   **Para Agentes:** Consulta tu desglose de nómina, la rentabilidad que generas, solicita vacaciones o justifica ausencias.
*   **Para Managers:** Aprueba o rechaza las solicitudes de tu equipo y supervisa la actividad y las horas trabajadas.

### 5.2. Gamificación

Para mantener la motivación, hemos incluido un sistema de juegos.
*   **Ranking Semanal:** Compite con tus compañeros para ver quién lidera en ventas.
*   **Bingo de Ventas:** Completa retos específicos (ej. "Venta Premium", "Upsell de servicio") para ganar premios.
*   **Ruleta de la Suerte:** Cada venta te da un giro para ganar premios instantáneos.

![Panel de gamificación mostrando el ranking, el cartón de bingo y la ruleta.](https://placehold.co/1200x600.png)
*<p align="center">La gamificación convierte el trabajo diario en una competición sana y divertida.</p>*

---

Si tienes cualquier duda, recuerda que puedes acceder al **Panel de Ayuda** haciendo clic en el icono de interrogación (❓) en la esquina superior derecha de la aplicación. ¡Felices ventas!