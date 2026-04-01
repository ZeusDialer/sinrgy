# Arquitectura SaaS Multi-Tenant: Gestión y Facturación Centralizada

## 1. Visión General

Este documento detalla la arquitectura técnica para operar Synergy Sales Hub como una plataforma de Software as a Service (SaaS) multi-tenant. El objetivo es permitir que múltiples empresas cliente (tenants) utilicen la aplicación de forma aislada, mientras que el Super Admin (el dueño de la plataforma) mantiene un control centralizado para la gestión de clientes, el monitoreo del servicio y la facturación automática basada en el uso de licencias.

---

## 2. Modelo de Datos Centralizado

La base del sistema es una única base de datos maestra que gestiona los datos de todas las empresas cliente. El aislamiento de los datos operativos se logra a través de un identificador único por cliente, el `tenantId`.

### Tabla: `Tenants` (Nuestros Clientes)

Esta tabla almacena la información de cada empresa que contrata nuestro servicio.

| Columna            | Tipo         | Descripción                                        | Ejemplo                               |
| ------------------ | ------------ | -------------------------------------------------- | ------------------------------------- |
| `id` (PK)          | `VARCHAR(36)`  | Identificador único del tenant (ej. UUID).         | `f47ac10b-58cc-4372-a567-0e02b2c3d479` |
| `name`             | `VARCHAR(255)` | Nombre comercial de la empresa cliente.            | `Call Center Soluciones S.L.`         |
| `billing_email`    | `VARCHAR(255)` | Email para la facturación automática.              | `facturacion@callcentersoluciones.es` |
| `plan_id` (FK)     | `VARCHAR(36)`  | ID del plan de suscripción contratado (ej. 'pro_monthly'). | `plan_pro_monthly`                    |
| `created_at`       | `DATETIME`     | Fecha de alta del cliente.                         | `2024-08-20 10:00:00`                 |
| `status`           | `VARCHAR(50)`  | Estado del cliente (`active`, `suspended`, `deleted`). | `active`                              |

### Tabla: `Users` (Usuarios de Nuestros Clientes)

Esta tabla almacena todos los usuarios de todas las empresas. Es la clave para la facturación por licencia.

| Columna            | Tipo         | Descripción                                        | Ejemplo                        |
| ------------------ | ------------ | -------------------------------------------------- | ------------------------------ |
| `id` (PK)          | `VARCHAR(36)`  | ID único del usuario.                              | `a1b2c3d4-e5f6-g7h8-i9j0-k1l2m3n4o5p6` |
| `tenant_id` (FK)   | `VARCHAR(36)`  | **Clave del aislamiento:** A qué tenant pertenece el usuario. | `f47ac10b-58cc-4372-a567-0e02b2c3d479` |
| `email`            | `VARCHAR(255)` | Email del usuario, único por `tenant_id`.          | `j.perez@callcentersoluciones.es`  |
| `password_hash`    | `VARCHAR(255)` | Hash de la contraseña.                             | (Hash)                         |
| `role`             | `VARCHAR(50)`  | Rol del usuario (`Master`, `Coordinador`, `Comercial`). | `Comercial Interno`                     |
| `status`           | `VARCHAR(50)`  | Estado del usuario (`active`, `inactive`).         | `active`                       |

---

## 3. API de Métricas de Uso y Facturación

El panel de facturación del Super Admin no accede directamente a la base de datos operativa de los clientes. En su lugar, realiza una petición a un endpoint seguro de una API interna que solo cuenta los recursos facturables.

### Endpoint: `GET /api/billing/usage-report`

Este endpoint es el responsable de generar el informe de uso que servirá como base para la facturación.

-   **Autenticación:** Requiere un token de Super Admin.
-   **Query Params (Opcional):**
    -   `period_start`: Fecha de inicio del período a facturar (ej. `2024-08-01`).
    -   `period_end`: Fecha de fin del período a facturar (ej. `2024-08-31`).

#### Lógica del Endpoint:

1.  **Autenticar** la petición para asegurar que solo el Super Admin puede acceder.
2.  **Ejecutar consulta SQL** en la base de datos centralizada. La consulta agrupa a los usuarios activos por `tenantId` y `role`. **Importante:** Esta consulta no accede a ventas, clientes finales ni ningún dato de negocio del tenant.

    ```sql
    SELECT
        t.id AS tenantId,
        t.name AS tenantName,
        u.role,
        COUNT(u.id) as user_count
    FROM
        Tenants t
    JOIN
        Users u ON t.id = u.tenant_id
    WHERE
        u.status = 'active'
    GROUP BY
        t.id, t.name, u.role;
    ```

3.  **Procesar y devolver** los datos en formato JSON, listos para que el frontend del Super Admin aplique las tarifas y genere las facturas.

    **Ejemplo de Respuesta JSON:**

    ```json
    {
      "period": "2024-08-01 to 2024-08-31",
      "usage_data": [
        {
          "tenantId": "f47ac10b-58cc-4372-a567-0e02b2c3d479",
          "tenantName": "Call Center Soluciones S.L.",
          "users_by_role": [
            { "role": "Master", "count": 1 },
            { "role": "Coordinador", "count": 2 },
            { "role": "Comercial Interno", "count": 15 }
          ]
        },
        {
          "tenantId": "c8e1b2f3-a4d5-b6c7-d8e9-f0a1b2c3d4e5",
          "tenantName": "Ventas Telefónicas Express",
          "users_by_role": [
            { "role": "Master", "count": 1 },
            { "role": "Comercial Interno", "count": 8 }
          ]
        }
      ]
    }
    ```

---

## 4. Flujo de Creación de Usuarios (Integración)

Para que el conteo sea automático, el proceso de creación de usuarios dentro de la aplicación de cada cliente debe estar vinculado a esta arquitectura.

1.  Un **Master** de la "Empresa A" inicia sesión en su CRM. Su sesión contiene su `tenantId`.
2.  Accede a la sección de "Crear Usuario".
3.  Al rellenar los datos de un nuevo "vendedor", el formulario, al enviar la petición a la API de creación, **incluye automáticamente el `tenantId`** del Master que está realizando la acción.
4.  El backend crea el nuevo usuario en la tabla `Users` de la base de datos central con el `tenantId` correcto, asegurando que el nuevo usuario quede asociado a la empresa cliente correcta.

Este mecanismo garantiza que el sistema de facturación siempre tendrá un recuento preciso y actualizado del número de licencias activas para cada uno de tus clientes, haciendo el proceso de contabilidad completamente escalable y automatizado.