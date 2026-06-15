# Informe Técnico de Gestión de la Configuración del Software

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

La gestión de la configuración del software (SCM, por sus siglas en inglés) es una disciplina de la ingeniería de software que se encarga de controlar la evolución de un sistema mediante la identificación, organización y control de las modificaciones realizadas durante su desarrollo. Su propósito es mantener la integridad y trazabilidad de todos los artefactos del proyecto a lo largo de su ciclo de vida.

El presente informe documenta las prácticas, herramientas y procedimientos de gestión de configuración aplicados en el desarrollo del sistema web para VILLACOB Rectificadora de Motores.

---

## 2. Objetivos de la Gestión de Configuración

- Identificar y controlar todos los elementos de configuración del proyecto (código fuente, documentos, recursos).
- Garantizar la trazabilidad de los cambios realizados durante el desarrollo.
- Mantener la consistencia e integridad del sistema en todas sus versiones.
- Facilitar la colaboración entre los miembros del equipo de desarrollo.
- Establecer procedimientos para la gestión de versiones y liberaciones.

---

## 3. Elementos de Configuración Identificados (ECS)

Los elementos de configuración del software (ECS) son todos los artefactos que están bajo control de versiones y que conforman el producto:

| ID | Elemento de Configuración | Tipo | Ubicación |
|----|--------------------------|------|-----------|
| ECS-01 | index.html | Código fuente | /raíz del proyecto |
| ECS-02 | styles.css | Código fuente | /raíz del proyecto |
| ECS-03 | app.js | Código fuente | /raíz del proyecto |
| ECS-04 | Documento de requisitos | Documentación | /docs |
| ECS-05 | Cronograma del proyecto | Documentación | /docs |
| ECS-06 | Diagramas de diseño | Documentación | /docs |
| ECS-07 | Manual de usuario | Documentación | /docs |
| ECS-08 | Casos de prueba | Documentación | /docs |
| ECS-09 | Informe de gestión de configuración | Documentación | /docs |

---

## 4. Herramientas de Gestión de Configuración

### 4.1 Control de Versiones — Git + GitHub

**Herramienta:** Git (sistema de control de versiones distribuido)
**Plataforma remota:** GitHub

**Justificación:** Git es el estándar de la industria para control de versiones. Permite rastrear cada cambio realizado al código, revertir a versiones anteriores, trabajar en ramas paralelas y colaborar entre múltiples desarrolladores sin conflictos.

**Uso en el proyecto:**
- Repositorio centralizado en GitHub para todo el código fuente y documentación.
- Cada desarrollador trabaja en su rama local y sincroniza con el repositorio remoto.
- Se registra un commit por cada funcionalidad completada o corrección realizada.

**Estructura de ramas:**
```
main            → Versión estable del sistema (producción)
develop         → Rama de integración para desarrollo activo
feature/RF01    → Rama para el módulo de registro de órdenes
feature/RF02    → Rama para el módulo de asignación de técnicos
feature/RF03    → Rama para el módulo de diagnóstico
feature/RF09    → Rama para gestión de usuarios
feature/RF10    → Rama para gestión de clientes
hotfix/*        → Correcciones urgentes sobre main
```

**Convención de commits:**
```
feat: agregar módulo de registro de órdenes (RF01)
fix: corregir validación de estado en flujo de órdenes
docs: actualizar documento de requisitos con RF09 y RF10
style: ajustar responsive del tablero kanban
```

---

### 4.2 Editor de Código — Visual Studio Code

**Herramienta:** Visual Studio Code (VS Code)
**Versión:** 1.90+

**Justificación:** Editor ligero, gratuito y extensible. Soporta HTML, CSS, JavaScript con IntelliSense, depuración integrada y extensiones para control de versiones.

**Extensiones utilizadas:**
| Extensión | Propósito |
|-----------|-----------|
| Live Server | Vista previa en tiempo real del prototipo |
| Prettier | Formateo automático del código |
| GitLens | Visualización avanzada del historial de Git |
| ESLint | Detección de errores en JavaScript |
| HTML CSS Support | Autocompletado para HTML y CSS |

---

### 4.3 Gestión de Proyecto — Trello

**Herramienta:** Trello (tablero Kanban digital)

**Justificación:** Permite organizar las tareas del proyecto en columnas de estado, asignar responsables y dar seguimiento visual al avance del desarrollo según el modelo incremental adoptado.

**Columnas del tablero:**
- **Backlog** — Tareas identificadas pero no iniciadas
- **En progreso** — Tareas actualmente en desarrollo
- **En revisión** — Tareas completadas pendientes de verificación
- **Completado** — Tareas finalizadas y verificadas

---

### 4.4 Diseño de Prototipos — Figma

**Herramienta:** Figma (diseño de interfaces)

**Justificación:** Herramienta colaborativa en línea para diseñar mockups y prototipos de la interfaz de usuario antes de codificar. Permite validar el diseño con los stakeholders.

**Uso en el proyecto:**
- Diseño de wireframes de cada pantalla del sistema.
- Definición de la paleta de colores y tipografía.
- Prototipado interactivo para validación con el jefe de taller.

---

### 4.5 Documentación Colaborativa — Google Docs

**Herramienta:** Google Docs / Google Drive

**Justificación:** Permite la edición colaborativa en tiempo real de los documentos del proyecto, con historial de versiones integrado y acceso desde cualquier dispositivo.

**Documentos gestionados:**
- Documento de requisitos (SRS)
- Cronograma de actividades
- Actas de reunión
- Informes de avance

---

### 4.6 Comunicación del Equipo — WhatsApp + Google Meet

| Herramienta | Uso |
|-------------|-----|
| WhatsApp | Comunicación diaria rápida, coordinación de tareas |
| Google Meet | Reuniones semanales de seguimiento y revisiones de código |

---

## 5. Plan de Gestión de Configuración

### 5.1 Identificación de la Configuración

Cada elemento de configuración se identifica con:
- **Nombre del archivo** descriptivo
- **Versión** controlada por Git (hash de commit)
- **Fecha de última modificación**
- **Responsable** del último cambio

### 5.2 Control de Cambios

Todo cambio al sistema sigue este procedimiento:

```
1. Identificar la necesidad del cambio (bug, nueva funcionalidad, mejora)
2. Crear una rama específica (feature/ o hotfix/)
3. Implementar el cambio en la rama
4. Verificar que funciona correctamente (pruebas locales)
5. Solicitar revisión de un compañero del equipo
6. Integrar a la rama develop
7. Una vez estable, integrar a main (liberación)
```

### 5.3 Control de Versiones del Sistema

| Versión | Descripción | Fecha |
|---------|-------------|-------|
| v0.1 | Estructura base HTML + Login | Semana 1 |
| v0.2 | Dashboard + Módulo de órdenes (RF01) | Semana 2 |
| v0.3 | Asignación de técnicos + Diagnóstico (RF02, RF03) | Semana 3 |
| v0.4 | Seguimiento Kanban + Estados (RF04, RF06) | Semana 4 |
| v0.5 | Reportes + Notificaciones (RF05, RF07) | Semana 5 |
| v0.6 | Autenticación por roles (RF08) | Semana 6 |
| v0.7 | Gestión de usuarios y clientes (RF09, RF10) | Semana 7 |
| v1.0 | Versión estable completa — entrega final | Semana 8 |

### 5.4 Auditoría de Configuración

Se realizan auditorías de configuración en cada incremento para verificar:
- Que todos los archivos estén bajo control de versiones.
- Que los commits tengan mensajes descriptivos.
- Que la rama main solo contenga código estable y probado.
- Que la documentación esté actualizada respecto al código.

---

## 6. Línea Base del Proyecto

La línea base es el conjunto de artefactos aprobados en un momento determinado que sirve como referencia para futuros cambios:

| Línea Base | Contenido | Criterio de Aprobación |
|------------|-----------|----------------------|
| LB-Requisitos | Documento SRS con RF01-RF10 + RNF01-RNF10 | Aprobación del docente |
| LB-Diseño | Prototipos en Figma + arquitectura del sistema | Revisión del equipo |
| LB-Código v1.0 | Código fuente funcional con todos los RF implementados | Pruebas exitosas |
| LB-Documentación | Todos los documentos del proyecto finalizados | Revisión final |

---

## 7. Estructura del Repositorio

```
GESTION-VILLACOB/
├── index.html              ← Página principal del sistema
├── styles.css              ← Estilos y diseño responsive
├── app.js                  ← Lógica de negocio e interactividad
├── docs/
│   ├── requisitos.docx     ← Documento de requisitos (SRS)
│   ├── cronograma.xlsx     ← Cronograma de actividades
│   ├── gestion-config.md   ← Este informe
│   └── manual-usuario.pdf  ← Manual de usuario
├── assets/
│   └── img/                ← Imágenes y recursos gráficos
├── .gitignore              ← Archivos excluidos del control de versiones
└── README.md               ← Descripción general del proyecto
```

---

## 8. Roles y Responsabilidades en la Gestión de Configuración

| Rol | Responsable | Responsabilidades |
|-----|-------------|-------------------|
| Administrador de Configuración | Luis Felipe Diaz Anaya | Gestionar repositorio, definir ramas, controlar integraciones a main |
| Desarrollador Frontend | Brayan Alfonso Contreras Ustate | Implementar interfaces, seguir convenciones de código, hacer commits descriptivos |
| Desarrollador de Lógica | Alvaro Jose Prasca Ramos | Implementar lógica de negocio, pruebas funcionales, documentar cambios |

---

## 9. Herramientas de Configuración del Software — Resumen

| Categoría | Herramienta | Función |
|-----------|-------------|---------|
| Control de versiones | Git + GitHub | Rastreo de cambios, ramas, historial |
| Editor de código | Visual Studio Code | Desarrollo, depuración, extensiones |
| Gestión de proyecto | Trello | Organización de tareas, asignación |
| Diseño UI/UX | Figma | Prototipos, wireframes, validación |
| Documentación | Google Docs / Drive | Edición colaborativa, almacenamiento |
| Comunicación | WhatsApp + Google Meet | Coordinación diaria, reuniones |
| Pruebas | Navegador Chrome DevTools | Depuración, responsive, consola |
| Formateo de código | Prettier | Estilo consistente en todo el código |
| Calidad de código | ESLint | Detección de errores y malas prácticas |

---

## 10. Conclusiones

La gestión de la configuración aplicada en este proyecto permite:

1. **Trazabilidad completa**: Todo cambio queda registrado con su autor, fecha y descripción, facilitando la identificación de responsabilidades y la reversión de errores.

2. **Integridad del producto**: Las líneas base y el control de ramas garantizan que solo el código probado y aprobado llegue a la versión estable del sistema.

3. **Colaboración efectiva**: Las herramientas seleccionadas permiten que los tres integrantes del equipo trabajen simultáneamente sin conflictos, manteniendo la coherencia del código.

4. **Proceso ordenado**: El procedimiento de control de cambios asegura que cada modificación pase por un flujo de verificación antes de ser integrada, reduciendo la probabilidad de defectos en el producto final.

La adopción de estas prácticas profesionales de gestión de configuración es fundamental para garantizar la calidad del software desarrollado y constituye una competencia esencial para el ejercicio profesional de la ingeniería de sistemas.

---

## 11. Referencias

- Pressman, R. (2014). Ingeniería del Software: Un Enfoque Práctico. McGraw-Hill. Capítulo 22: Gestión de la Configuración del Software.
- IEEE Std 828-2012. Standard for Configuration Management in Systems and Software Engineering.
- Sommerville, I. (2016). Software Engineering. Pearson. Capítulo 25: Configuration Management.
- Git Documentation. https://git-scm.com/doc
- GitHub Docs. https://docs.github.com
