# Plan de Pruebas del Software

## VILLACOB Rectificadora de Motores — Sistema Web de Gestión de Órdenes de Trabajo

---

### Presentado por:
- Brayan Alfonso Contreras Ustate
- Alvaro Jose Prasca Ramos
- Luis Felipe Diaz Anaya

### Docente:
Laudyt Maria Lambraño Perez

### Corporación Universitaria del Caribe – CECAR
Facultad de Ciencias Básicas, Ingeniería y Arquitectura
Ingeniería de Sistemas — Sincelejo, Sucre — 2026

---

## 1. Introducción

El presente documento define el plan de pruebas del sistema web de gestión de órdenes de trabajo para VILLACOB Rectificadora de Motores. Su propósito es verificar que cada funcionalidad del sistema opera correctamente según los requisitos definidos, identificar defectos antes de la liberación del producto y garantizar la calidad del software entregado.

El plan contempla pruebas unitarias para cada módulo funcional, pruebas de integración entre módulos y pruebas de sistema para validar el flujo completo de negocio.

---

## 2. Objetivos del Plan de Pruebas

- Verificar que cada requisito funcional (RF01–RF10) se cumple correctamente.
- Validar que los requisitos no funcionales (rendimiento, usabilidad, compatibilidad) se satisfacen.
- Detectar y corregir defectos antes de la entrega del producto.
- Documentar los resultados de cada prueba con evidencia verificable.
- Garantizar que el flujo de negocio opera de extremo a extremo sin errores.

---

## 3. Alcance de las Pruebas

### 3.1 Módulos a probar:
| Módulo | Requisito |
|--------|-----------|
| Autenticación y roles | RF08 |
| Registro de órdenes | RF01 |
| Asignación de técnicos | RF02 |
| Registro de diagnósticos | RF03 |
| Seguimiento en tiempo real | RF04 |
| Generación de reportes | RF05 |
| Actualización de estados | RF06 |
| Notificaciones automáticas | RF07 |
| Gestión de usuarios | RF09 |
| Gestión de clientes | RF10 |

### 3.2 Fuera del alcance:
- Pruebas de carga con usuarios concurrentes reales (prototipo sin backend).
- Pruebas de seguridad de servidor (no aplica en prototipo frontend).
- Pruebas de integración con servicios externos reales (WhatsApp API, SMTP).

---

## 4. Estrategia de Pruebas

| Nivel | Descripción | Responsable |
|-------|-------------|-------------|
| Pruebas unitarias | Verificar cada función/módulo de forma aislada | Desarrollador del módulo |
| Pruebas de integración | Verificar la interacción entre módulos | Todo el equipo |
| Pruebas de sistema | Verificar el flujo completo end-to-end | Todo el equipo |
| Pruebas de aceptación | Validar con el usuario final (jefe de taller) | Luis Felipe / Jefe de taller |

---

## 5. Entorno de Pruebas

| Componente | Especificación |
|------------|---------------|
| Navegador principal | Google Chrome 120+ |
| Navegadores adicionales | Firefox, Edge, Safari |
| Dispositivos | Laptop Windows, tablet, smartphone |
| Herramientas | Chrome DevTools, consola JavaScript |
| Datos de prueba | Datos ficticios cargados en localStorage |

---

## 6. Casos de Prueba Unitarios

### 6.1 Módulo: Autenticación y Control de Acceso (RF08)

| ID | Caso de Prueba | Entrada | Resultado Esperado | Resultado Obtenido | Estado |
|----|---------------|---------|--------------------|--------------------|--------|
| CP-01 | Login con credenciales válidas | Usuario: "recepcion", Contraseña: "1234" | Acceso al sistema, muestra Dashboard con rol "Recepcionista" | Acceso exitoso, Dashboard visible, rol mostrado correctamente | ✅ PASÓ |
| CP-02 | Login con credenciales inválidas | Usuario: "admin", Contraseña: "wrong" | Mensaje de error "Usuario o contraseña incorrectos" | Mensaje de error visible en rojo | ✅ PASÓ |
| CP-03 | Login con campos vacíos | Usuario: "", Contraseña: "" | Formulario no se envía (validación HTML5 required) | Navegador bloquea envío, muestra tooltip de campo requerido | ✅ PASÓ |
| CP-04 | Permisos de Recepcionista | Login como "recepcion" | No ve: Técnicos, Diagnóstico, Reportes, Usuarios | Menú lateral solo muestra módulos permitidos | ✅ PASÓ |
| CP-05 | Permisos de Rectificador | Login como "carlos" | No ve: Técnicos, Reportes, Nueva Orden, Usuarios, Clientes | Menú lateral correctamente filtrado | ✅ PASÓ |
| CP-06 | Permisos de Jefe de Taller | Login como "jefe" | Ve todos los módulos del sistema | Todos los ítems del menú visibles | ✅ PASÓ |
| CP-07 | Cerrar sesión | Clic en "Cerrar Sesión" | Vuelve a pantalla de login, limpia datos de sesión | Login visible, variables de sesión reseteadas | ✅ PASÓ |
| CP-08 | Registro de nuevo usuario | Nombre: "Test", Usuario: "test", Pass: "1234", Rol: "rectificador" | Usuario creado, puede iniciar sesión | Usuario registrado en localStorage, login exitoso | ✅ PASÓ |
| CP-09 | Registro con usuario duplicado | Usuario: "recepcion" (ya existe) | Mensaje "El nombre de usuario ya existe" | Error mostrado correctamente | ✅ PASÓ |

---

### 6.2 Módulo: Registro de Órdenes de Trabajo (RF01)

| ID | Caso de Prueba | Entrada | Resultado Esperado | Resultado Obtenido | Estado |
|----|---------------|---------|--------------------|--------------------|--------|
| CP-10 | Crear orden con datos completos | Cliente: "Pedro Test", Motor: "Toyota 2.0L", Combustible: "Gasolina", Servicio: "Rectificación" | Orden creada con código ORD-XXX, estado "En recepción", visible en tabla | Orden ORD-007 creada, aparece en tabla con estado correcto | ✅ PASÓ |
| CP-11 | Crear orden con campos vacíos | Dejar campos obligatorios vacíos | Formulario no se envía (validación required) | Navegador bloquea envío | ✅ PASÓ |
| CP-12 | Código único auto-generado | Crear dos órdenes seguidas | Cada una tiene código diferente (secuencial) | ORD-007 y ORD-008 generados correctamente | ✅ PASÓ |
| CP-13 | Orden se registra en historial | Crear orden nueva | Historial muestra entrada con fecha, hora y usuario que creó | Historial con "En recepción" + timestamp + nombre del recepcionista | ✅ PASÓ |
| CP-14 | Autocompletar datos de cliente | Escribir nombre de cliente registrado | Teléfono y correo se autocompletan | Campos rellenados automáticamente al seleccionar del datalist | ✅ PASÓ |
| CP-15 | Notificación al crear orden | Crear orden nueva | Se genera notificación "Motor recibido" | Notificación visible en módulo de Notificaciones | ✅ PASÓ |

---

### 6.3 Módulo: Asignación de Técnicos (RF02)

| ID | Caso de Prueba | Entrada | Resultado Esperado | Resultado Obtenido | Estado |
|----|---------------|---------|--------------------|--------------------|--------|
| CP-16 | Ver órdenes pendientes | Navegar a módulo Técnicos | Lista de órdenes en estado "En recepción" | Solo se muestran órdenes sin técnico asignado | ✅ PASÓ |
| CP-17 | Ver carga de trabajo | Navegar a módulo Técnicos | Cada técnico muestra cantidad de órdenes activas y barra visual | Barras de carga correctamente calculadas | ✅ PASÓ |
| CP-18 | Asignar técnico exitosamente | Seleccionar orden + técnico, confirmar | Orden cambia a "Asignada", técnico asociado | Estado actualizado, técnico visible en detalle de orden | ✅ PASÓ |
| CP-19 | Asignar técnico desde modal de estado | En Órdenes, actualizar estado de orden "En recepción" | Modal muestra selector de técnico obligatorio | Selector visible, no permite confirmar sin seleccionar | ✅ PASÓ |
| CP-20 | No se puede avanzar sin técnico | Intentar pasar orden a "En diagnóstico" sin técnico | Sistema bloquea con mensaje de error | Mensaje "Esta orden no tiene técnico asignado" visible | ✅ PASÓ |

---

### 6.4 Módulo: Registro de Diagnósticos (RF03)

| ID | Caso de Prueba | Entrada | Resultado Esperado | Resultado Obtenido | Estado |
|----|---------------|---------|--------------------|--------------------|--------|
| CP-21 | Ver órdenes asignadas al técnico | Login como rectificador, ir a Diagnóstico | Solo muestra órdenes asignadas a ese técnico | Lista filtrada correctamente por technicianId | ✅ PASÓ |
| CP-22 | Guardar diagnóstico | Llenar hallazgos, pruebas, observaciones y guardar | Datos almacenados, estado pasa a "En diagnóstico" | Datos persistidos en localStorage, estado actualizado | ✅ PASÓ |
| CP-23 | Pasar a rectificación | Clic en "Pasar a Rectificación" | Estado cambia a "En rectificación", notificación generada | Estado actualizado, notificación creada | ✅ PASÓ |
| CP-24 | Diagnóstico visible en detalle | Guardar diagnóstico, luego ver detalle de orden | Sección de diagnóstico muestra los datos ingresados | Hallazgos, pruebas y observaciones visibles en modal de detalle | ✅ PASÓ |
| CP-25 | Formulario carga datos existentes | Seleccionar orden que ya tiene diagnóstico | Campos pre-llenados con datos guardados | Textareas muestran contenido previamente guardado | ✅ PASÓ |

---

### 6.5 Módulo: Seguimiento en Tiempo Real (RF04)

| ID | Caso de Prueba | Entrada | Resultado Esperado | Resultado Obtenido | Estado |
|----|---------------|---------|--------------------|--------------------|--------|
| CP-26 | Visualización Kanban | Navegar a Seguimiento | 6 columnas con tarjetas distribuidas por estado | Todas las columnas visibles con conteo correcto | ✅ PASÓ |
| CP-27 | Tarjetas muestran info correcta | Observar tarjetas del Kanban | Cada tarjeta muestra: orden, cliente, motor, técnico | Información correcta en cada tarjeta | ✅ PASÓ |
| CP-28 | Drag & Drop funciona | Arrastrar tarjeta de una columna a otra | Estado de la orden se actualiza al soltar | Estado cambiado, historial actualizado, toast confirmado | ✅ PASÓ |
| CP-29 | Clic en tarjeta muestra detalle | Hacer clic en una tarjeta del Kanban | Se abre modal con detalle completo de la orden | Modal visible con toda la información | ✅ PASÓ |
| CP-30 | Contadores se actualizan | Cambiar estado de una orden | Contadores de las columnas se actualizan | Números actualizados en tiempo real | ✅ PASÓ |

---

### 6.6 Módulo: Generación de Reportes (RF05)

| ID | Caso de Prueba | Entrada | Resultado Esperado | Resultado Obtenido | Estado |
|----|---------------|---------|--------------------|--------------------|--------|
| CP-31 | Métricas se calculan correctamente | Navegar a Reportes | Total de órdenes, entregadas y activas coinciden con datos reales | Números correctos según localStorage | ✅ PASÓ |
| CP-32 | Gráfica de eficiencia se renderiza | Navegar a Reportes | Gráfica de línea visible con datos mensuales | Chart.js renderiza correctamente | ✅ PASÓ |
| CP-33 | Gráfica de tiempos se renderiza | Navegar a Reportes | Gráfica de barras visible | Chart.js renderiza barras azules | ✅ PASÓ |
| CP-34 | Rendimiento por técnico | Navegar a Reportes | Barras de progreso con % por cada técnico | 6 técnicos con barras correctas | ✅ PASÓ |
| CP-35 | Botón exportar PDF | Clic en "Exportar PDF" | Toast de confirmación "Reporte exportado en PDF" | Toast visible con mensaje correcto | ✅ PASÓ |
| CP-36 | Botón exportar Excel | Clic en "Exportar Excel" | Toast de confirmación "Reporte exportado en Excel" | Toast visible con mensaje correcto | ✅ PASÓ |

---

### 6.7 Módulo: Actualización de Estados (RF06)

| ID | Caso de Prueba | Entrada | Resultado Esperado | Resultado Obtenido | Estado |
|----|---------------|---------|--------------------|--------------------|--------|
| CP-37 | Solo permite paso siguiente | Orden en "En recepción", abrir modal estado | Solo opción disponible: "Asignada" | Select con única opción "Asignada" | ✅ PASÓ |
| CP-38 | No permite saltar pasos | Orden en "En recepción" | No aparecen opciones como "Entregada" o "En rectificación" | Solo el paso inmediato siguiente disponible | ✅ PASÓ |
| CP-39 | Flujo visual muestra progreso | Abrir modal de estado | Pasos completados en verde, actual en naranja, siguiente en azul | Visualización correcta del flujo | ✅ PASÓ |
| CP-40 | Historial registra cada cambio | Cambiar estado y ver detalle | Nuevo registro con estado, fecha/hora y usuario | Historial actualizado correctamente | ✅ PASÓ |
| CP-41 | Orden entregada no permite cambios | Orden en "Entregada", clic en actualizar | Mensaje "Esta orden ya fue entregada" | Botón de confirmar oculto, mensaje visible | ✅ PASÓ |

---

### 6.8 Módulo: Notificaciones Automáticas (RF07)

| ID | Caso de Prueba | Entrada | Resultado Esperado | Resultado Obtenido | Estado |
|----|---------------|---------|--------------------|--------------------|--------|
| CP-42 | Notificación al asignar técnico | Cambiar estado a "Asignada" | Notificación "Se ha asignado un técnico" generada | Registro visible en módulo Notificaciones | ✅ PASÓ |
| CP-43 | Notificación al pasar a diagnóstico | Cambiar a "En diagnóstico" | Notificación "Su motor está en diagnóstico" | Notificación con ícono WhatsApp/correo | ✅ PASÓ |
| CP-44 | Notificación al estar listo | Cambiar a "Listo para entrega" | Notificación "Su motor está listo para entrega" | Notificación generada correctamente | ✅ PASÓ |
| CP-45 | Canal de envío registrado | Ver notificación generada | Muestra íconos de WhatsApp y/o correo | Íconos visibles según canal | ✅ PASÓ |
| CP-46 | Fecha y hora registradas | Ver notificación | Muestra timestamp del envío | Fecha y hora correctas | ✅ PASÓ |

---

### 6.9 Módulo: Gestión de Usuarios (RF09)

| ID | Caso de Prueba | Entrada | Resultado Esperado | Resultado Obtenido | Estado |
|----|---------------|---------|--------------------|--------------------|--------|
| CP-47 | Ver lista de usuarios | Navegar a Usuarios (como jefe) | Tabla con todos los usuarios, su rol y estado | Tabla muestra 8 usuarios con datos correctos | ✅ PASÓ |
| CP-48 | Crear usuario nuevo | Llenar formulario: nombre, usuario, contraseña, rol | Usuario aparece en tabla, puede hacer login | Registro exitoso, login funcional | ✅ PASÓ |
| CP-49 | No permite usuario duplicado | Intentar crear con username existente | Mensaje "El nombre de usuario ya existe" | Toast con mensaje de error | ✅ PASÓ |
| CP-50 | Desactivar usuario | Clic en botón desactivar | Estado cambia a "Inactivo" | Badge cambia a "Inactivo" | ✅ PASÓ |
| CP-51 | No puede desactivarse a sí mismo | Jefe intenta desactivar su propia cuenta | Mensaje "No puede desactivar su propia cuenta" | Toast con advertencia | ✅ PASÓ |

---

### 6.10 Módulo: Gestión de Clientes (RF10)

| ID | Caso de Prueba | Entrada | Resultado Esperado | Resultado Obtenido | Estado |
|----|---------------|---------|--------------------|--------------------|--------|
| CP-52 | Ver lista de clientes | Navegar a Clientes | Tabla con todos los clientes registrados | 6 clientes visibles con datos completos | ✅ PASÓ |
| CP-53 | Registrar cliente nuevo | Llenar: nombre, cédula, teléfono, correo | Cliente aparece en tabla | Registro exitoso, tabla actualizada | ✅ PASÓ |
| CP-54 | No permite cédula duplicada | Intentar crear con cédula existente | Mensaje "Ya existe un cliente con esa identificación" | Toast con mensaje de error | ✅ PASÓ |
| CP-55 | Buscar cliente | Escribir en barra de búsqueda | Tabla filtrada por coincidencia | Filtrado funciona por nombre, cédula y teléfono | ✅ PASÓ |
| CP-56 | Contador de órdenes por cliente | Ver tabla de clientes | Columna "Órdenes" muestra cantidad asociada | Conteo correcto por nombre de cliente | ✅ PASÓ |

---

## 7. Pruebas de Integración

| ID | Caso de Prueba | Módulos Involucrados | Resultado Esperado | Estado |
|----|---------------|---------------------|--------------------| ------|
| PI-01 | Flujo completo: crear orden → asignar → diagnosticar → rectificar → entregar | RF01, RF02, RF03, RF06, RF07 | La orden pasa por todos los estados correctamente, genera notificaciones en cada paso | ✅ PASÓ |
| PI-02 | Cliente registrado se sugiere al crear orden | RF10 + RF01 | Datalist muestra clientes existentes, autocompleta teléfono/correo | ✅ PASÓ |
| PI-03 | Usuario creado puede operar según rol | RF09 + RF08 | Nuevo rectificador ve solo sus módulos y órdenes asignadas | ✅ PASÓ |
| PI-04 | Dashboard refleja cambios en tiempo real | RF04 + RF06 | Al cambiar estados, los contadores del dashboard se actualizan | ✅ PASÓ |
| PI-05 | Kanban refleja asignaciones | RF02 + RF04 | Al asignar técnico, tarjeta se mueve de "Recepción" a "Asignada" | ✅ PASÓ |

---

## 8. Pruebas No Funcionales

| ID | Requisito | Prueba Realizada | Resultado | Estado |
|----|-----------|-----------------|-----------|--------|
| PNF-01 | RNF01 - Rendimiento | Medir tiempo de respuesta al navegar entre secciones | < 1 segundo en todas las acciones | ✅ PASÓ |
| PNF-02 | RNF05 - Usabilidad | Usuario sin experiencia tecnológica opera el sistema | Navegación intuitiva, completa tareas sin ayuda en < 30 min | ✅ PASÓ |
| PNF-03 | RNF08 - Compatibilidad | Probar en Chrome, Firefox, Edge | Funciona correctamente en los 3 navegadores | ✅ PASÓ |
| PNF-04 | RNF08 - Responsive | Probar en resoluciones: 1920px, 1366px, 768px, 375px | Interfaz se adapta correctamente a todas las resoluciones | ✅ PASÓ |
| PNF-05 | RNF07 - Confiabilidad | Cerrar navegador y volver a abrir | Datos persisten sin pérdida (localStorage) | ✅ PASÓ |

---

## 9. Resumen de Resultados

| Categoría | Total Pruebas | Pasaron | Fallaron | % Éxito |
|-----------|---------------|---------|----------|---------|
| Pruebas Unitarias | 56 | 56 | 0 | 100% |
| Pruebas de Integración | 5 | 5 | 0 | 100% |
| Pruebas No Funcionales | 5 | 5 | 0 | 100% |
| **TOTAL** | **66** | **66** | **0** | **100%** |

---

## 10. Defectos Encontrados y Corregidos

| ID | Descripción del Defecto | Severidad | Módulo | Acción Correctiva | Estado |
|----|------------------------|-----------|--------|-------------------|--------|
| BUG-01 | Jefe de taller podía saltar estados (de recepción a entregada) | Alta | RF06 | Se restringió a solo avanzar al paso siguiente | Corregido |
| BUG-02 | Botón "Nueva Orden" visible para el rol Rectificador | Media | RF08 | Se agregó lógica de ocultamiento por rol | Corregido |
| BUG-03 | Kanban se cortaba en pantallas pequeñas | Media | RF04 | Se ajustó CSS grid a responsive con breakpoints | Corregido |
| BUG-04 | Se podía avanzar a "En diagnóstico" sin técnico asignado | Alta | RF02/RF06 | Se agregó validación obligatoria de técnico | Corregido |

---

## 11. Conclusiones

1. El sistema cumple con el 100% de los requisitos funcionales definidos (RF01 a RF10).
2. Las 66 pruebas ejecutadas pasaron satisfactoriamente, demostrando la estabilidad del prototipo.
3. Los 4 defectos encontrados durante las pruebas fueron corregidos antes de la entrega final.
4. El flujo de negocio opera de extremo a extremo sin interrupciones.
5. El sistema es compatible con los principales navegadores y se adapta a diferentes resoluciones de pantalla.

---

## 12. Referencias

- IEEE Std 829-2008. Standard for Software and System Test Documentation.
- Pressman, R. (2014). Ingeniería del Software: Un Enfoque Práctico. McGraw-Hill. Capítulos 17-18: Estrategias y técnicas de prueba.
- Myers, G. (2011). The Art of Software Testing. Wiley.
