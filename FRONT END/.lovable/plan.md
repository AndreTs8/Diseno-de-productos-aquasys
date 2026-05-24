
# Plan: completar HU pendientes (sin tocar login/registro)

Tú te encargas de HU001–HU003 (registro, login, recuperar contraseña). Yo agrego el resto manteniendo el prototipo en modo "solo diseño con datos simulados" (localStorage como persistencia). HU011 y HU012 se trasladan al **panel del administrador** tal como pediste.

## Qué se agrega

### 1. HU004 — Editar perfil (cliente)
Nueva ruta `/perfil`, visible solo cuando el toggle está en "Registrado".
- Formulario con nombre, teléfono, correo, dirección, colonia.
- Guarda en `localStorage` y actualiza el contexto `auth-mock`.
- Aviso de "Cambios guardados" tras guardar.
- Link al perfil desde la píldora de usuario en la barra superior.

### 2. HU005 — Persistencia de reportes
Hoy el reporte se pierde al recargar. Cambios:
- Crear `src/lib/reports-store.ts` con CRUD basado en `localStorage` (clave `ac_reports`).
- `/reportar` guarda el reporte real (con foto en base64, GPS, datos del usuario si está registrado) y genera el folio.
- `/mis-reportes` y `/admin/reportes` leen del store en vez de los datos hardcoded de `mock-reports.ts`.
- Seed inicial: si el store está vacío, se inyectan los ejemplos actuales para que el admin no vea una pantalla vacía.

### 3. HU010 — Alerta de consumo excesivo (cliente, en /consumo)
- Definir umbral configurable en el panel (slider "Mi límite mensual").
- Lógica real: comparar consumo del mes contra umbral **y** contra promedio del barrio.
- Banner de alerta dinámico (warning si supera umbral, info si está cerca, success si está debajo).
- Card "Mis alertas recientes" con las últimas notificaciones generadas, almacenadas en `localStorage`.

### 4. HU011 — Notificaciones de estado (ahora en admin)
Reinterpretación: el administrador es quien **genera y envía** las notificaciones al ciudadano cuando cambia el estado de un reporte.
- En el drawer de detalle del reporte (`/admin/reportes`), al cambiar el estado se abre un campo opcional "Mensaje para el ciudadano".
- Botón **"Actualizar y notificar"** que registra una entrada en `ac_notifications` (localStorage) con folio, estado nuevo, mensaje y timestamp.
- Nueva pestaña dentro del panel admin: **"Notificaciones enviadas"**, con tabla de todas las notificaciones, filtro por folio/estado, contador de pendientes.
- Pequeño badge en `/mis-reportes` que muestra "Nueva actualización" cuando hay notificación no leída para ese folio (lectura del mismo store).

### 5. HU012 — Alerta temprana de fugas (ahora en admin)
Reinterpretación: el sistema (administrador) detecta zonas con consumo anómalo y emite alertas tempranas.
- Nueva ruta `/admin/alertas-tempranas` con:
  - Tabla de **anomalías detectadas** por colonia: consumo actual, promedio histórico, variación %, semáforo.
  - Datos simulados (5–6 colonias) con una heurística simple (variación > 25% = anomalía).
  - Botón **"Enviar alerta preventiva"** por fila → registra en `ac_notifications` un aviso tipo `alerta_temprana` dirigido a esa colonia.
  - Card resumen arriba: total de zonas monitoreadas, anomalías activas, alertas enviadas hoy.
- Sección de **"Acciones recomendadas"** generadas con IA (reutiliza el patrón de `ai-evaluate.functions.ts` o queda como texto sugerido si prefieres no llamar IA).

### 6. Navegación y barra superior
- Sidebar admin gana dos enlaces: **"Notificaciones"** y **"Alertas tempranas"**.
- La píldora de usuario "Registrado" se vuelve clickeable → abre un menú con: Mi perfil, Mi consumo, Cerrar sesión (demo).

## Cómo encajará con tu auth real (cuando lo conectes)
- `auth-mock.tsx` expone un hook `useAuth()` con `{ mode, user, setMode }`. Cuando tengas Lovable Cloud + Supabase, reemplazas la implementación interna por una que lea la sesión real; **ningún componente necesita cambiar**.
- Las claves de `localStorage` (`ac_reports`, `ac_notifications`, `ac_profile`) son fácilmente migrables a tablas Supabase con el mismo shape.

## Cobertura final de HU tras este plan

| HU | Estado | Dónde |
|---|---|---|
| HU001–HU003 | A cargo del usuario | — |
| HU004 Perfil | ✅ | `/perfil` |
| HU005 Reportar | ✅ con persistencia | `/reportar` + store |
| HU006 Foto | ✅ ya hecho + persiste | `/reportar` |
| HU007 GPS | ✅ ya hecho + persiste | `/reportar` |
| HU008 Consumo | ✅ ya hecho | `/consumo` |
| HU009 Historial | ✅ ya hecho | `/consumo` |
| HU010 Alerta consumo | ✅ con lógica | `/consumo` |
| HU011 Notificaciones | ✅ **admin** envía | `/admin/reportes` + tab "Notificaciones" |
| HU012 Alerta temprana | ✅ **admin** gestiona | `/admin/alertas-tempranas` |
| HU013–HU015 | ✅ ya hecho | `/admin/reportes` |

## Lo que NO incluiré
- Backend real / Lovable Cloud (lo harás con tu auth).
- Push notifications nativas (queda simulado en un panel visual).
- Envío real de SMS/correo.

¿Procedo con esta implementación?
