# Plan de Prueba de Concepto (PoC): Integración Zeus (Vicidial) con Synergy Sales Hub

**Objetivo:** Validar la comunicación bidireccional entre Vicidial y la aplicación Synergy Sales Hub para automatizar el flujo de ventas y la gestión de datos.

**Audiencia:** Técnico Experto en Vicidial.

**Estimación Total:** 3 - 5 horas de trabajo efectivo.

---

## Paso 1: Configuración del Script de Agente (Agent Script)

**Objetivo:** Embeber la interfaz de Synergy Sales Hub dentro de la vista del agente en Vicidial para que funcione como la herramienta principal de registro de ventas.

**Tareas Técnicas:**
1.  Crear o modificar un `Agent Script` en la configuración de la campaña de Vicidial.
2.  Insertar un `<iframe>` en el contenido del script.
3.  La URL del `<iframe>` debe apuntar a la página de ventas de Synergy (`/ventas`) y pasar dinámicamente los datos del lead desde Vicidial usando las variables de script.

**Ejemplo de Código para el Script:**
```html
<iframe 
  src="https://synergy.example.com/ventas?phone_number=--A--phone_number--B--&lead_id=--A--lead_id--B--&vendor_lead_code=--A--vendor_lead_code--B--&first_name=--A--first_name--B--"
  width="100%"
  height="600px"
  frameborder="0">
</iframe>
```
*Nota: Reemplazar `synergy.example.com` por el dominio real de la aplicación.*

**Estimación de Tiempo:** 1 - 1.5 horas.

---

## Paso 2: Configuración de la "Disposition URL" (Dispo URL)

**Objetivo:** Notificar a Synergy Sales Hub en tiempo real cada vez que un agente finaliza una llamada con una disposición específica (ej. "Venta", "Clawback").

**Tareas Técnicas:**
1.  En la configuración de la campaña (`Campaigns -> Detail`), localizar el campo `Disposition URL`.
2.  Configurar la URL para que apunte al endpoint del middleware que procesará el evento.
3.  Asegurarse de que la URL pase todas las variables necesarias del lead y la llamada como parámetros GET o POST.

**Ejemplo de URL para el campo `Disposition URL`:**
```
VARhttp://middleware.example.com/api/disposition?lead_id=--A--lead_id--B--&dispo=--A--dispo--B--&user=--A--user--B--&call_notes=--A--call_notes--B--
```
*Nota: `VAR` al inicio indica a Vicidial que debe enviar los datos como POST. El endpoint debe estar preparado para recibir estos datos.*

**Estimación de Tiempo:** 0.5 - 1 hora.

---

## Paso 3: Configuración de la API Non-Agent

**Objetivo:** Permitir que Synergy Sales Hub realice acciones dentro de Vicidial, como crear listas o actualizar leads.

**Tareas Técnicas:**
1.  Verificar que la `non_agent_api.php` está activa y accesible.
2.  Crear un usuario de API en Vicidial con los permisos adecuados. Como mínimo, necesita permisos para `add_list`, `update_lead` y `add_dnc_phone`.
3.  Asegurarse de que el firewall del servidor de Vicidial permita las peticiones desde la IP del servidor de Synergy.
4.  Proporcionar las credenciales (URL, usuario, contraseña) al equipo de desarrollo de Synergy para que las configuren en los ajustes de la aplicación.

**Estimación de Tiempo:** 1 - 1.5 horas (puede variar según la configuración de red y seguridad existente).

---

## Paso 4: Creación de Listas de Reciclaje (Opcional, pero recomendado)

**Objetivo:** Preparar el sistema para la gestión automática de `clawbacks` (bajas).

**Tareas Técnicas:**
1.  Crear una campaña dedicada para el reciclaje, si no existe. Por ejemplo, con ID `RECYCLE`.
2.  Crear una lista "catch-all" o de grupo para los leads de agentes que ya no estén activos. Por ejemplo, `9999 - Reciclaje General`.
3.  Verificar que el usuario de la API tiene permisos para crear nuevas listas. La aplicación creará listas individuales (`{ID_Agente}_RECYCLE`) automáticamente al dar de alta a nuevos comerciales.

**Estimación de Tiempo:** 0.5 horas.

---

Con estos cuatro pasos completados, la prueba de concepto será un éxito y la base de la integración estará sólidamente establecida para futuras funcionalidades.