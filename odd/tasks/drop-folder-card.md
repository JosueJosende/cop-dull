# CopDull: arrastrar carpeta a espacio libre crea una card

Branch: `feat/drop-folder-card`

## Specs

S1. Al arrastrar una carpeta (`.folder`) y soltarla en el espacio libre de la página (fuera de `.card`, `.folder`, `.link`), la carpeta se mueve en el árbol de marcadores a la raíz de la Barra de marcadores (nodo `1`) y la vista se refresca mostrando una card propia con el nombre de la carpeta y su contenido.

S2. El movimiento es persistente: usa `browser.bookmarks.move` con `parentId: '1'` y, tras completarse, refresca la vista de marcadores (mismo patrón que `refreshBookmarks()` en `modules/addFolder.js`: `browser.bookmarks.getTree`, `displayBookmarks(nodes)`, `initDragDrop()`).

S3. El comportamiento actual de soltar una carpeta dentro de otra carpeta o card se mantiene sin cambios.

S4. El reordenar existente (placeholder entre cards/carpetas) se mantiene sin cambios.

S5. Arrastrar una card (`.card`) y soltarla en espacio libre no hace nada (no crea card ni mueve nada).

S6. Si el drop en espacio libre se hace con un enlace (`.link`) o un elemento distinto de una carpeta, no se mueve nada (comportamiento actual).

S7. Cualquier carpeta de la barra — tanto una card (`.card`, carpeta de primer nivel) como una subcarpeta (`.folder`) — puede arrastrarse y soltarse sobre otra carpeta de la barra (otra `.card` o `.folder`), pasando la arrastrada a ser subcarpeta de la destino. El movimiento usa `browser.bookmarks.move` con el id de la carpeta destino como `parentId` y refresca la vista tras completarse.

S8. Al soltar una carpeta sobre otra, la carpeta destino se resalta (`.drop-target-folder`) y la arrastrada no puede soltarse dentro de sí misma ni de una subcarpeta suya.

S9. Las cards (`.card`, carpetas de primer nivel) son arrastrables: tienen `draggable = true`, de modo que `.card → .card` funciona.

S10. Al arrastrar una carpeta (`.card` o `.folder`) sobre la cabecera (`.card-header`) de otra `.card`, se suelta DENTRO de esa card (pasa a ser subcarpeta), con resaltado `.drop-target-folder` en la card destino; el reordenar en los bordes de la card se mantiene.

## Tasks

- T1 (S1, S2, S3, S4, S5, S6) — Manejar drop en espacio libre en `modules/dragDrop.js`.
- T2 (S7, S8) — Permitir arrastrar cards/carpetas y soltarlas dentro de otra carpeta de la barra como subcarpeta.
- T3 (S9) — Hacer arrastrables las `.card`.
- T4 (S10) — Soltar sobre la cabecera de una `.card` anida la carpeta arrastrada dentro.

## Log

L1: "Ahora quiero que al hacer drag & drop sobre una carpeta (arrastrarla y soltarla), se cree una card con el nombre de la carpeta y se muestre su contenido, [Image #1]"
L2: Decisión: mover la carpeta a la barra (persistente); soltar en el espacio libre de la página; mantener el comportamiento actual de soltar dentro de otra carpeta/card.
L3: "Bien, funciona!! Pero también quiero que cualquier carpeta de la barra, pueda ser arrastrada y soltada dentro de cualquier otra carpeta de barra, la arrastrada pasaria a ser una subcarpeta."
L4: "vale, pues el drag & drop de .card->.card no funciona"
L5: "funciona .card -> .folder, pero sigue sin funcionar .card -> .card"
