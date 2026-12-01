/**
 * Páginas de categoría y estilo. `value` es el valor de la API;
 * `slug` es el segmento de URL (/cuadros/{slug} o /cuadros/estilo/{slug}).
 */
export interface Taxon {
  kind: 'category' | 'style';
  value: string;
  slug: string;
  /** Título de la página (H1), en plural. */
  name: string;
  /** Texto corto e introductorio para la página. */
  intro: string;
}

const cat = (value: string, name: string, intro: string): Taxon => ({
  kind: 'category',
  value,
  slug: value,
  name,
  intro,
});
const sty = (value: string, name: string, intro: string): Taxon => ({
  kind: 'style',
  value,
  slug: value.replace(/_/g, '-'),
  name,
  intro,
});

export const CATEGORIES: Taxon[] = [
  cat('naturaleza', 'Cuadros de naturaleza', 'Paisajes, bosques, montañas y atardeceres que llevan calma y color a tu sala, habitación u oficina.'),
  cat('abstracto', 'Cuadros abstractos', 'Formas, texturas y colores para dar un toque moderno y con personalidad a cualquier pared.'),
  cat('urbano', 'Cuadros urbanos', 'Ciudades, calles y skylines para espacios con un estilo contemporáneo y cosmopolita.'),
  cat('personas', 'Cuadros de personas', 'Retratos y figuras humanas que aportan emoción y carácter a tu decoración.'),
  cat('animales', 'Cuadros de animales', 'Fauna salvaje, mascotas y aves en composiciones llenas de vida para tu hogar.'),
  cat('frases', 'Cuadros con frases', 'Frases inspiradoras y tipografía decorativa para oficinas, estudios y habitaciones.'),
  cat('botanico', 'Cuadros botánicos', 'Hojas, flores y plantas que llenan de frescura salas, comedores y dormitorios.'),
  cat('mapas', 'Cuadros de mapas', 'Mapas de ciudades, países y del mundo para viajeros y espacios de trabajo.'),
  cat('infantil', 'Cuadros infantiles', 'Ilustraciones alegres y tiernas pensadas para habitaciones de niños y bebés.'),
  cat('fotografia', 'Cuadros de fotografía', 'Fotografías impresas en gran formato para decorar con realismo y detalle.'),
  cat('gastronomia', 'Cuadros de gastronomía', 'Comida, café y bebidas para cocinas, comedores, cafeterías y restaurantes.'),
  cat('musica', 'Cuadros de música', 'Instrumentos, artistas y ritmos para quienes viven la música en cada rincón.'),
  cat('cine', 'Cuadros de cine', 'Escenas, personajes y referencias del séptimo arte para tu sala o tu estudio.'),
  cat('superheroes', 'Cuadros de superhéroes', 'Héroes y personajes icónicos para habitaciones, salas de juego y espacios gamer.'),
  cat('deportes', 'Cuadros de deportes', 'Fútbol, ciclismo y más deportes para gimnasios, oficinas y habitaciones.'),
  cat('marino', 'Cuadros marinos', 'Mar, playas y vida marina para crear ambientes relajados y luminosos.'),
  cat('espacio', 'Cuadros del espacio', 'Planetas, galaxias y astronautas para soñadores y amantes del universo.'),
  cat('arquitectura', 'Cuadros de arquitectura', 'Edificios, monumentos y detalles arquitectónicos para espacios elegantes.'),
  cat('moda', 'Cuadros de moda', 'Ilustraciones y fotografía de moda para vestidores, boutiques y habitaciones.'),
  cat('religioso', 'Cuadros religiosos', 'Imágenes de fe y espiritualidad para el hogar y espacios de oración.'),
  cat('mitologia', 'Cuadros de mitología', 'Dioses, criaturas y leyendas de distintas culturas en clave decorativa.'),
  cat('geometrico', 'Cuadros geométricos', 'Líneas, figuras y patrones geométricos para una decoración moderna y ordenada.'),
];

export const STYLES: Taxon[] = [
  sty('minimalista', 'Cuadros minimalistas', 'Composiciones limpias y sobrias que decoran sin recargar tu espacio.'),
  sty('acuarela', 'Cuadros en acuarela', 'Colores suaves y transparencias que aportan delicadeza a cualquier ambiente.'),
  sty('line_art', 'Cuadros line art', 'Ilustraciones de trazo continuo, elegantes y modernas.'),
  sty('pop_art', 'Cuadros pop art', 'Colores vibrantes e íconos de la cultura popular para espacios con energía.'),
  sty('vintage', 'Cuadros vintage', 'Estética retro y nostálgica para una decoración con historia.'),
  sty('nordico', 'Cuadros nórdicos', 'Estilo escandinavo de tonos neutros y formas simples para espacios cálidos.'),
  sty('japones', 'Cuadros estilo japonés', 'Inspiración oriental, serenidad y equilibrio para tu hogar.'),
  sty('geometrico', 'Cuadros de estilo geométrico', 'Arte construido con figuras y patrones para ambientes contemporáneos.'),
  sty('realista', 'Cuadros realistas', 'Imágenes detalladas y fieles a la realidad para decorar con impacto.'),
  sty('surrealista', 'Cuadros surrealistas', 'Escenas oníricas e inesperadas para quienes buscan algo diferente.'),
  sty('expresionista', 'Cuadros expresionistas', 'Color intenso y pinceladas emotivas que no pasan desapercibidas.'),
  sty('impresionista', 'Cuadros impresionistas', 'Luz, color y pincelada suelta inspirados en los grandes maestros.'),
  sty('collage', 'Cuadros collage', 'Composiciones con capas, recortes y texturas llenas de creatividad.'),
  sty('digital', 'Cuadros de arte digital', 'Obras creadas digitalmente con colores y efectos modernos.'),
  sty('ilustracion', 'Cuadros de ilustración', 'Ilustraciones decorativas con personalidad para cualquier espacio.'),
  sty('fotografia_artistica', 'Cuadros de fotografía artística', 'Fotografía con mirada de autor para decorar con elegancia.'),
  sty('art_deco', 'Cuadros art déco', 'Glamour, simetría y detalles dorados inspirados en los años 20.'),
  sty('graffiti', 'Cuadros de graffiti', 'Arte callejero y urbano lleno de color y actitud.'),
  sty('pixel_art', 'Cuadros pixel art', 'Arte retro de videojuegos para espacios gamer y creativos.'),
  sty('clasico', 'Cuadros clásicos', 'Obras de estilo clásico para una decoración atemporal.'),
];

export function findCategory(slug: string | undefined) {
  return CATEGORIES.find((t) => t.slug === slug);
}
export function findStyle(slug: string | undefined) {
  return STYLES.find((t) => t.slug === slug);
}
export function categoryByValue(value: string) {
  return CATEGORIES.find((t) => t.value === value);
}
export function styleByValue(value: string) {
  return STYLES.find((t) => t.value === value);
}
export function taxonPath(t: Taxon): string {
  return t.kind === 'category' ? `/cuadros/${t.slug}` : `/cuadros/estilo/${t.slug}`;
}
