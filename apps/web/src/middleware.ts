/**
 * Cache-Control para las páginas dinámicas (Fase 4: la mayoría, ver
 * `astro.config.mjs`) — el contenido se edita en el portal y debe verse en
 * el sitio en minutos, no instantáneo; una edge cache corta evita pegarle
 * a D1 en cada visita sin dejar de reflejar cambios rápido.
 *
 * SEO: `www.idrocomsolutions.com` redirige (301) al dominio canónico sin
 * `www` (`site` en `astro.config.mjs`), para que los buscadores no vean
 * cada página dos veces.
 */
import { defineMiddleware } from 'astro:middleware';

const HOST_WWW = 'www.idrocomsolutions.com';

export const onRequest = defineMiddleware(async (context, next) => {
  if (!context.isPrerendered && context.url.hostname === HOST_WWW && context.site) {
    const destino = new URL(context.url.pathname + context.url.search, context.site);
    return new Response(null, { status: 301, headers: { Location: destino.href } });
  }

  const response = await next();
  // No pisar un Cache-Control que la propia ruta ya puso a propósito
  // (p. ej. /medios/[...clave] usa `immutable`, distinto y más agresivo
  // que el de las páginas de contenido).
  if (!context.isPrerendered && !response.headers.has('Cache-Control')) {
    response.headers.set('Cache-Control', 'public, max-age=300, stale-while-revalidate=3600');
  }
  return response;
});
