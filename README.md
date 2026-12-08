# IPTV Player Web + Proxy CORS (Cloudflare Worker)

Paquete completo listo para desplegar sin errores de bloqueo CORS en navegadores web.

## Contenido del ZIP
1. `index.html`: Reproductor IPTV completo con soporte para listas M3U/M3U8 por URL, archivo local, texto pegado, canales sueltos, HLS.js, MPEG-TS, DASH, favoritos y panel para configurar tu Proxy CORS.
2. `worker.js`: Código listo para pegar en un **Cloudflare Worker** gratuito. Elimina los bloqueos CORS (`Access-Control-Allow-Origin: *`) tanto en la descarga de listas M3U como en la reproducción de manifiestos `.m3u8` y segmentos de vídeo `.ts`.

## Pasos para ponerlo en marcha en 2 minutos

### 1. Crear tu Proxy CORS gratuito en Cloudflare
1. Entra en [dash.cloudflare.com](https://dash.cloudflare.com) y abre **Workers & Pages** -> **Create** -> **Create Worker**.
2. Ponle un nombre (por ejemplo `iptv-cors-proxy`) y pulsa **Deploy**.
3. Pulsa **Edit code**, borra el código de ejemplo, pega todo el contenido de `worker.js` y pulsa **Deploy**.
4. Copia la URL que te da Cloudflare (por ejemplo `https://iptv-cors-proxy.tu-cuenta.workers.dev`).

### 2. Conectar el Proxy CORS a tu reproductor web
1. Sube `index.html` a tu web (GitHub Pages, InfinityFree o cualquier servidor) o ábrelo en tu navegador.
2. Pulsa **Configurar Worker CORS** en la barra superior, pega la URL de tu Worker y pulsa **Guardar Proxy CORS**.
3. Añade tu lista M3U desde **+ Añadir lista** y reproduce cualquier canal.
