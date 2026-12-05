/**
 * Datos estructurados (schema.org, JSON-LD) para los buscadores. Solo usan datos que el sitio ya
 * publica (bloques globales de la plataforma y colecciones): nada se inventa. Un dato vacío en la
 * plataforma simplemente no sale.
 *
 * Se pasan a `BaseLayout` con la prop `jsonLd`.
 */
import type { Contacto, Marca } from "./content";
import type { FaqItem, Product } from "../data/types";

type Dato = Record<string, unknown>;

/** Quita las claves vacías (`null`, `undefined`, `""`, `[]`) para no publicar campos sin valor. */
function limpio(dato: Dato): Dato {
  return Object.fromEntries(
    Object.entries(dato).filter(([, v]) => v != null && v !== "" && !(Array.isArray(v) && v.length === 0)),
  );
}

/**
 * El negocio (página de inicio). Sin ciudad ni horario estructurado: la plataforma da la dirección
 * sin ciudad y el horario sin días, y completarlos sería inventar. Tampoco `parentOrganization`
 * (la relación legal Wellbusiness–Idrocomsolutions está pendiente de validación).
 */
export function jsonLdNegocio(marca: Marca, contacto: Contacto, site: URL): Dato {
  return limpio({
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "@id": new URL("/#negocio", site).href,
    name: marca.nombre,
    description: marca.descripcionPorDefecto,
    url: new URL("/", site).href,
    logo: new URL("/images/brand/wellbusiness-logo-960.webp", site).href,
    image: new URL("/images/brand/wellbusiness-logo-960.webp", site).href,
    telephone: contacto.telefono,
    email: contacto.correo,
    address: contacto.direccion
      ? { "@type": "PostalAddress", streetAddress: contacto.direccion, addressCountry: "EC" }
      : null,
    areaServed: { "@type": "Country", name: "Ecuador" },
    sameAs: [contacto.facebook, contacto.instagram].filter(Boolean),
  });
}

/**
 * Ficha de producto. Sin `offers`: el catálogo es informativo, sin precios públicos. (Google
 * necesita precio u opiniones para mostrar la ficha "enriquecida" de producto; aun así el dato le
 * sirve para entender la página.)
 */
export function jsonLdProducto(product: Product, url: string): Dato {
  return limpio({
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.summary,
    url,
    category: product.category,
    image: product.fotos.map((f) => f.src),
    brand: /^motorola\b/i.test(product.name) ? { "@type": "Brand", name: "Motorola" } : null,
  });
}

/** Ruta de navegación (migas de pan): lista de [nombre, ruta absoluta o relativa al sitio]. */
export function jsonLdMigas(items: [string, string][], site: URL): Dato {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map(([name, ruta], i) => ({
      "@type": "ListItem",
      position: i + 1,
      name,
      item: new URL(ruta, site).href,
    })),
  };
}

/** Preguntas frecuentes (Contacto). */
export function jsonLdFaq(items: FaqItem[]): Dato {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  };
}
