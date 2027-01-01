# CopDull: deshabilitar sync y añadir exportar/importar configuración y marcadores

Branch: `feat/export-import-backup`

## Specs

S1. En Settings, la sección "Sincronización" sigue visible, pero el interruptor `toggleSyncSetting` queda deshabilitado (`disabled`) y muestra una nota de que la sincronización no está disponible; no se escribe ni se lee de `browser.storage.sync`.

S2. En Settings se añade una sección "Copia de seguridad" con dos botones: uno para exportar configuración y marcadores, y otro para importar.

S3. Exportar descarga un archivo JSON llamado `copdull-backup-YYYY-MM-DD.json` con esta forma:

```json
{ "app": "copdull", "version": 1, "exportedAt": "<ISO date>", "config": { ... }, "bookmarks": [ ... ] }
```

donde `config` es la configuración actual completa y `bookmarks` es el contenido de la raíz "Barra de marcadores" (nodo `1`).

S4. Importar lee un archivo JSON elegido por el usuario, valida el esquema (`app === "copdull"`, `version === 1`, `config` objeto, `bookmarks` array) y muestra un modal de confirmación antes de aplicar nada. Si el archivo no es válido, muestra un modal de información con el error y no modifica nada.

S5. Al confirmar la importación: se aplica la configuración del archivo (tema, idioma, color, toggles), se reemplaza todo el contenido actual de la barra de marcadores por el árbol importado y se refresca la vista de marcadores.

S6. Las etiquetas nuevas existen en los tres idiomas (es, en, ca) en `i18n/translations.js`.

S8. En la sección "Copia de seguridad", el texto descriptivo y los botones tienen separación visible (no pegados), y los botones se etiquetan "Exportar" e "Importar" (sin la palabra "copia").

S7. La sincronización queda deshabilitada también a nivel de código: `enableSync` sigue en `DEFAULT_CONFIG` como `false`, y `loadConfig`/`saveConfig` no llaman a `browser.storage.sync`.

## Tasks

- T1 (S1, S7) — Deshabilitar sync en `modules/settings.js`.
- T2 (S2, S3, S4, S5) — Módulo de exportación/importación y botones en Settings.
- T3 (S6) — Traducciones es/en/ca.
- T4 (S8) — Separación texto/botones y etiquetas "Exportar"/"Importar".

## Log

L1: "Buenas!! Hoy vamos a mejorar y añadir cosas increibles y quiero que me ayudes, vamos a pensar juntos de como llegar al objetivos. Lo primero, es deshabilitar en "Settings" la sincronización y añadir dos botones, uno para exportar configuración y marcadores y el otro para importar. Cada cambio que implique tocar archivos, se hara en una rama nueva, una vez verificada personalmente que funciona, te daré la orden para comitear, mergear a main y pushear."
L2: Decisión: sync visible pero bloqueada; importar reemplaza toda la barra de marcadores; exportar solo la barra de marcadores (raíz 1); importar aplica config y marcadores.
L3: "Con respecto a la funcionalidad, nada que decir, funciona bien, pero en cuanto a diseño, fijate [Image #1] los botones estan pegados al texto, hay que dar un poco de separación y los botones, quizá no sea necesario que contengan la palabra "copia", con "Exportar" e "Importar" será suficiente."
