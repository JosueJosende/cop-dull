# Plan de Modificaciones y Nuevas Funcionalidades

Este documento detalla el plan de trabajo para implementar las funcionalidades solicitadas y sugeridas para la extensión "Cop d'ull".

## Funcionalidades Solicitadas

### 1. Búsqueda de Favoritos Guardados (IMPLEMENTADO)
**Objetivo**: Permitir al usuario encontrar rápidamente un marcador por su título o URL.
**Implementación**:
- Agregar una barra de búsqueda fija en la parte superior (`<header>`).
- Implementar un filtrado en tiempo real: al escribir, ocultar las tarjetas/enlaces que no coincidan.
- Opcional: Mostrar una vista de "Resultados de búsqueda" superpuesta si el filtrado en las tarjetas es confuso.
- **Prioridad**: Alta.

### 2. Mostrar y Ejecutar Aplicaciones de Navegador
**Objetivo**: Listar las aplicaciones de Chrome instaladas y permitir abrirlas.
**Implementación**:
- Descomentar y reactivar el módulo `apps.js`.
- Asegurar que `chrome.management` tiene permisos en `manifest.json` (ya está presente).
- Renderizar las aplicaciones en una sección separada o integrada en el layout masonry.
- **Prioridad**: Media.

### 3. Modificar y Eliminar Favoritos (IMPLEMENTADO)
**Objetivo**: Gestión completa de marcadores desde la nueva pestaña.
**Implementación**:
- **Menú Contextual**: Añadir menú click derecho en cada marcador.
- **Acciones**:
  - **Editar**: Abrir un modal para cambiar Título y URL. Usar `chrome.bookmarks.update`.
  - **Eliminar**: Mostrar confirmación y borrar usando `chrome.bookmarks.remove`.
- **Actualización UI**: Reflejar los cambios inmediatamente en el DOM sin recargar.
- **Prioridad**: Alta.

## Funcionalidades Sugeridas

### 4. Gestor de Pestañas Recientes y Top Sites (IMPLEMENTADO)
**Descripción**: Reactivar los módulos `recentTabs.js` y `topSites.js`.
**Beneficio**: Acceso rápido a la navegación previa.
**Implementación**: Similar a `apps.js`, asegurar visualización limpia.

### 5. Drag & Drop (Arrastrar y Soltar) (IMPLEMENTADO)
**Descripción**: Permitir reordenar marcadores y moverlos entre carpetas, así como arrastrar cualquier carpeta de la barra (`.card` o `.folder`) sobre otra carpeta de la barra para convertirla en subcarpeta.
**Implementación**: Usar API HTML5 Drag and Drop. Actualizar con `browser.bookmarks.move`.
- Al soltar una `.card` o `.folder` sobre la zona media (`.drop-target-folder`) de otra `.card` o `.folder`, se mueve con `parentId` igual al `dataset.id` de la carpeta destino y se refresca la vista (`refreshBookmarks`).
- Se impide soltar una carpeta dentro de sí misma, de una subcarpeta suya o de su propia `.card` ancestro.
- Se mantiene el comportamiento existente al soltar enlaces (`.link`) dentro de carpetas/cards y al reordenar con `placeholder`.

### 6. Temas y Personalización (IMPLEMENTADO)
**Descripción**: Modo Claro/Oscuro y colores de acento.
**Beneficio**: Mejor experiencia de usuario.
**Implementación**: Variables CSS y persistencia en `localStorage` o `chrome.storage`.

### 7. Sincronización de Configuración (DESHABILITADO)
**Descripción**: La sección de sincronización permanece visible en Settings pero con el interruptor deshabilitado y una nota de no disponibilidad. Se eliminaron las lecturas y escrituras a `browser.storage.sync`.

### 11. Copia de Seguridad: Exportar e Importar (IMPLEMENTADO)
**Descripción**: Permitir exportar e importar la configuración actual y el árbol de la barra de marcadores (raíz `1`) en formato JSON (`copdull-backup-YYYY-MM-DD.json`).
**Implementación**:
- Nuevo módulo `modules/backup.js` con helpers puros de serialización y validación de esquema (`app: "copdull"`, `version: 1`).
- En Settings, nueva sección "Copia de seguridad" con botones para exportar e importar (validación previa, modal de error si no es válido y modal de confirmación antes de reemplazar configuración y marcadores).
- Traducciones añadidas en `es`, `en` y `ca`.

### 12. Arrastrar Carpeta a Espacio Libre para Crear Card (IMPLEMENTADO)
**Descripción**: Al arrastrar una carpeta (`.folder`) y soltarla en el espacio libre fuera de `.card`, `.folder` y `.link`, la carpeta se mueve a la raíz de la Barra de marcadores (nodo `1`) y pasa a mostrarse como una card propia.
**Implementación**:
- En `modules/dragDrop.js`, `handleDragOver` limpia el estado de `.drop-target-folder` y `placeholder` al pasar por espacio libre (manteniendo `e.preventDefault()`).
- En `handleDrop`, si no hay `.drop-target-folder` ni `placeholder` adjunto, el drop ocurre fuera de `.card`, `.folder` y `.link`, y el origen es una `.folder` (ni `.card` ni `.link`), se ejecuta `browser.bookmarks.move` con `parentId: '1'` y al completarse se refresca la vista (`getTree` -> `displayBookmarks` -> `initDragDrop`).
- Se conserva el comportamiento existente al soltar dentro de carpetas/cards, al reordenar con `placeholder`, y al soltar `.card` o `.link` en espacio libre (sin acción).

### 8. Limpieza de marcadores (IMPLEMENTADO)
**Descripción**: Eliminar marcadores que se repiten, marcadores que no se usan y marcadores que no existen.
**Beneficio**: Mejor organización visual.
**Implementación**: Añadir un botón de "limpiar marcadores" y visualizar los marcadores que se van a eliminar, el usuario debe confirmar la eliminación.

### 9. Mejorar navegación por carpetas (IMPLEMENTADO)
**Descripción**: Menu contextual en tarjetas para abrir todo, editar, eliminar y crear carpetas.
**Beneficio**: Mejor experiencia de usuario.
**Implementación**: Añadir un botón de "volver atras" en vez de navegación "miga de pan" (breadcrumbs) en la cabecera de la tarjeta para volver atrás. Ejemplo: en la parte izquierda mostrar el nombre de la carpeta actual y un botón de "volver atras" en la parte derecha que permita volver a la carpeta anterior.

### 10. Modificar y Eliminar Carpetas (IMPLEMENTADO)
**Descripción**: Gestión completa de carpetas desde la nueva pestaña.
**Beneficio**: Mejor experiencia de usuario.
**Implementación**:
- **Menú Contextual**: Añadir menú click derecho en cada carpeta.
- **Acciones**:
  - **Editar**: Abrir un modal para cambiar Título y URL. Usar `chrome.bookmarks.update`.
  - **Eliminar**: Mostrar confirmación y borrar todas las carpetas y marcadores que pertenecen a la carpeta usando `chrome.bookmarks.remove`.
- **Actualización UI**: Reflejar los cambios inmediatamente en el DOM sin recargar.
- **Prioridad**: Media.

## Hoja de Ruta (Roadmap)

### Fase 1: Reactivación y Limpieza
- [ ] Reactivar `apps.js` y mostrar aplicaciones.
- [x] Reactivar `recentTabs.js` (opcional, evaluar impacto visual).
- [ ] Limpiar y unificar estilos CSS.

### Fase 2: Funcionalidades Core (User Requests)
- [x] Implementar Barra de Búsqueda.
- [x] Implementar Editar/Eliminar Marcadores (UI + Lógica).

### Fase 3: Experiencia de Usuario
- [x] Añadir animaciones de transición.
- [x] Mejorar el diseño de las tarjetas (feedback visual al hacer hover).
- [x] Implementar Drag & Drop básico.
- [x] Modificar y Eliminar Carpetas.
 
 ### Fase 4: Configuración
- [x] Temas y Personalización (Tema Claro/Oscuro Implementado).
- [x] Sincronización de Configuración.
- [x] Internacionalización. (catalán, español, inglés)
