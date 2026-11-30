# Nexo · Control de clientes

Aplicación web para clientes, casos y seguimiento, hecha con HTML, CSS, JavaScript y Bootstrap. Incluye Inter y Font Awesome localmente.

**Sitio:** https://kevinMejia6.github.io/Control-Cliente/

## Funciones

- Clientes, casos, prioridades, responsables, fechas y estados.
- Resúmenes globales y por cliente, búsqueda y filtros.
- Historial, notas, referencia del correo, escalamiento y tiempo invertido.
- Revisión y cierre con registro del aprobador.
- Archivos adjuntos, descarga y vista previa de imágenes.
- Recordatorios programados y avisos de entrega con sonido; posponer y atender avisos.
- Modo claro/oscuro y barra lateral que se abre y cierra.
- Exportación CSV para Excel y respaldo/restauración JSON con adjuntos.

## Almacenamiento temporal

Todo se guarda en **localStorage**, sin servidor ni base de datos externa:

- `nexo-v1`: clientes, casos, historial, recordatorios, preferencias de sonido y adjuntos en Base64.
- `nexo-appearance`: tema y preferencia de la barra lateral de escritorio.

Los datos pertenecen al navegador y al dominio donde se abren. No se sincronizan entre equipos ni se envían al repositorio. Borrar los datos del navegador también elimina la información de la aplicación. Usa **Descargar respaldo** para conservar una copia.

Los adjuntos admiten **1 MB por archivo** y **1.5 MB por selección**; el conjunto codificado tiene un límite de 2 millones de caracteres para reservar espacio a los registros. La capacidad real depende del navegador. Si un guardado supera la cuota, se muestra un error y se conserva la versión anterior.

Para traer información del sitio anterior, descarga allí un respaldo y restáuralo en GitHub Pages. Los archivos que superen los nuevos límites deben reducirse antes de restaurarlos. El sitio comienza vacío, sin datos de ejemplo. Si un navegador aún tiene los ejemplos anteriores, la pantalla Clientes muestra «Quitar datos de ejemplo».

Los recordatorios con sonido requieren mantener la página abierta y pulsar **Activar sonido** en cada sesión. No hay notificaciones con el navegador cerrado. La aprobación registra un nombre manual; no es una firma autenticada ni un sistema multiusuario.

## GitHub Pages

El código del sitio está en `docs/`, con rutas relativas compatibles con `/Control-Cliente/`. Pages se configura desde **Settings → Pages → Deploy from a branch → main → /docs**. `.nojekyll` permite servir los archivos estáticos directamente. No se necesita compilación ni instalación para utilizarlo.

## Desarrollo y verificación

Con Node.js 22 o superior:

```sh
npm test
```

Para una vista previa local:

```sh
python3 -m http.server 4173 --directory docs
```

Abre http://localhost:4173. Las pruebas verifican horarios, archivos, respaldos y conservación de datos cuando localStorage está lleno. No requieren dependencias externas.

Las licencias de Inter y Font Awesome están incluidas junto a sus archivos.

## Flujo sencillo para Esteff

La pantalla inicial muestra clientes y sus cantidades pendientes/finalizadas. La navegación principal tiene dos opciones: **Clientes** y **Pendientes**. Dentro de cada cliente se consultan pendientes, finalizados o todos los casos y se registra una nueva solicitud.

Cada caso muestra su estado, prioridad, responsable y fechas, con un espacio directo para guardar avances. **Finalizar caso** solicita quién dio el visto bueno y conserva el historial. Los correos y datos complementarios del formulario, los archivos, recordatorios y acciones de revisión/escalamiento se despliegan solo cuando se necesitan. Se conservan los registros anteriores y localStorage; no hay migración destructiva.

### Seguimiento automático y puntos por cliente

- El cliente muestra sus puntos abiertos por estado: nuevos, desarrollo (incluye escalados), pruebas (incluye por revisar), corrección, capacitación y en curso si corresponde. Cada caso abierto cuenta una sola vez; tocar un contador filtra la lista.
- Cada caso mide automáticamente el tiempo calendario por estado y conserva la bitácora de cambios, avances, revisiones y aprobaciones. Las esperas, noches y fines de semana cuentan. El tiempo de trabajo manual es un dato separado.
- Los tiempos usan fechas guardadas en `nexo-v1`, por lo que siguen siendo correctos al cerrar y volver a abrir la página. Finalizar detiene la medición de seguimiento; reabrir inicia otra etapa y conserva los tiempos previos, excluyendo el intervalo cerrado.
- Los casos anteriores comienzan una medición parcial al abrir por primera vez esta versión. No se reconstruyen tiempos históricos sin evidencia. El promedio de cierre del cliente solo incluye cierres medidos desde el registro; el acumulado de desarrollo suma el tiempo de cada caso.
- Los respaldos JSON conservan las etapas y tiempos. Se admiten respaldos antiguos, iniciando una medición parcial al restaurarlos. El CSV añade tiempos por estado en minutos y señala si la medición es parcial.
- La bitácora registra el nombre del perfil local; no equivale a autenticación multiusuario. Los datos siguen siendo propios del navegador, sin sincronización.

Validación: `npm test` comprueba tiempos al recargar, etapas repetidas, cierres y reaperturas, migración sin duplicados, métricas aisladas por cliente, respaldos, adjuntos, recordatorios y errores de almacenamiento.

## Cuenta y guardado en la nube

Nexo pide **iniciar sesión** con correo y contraseña (Firebase Authentication) antes de mostrar cualquier dato; la pantalla de acceso incluye «Olvidé mi contraseña» y no permite crear cuentas. Las cuentas nuevas se agregan desde Firebase → Authentication → Usuarios → Agregar usuario. Al cerrar sesión con todo guardado en la nube, se borra la copia de ese navegador. Cada cuenta guarda sus datos en `nexo/<uid>/workspace` de Realtime Database; las reglas de `firebase/database.rules.json` solo permiten leer y escribir al dueño, con control de revisión para no pisar cambios de otro equipo.

Al conectar por primera vez, la app pregunta si subir los datos de este navegador o cargar los de la nube; nunca sube otra cuenta automáticamente. Sin internet se sigue guardando en el navegador y se sincroniza al reconectar.

Requisito en Firebase (proyecto `lastone-bsgkdw`): **Authentication → Sign-in method → Correo electrónico/contraseña → Habilitar**, y el dominio `kevinmejia6.github.io` en los dominios autorizados.

La app se puede instalar (manifest y service worker en la raíz del sitio).

### Tiempo en la bitácora

La bitácora de cada caso muestra arriba la etapa actual y cuánto lleva en ella (se actualiza sola), con el acumulado por estado. Cada cambio de estado indica cuánto estuvo el caso en la etapa anterior.

### Eliminar un cliente

En la ficha del cliente, «Eliminar cliente» abre una confirmación con el número de casos y archivos asociados. La eliminación incluye sus casos (abiertos y finalizados), bitácoras, tiempos, recordatorios y adjuntos; no afecta a otros clientes. Se puede descargar un respaldo antes de confirmar. El guardado local es atómico y utiliza la sincronización existente con Firebase.

### SLA: tiempo total del caso

Para Estefany, «SLA» mide tiempo calendario desde la apertura original hasta el cierre más reciente. Mientras está abierto, cuenta hasta el momento actual; al finalizar se detiene. Si se reabre, incluye todo el intervalo desde la apertura original, también los períodos cerrados anteriores. Esto se muestra por separado de la suma de tiempos por estado. No aplica metas de respuesta, horarios laborales ni semáforos de cumplimiento.

Los casos nuevos guardan `openedAt` con fecha y hora exactas. Para los anteriores se usa la fecha de creación registrada en la bitácora o la medición original completa. Si solo existe fecha de solicitud, se calcula desde las 00:00 de El Salvador y se etiqueta «Aproximado». Un caso finalizado sin evidencia de fecha de cierre no muestra un tiempo inventado. El SLA aparece en el detalle, listados, CSV y promedio de cierre por cliente; se conserva mediante la sincronización y los respaldos existentes.
