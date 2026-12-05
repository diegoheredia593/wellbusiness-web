/**
 * `/sitemap.xml` — las páginas públicas del sitio más una URL por producto del catálogo
 * (leídos de la plataforma, igual que `/catalogo`). Sin `lastmod`: la plataforma no entrega una
 * fecha de cambio por producto y una fecha inventada haría que los buscadores la ignoren.
 * Si se agrega una página nueva al sitio, súmala a `PAGINAS`.
 */
import type { APIRoute } from 'astro';
import { getProductos } from '../lib/content';

export const prerender = false;

const PAGINAS = ['/', '/catalogo', '/servicios', '/sectores', '/cobertura', '/nosotros', '/contacto'];

const escaparXml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export const GET: APIRoute = async ({ site }) => {
  const base = site ?? new URL('https://idrocomsolutions.com');
  const productos = await getProductos();
  const rutas = [...PAGINAS, ...productos.map((p) => `/catalogo/${encodeURIComponent(p.slug)}`)];

  const urls = rutas.map((ruta) => `  <url><loc>${escaparXml(new URL(ruta, base).href)}</loc></url>`).join('\n');
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;

  return new Response(xml, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
};
