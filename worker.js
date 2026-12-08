/**
 * Cloudflare Worker - Proxy CORS para IPTV Player Web
 * Añade cabeceras Access-Control-Allow-Origin: * a listas M3U/M3U8, manifiestos HLS/DASH y segmentos de vídeo.
 * Reescribe rutas relativas en playlists .m3u8 para que todos los segmentos pasen también por el proxy.
 */

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, HEAD, POST, OPTIONS",
  "Access-Control-Allow-Headers": "*",
  "Access-Control-Expose-Headers": "*",
  "Access-Control-Max-Age": "86400"
};

export default {
  async fetch(request) {
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: CORS_HEADERS });
    }

    const reqUrl = new URL(request.url);
    const targetParam = reqUrl.searchParams.get("url");

    if (!targetParam) {
      return new Response(
        JSON.stringify({
          status: "ok",
          message: "Proxy CORS IPTV activo. Usa ?url=https://..."
        }),
        {
          status: 200,
          headers: { ...CORS_HEADERS, "Content-Type": "application/json; charset=utf-8" }
        }
      );
    }

    let targetUrl;
    try {
      targetUrl = new URL(targetParam);
    } catch {
      return new Response("URL de destino no válida", { status: 400, headers: CORS_HEADERS });
    }

    if (!["http:", "https:"].includes(targetUrl.protocol)) {
      return new Response("Protocolo no permitido", { status: 400, headers: CORS_HEADERS });
    }

    const upstreamHeaders = new Headers();
    upstreamHeaders.set(
      "User-Agent",
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36"
    );
    upstreamHeaders.set("Accept", "*/*");
    const range = request.headers.get("Range");
    if (range) upstreamHeaders.set("Range", range);

    try {
      const upstreamRes = await fetch(targetUrl.toString(), {
        method: request.method === "HEAD" ? "HEAD" : "GET",
        headers: upstreamHeaders,
        redirect: "follow"
      });

      const finalUrl = upstreamRes.url || targetUrl.toString();
      const contentType = upstreamRes.headers.get("Content-Type") || "";
      const outHeaders = new Headers(CORS_HEADERS);

      if (contentType) outHeaders.set("Content-Type", contentType);
      const acceptRanges = upstreamRes.headers.get("Accept-Ranges");
      if (acceptRanges) outHeaders.set("Accept-Ranges", acceptRanges);
      const contentRange = upstreamRes.headers.get("Content-Range");
      if (contentRange) outHeaders.set("Content-Range", contentRange);
      outHeaders.set("Cache-Control", "no-store");

      const isM3U =
        contentType.toLowerCase().includes("mpegurl") ||
        finalUrl.toLowerCase().includes(".m3u8") ||
        finalUrl.toLowerCase().includes(".m3u");

      if (isM3U && request.method !== "HEAD") {
        const text = await upstreamRes.text();
        const workerOrigin = `${reqUrl.origin}${reqUrl.pathname}`;
        const rewritten = rewriteM3U8(text, finalUrl, workerOrigin);
        outHeaders.set("Content-Type", "application/vnd.apple.mpegurl; charset=utf-8");
        return new Response(rewritten, {
          status: upstreamRes.status,
          headers: outHeaders
        });
      }

      return new Response(upstreamRes.body, {
        status: upstreamRes.status,
        headers: outHeaders
      });
    } catch (err) {
      return new Response(`Error conectando al servidor IPTV: ${err.message}`, {
        status: 502,
        headers: CORS_HEADERS
      });
    }
  }
};

function rewriteM3U8(content, baseUrl, workerEndpoint) {
  const lines = content.split(/\r?\n/);
  return lines
    .map((line) => {
      const trimmed = line.trim();
      if (!trimmed) return line;

      // Reescribir URI="..." dentro de etiquetas #EXT-X-KEY o #EXT-X-MAP
      if (trimmed.startsWith("#")) {
        return line.replace(/URI="([^"]+)"/gi, (_, rawUri) => {
          try {
            const abs = new URL(rawUri, baseUrl).toString();
            return `URI="${workerEndpoint}?url=${encodeURIComponent(abs)}"`;
          } catch {
            return `URI="${rawUri}"`;
          }
        });
      }

      // Reescribir URLs de segmentos o sub-playlists
      try {
        const abs = new URL(trimmed, baseUrl).toString();
        return `${workerEndpoint}?url=${encodeURIComponent(abs)}`;
      } catch {
        return line;
      }
    })
    .join("\n");
}
