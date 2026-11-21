import { createClient } from '@sanity/client';
import imageUrlBuilder from '@sanity/image-url';
import type { SanityImageSource } from '@sanity/image-url/lib/types/types';

const projectId = import.meta.env.PUBLIC_SANITY_PROJECT_ID;
const dataset = import.meta.env.PUBLIC_SANITY_DATASET || 'production';
const apiVersion = import.meta.env.PUBLIC_SANITY_API_VERSION || '2024-01-01';

export const isSanityConfigured = Boolean(projectId && projectId !== 'your_project_id');

export const client = createClient({
  projectId: isSanityConfigured ? projectId : 'placeholder',
  dataset,
  apiVersion,
  useCdn: false,
});

const builder = imageUrlBuilder(client);

export function urlFor(source: SanityImageSource) {
  return builder.image(source);
}

export function sanityImage(
  source: SanityImageSource,
  { widths, aspect, quality = 75 }: { widths: number[]; aspect: number; quality?: number },
) {
  const build = (w: number) =>
    urlFor(source).width(w).height(Math.round(w / aspect)).fit('crop').auto('format').quality(quality).url();
  const largest = Math.max(...widths);
  return {
    src: build(largest),
    srcset: widths.map((w) => `${build(w)} ${w}w`).join(', '),
    width: largest,
    height: Math.round(largest / aspect),
  };
}

export interface FallbackPost {
  title: string;
  slug: { current: string };
  publishedAt: string;
  category: string;
  excerpt: string;
  paragraphs: string[];
  sections: { heading: string; body: string }[];
}

export const FALLBACK_POSTS: FallbackPost[] = [
  {
    title: 'El error ya pasó. ¿Tu mente sigue ahí?',
    slug: { current: 'volver-al-foco' },
    publishedAt: '2026-10-15T12:00:00Z',
    category: 'Foco y Atención',
    excerpt:
      'Un error dura segundos, pero la mente puede repetirlo durante minutos. Aprende una rutina de reinicio en tres pasos para volver a la tarea.',
    paragraphs: [
      'Un error dura segundos. Sin embargo, la mente suele repetirlo durante minutos con preguntas como "¿por qué hice eso?" o "no me puede volver a pasar".',
      'Mientras revisas la jugada anterior, la competencia sigue avanzando. El problema no es fallar, sino no poder soltar el error a tiempo.',
    ],
    sections: [
      {
        heading: 'Qué cambia cuando quedas atrapado en el error',
        body: 'Te apuras intentando compensar en la siguiente acción, dejas de leer señales del entorno y acumulas frustración en el espacio mental que necesita la tarea.',
      },
      {
        heading: 'Rutina de reinicio en 3 pasos',
        body: '1) Detecta: reconoce "me quedé en el error". 2) Regula: suelta el aire y baja la tensión corporal. 3) Vuelve: elige una señal concreta como la próxima jugada, ola o acción.',
      },
      {
        heading: 'Idea clave',
        body: 'Concentrarse no es no distraerse. Es aprender a volver una y otra vez al presente.',
      },
    ],
  },
  {
    title: 'Cómo controlar la ansiedad antes de competir',
    slug: { current: 'control-ansiedad-competencia' },
    publishedAt: '2026-09-28T12:00:00Z',
    category: 'Caso Práctico',
    excerpt:
      'Caso real: cómo un deportista de 22 años pasó de ansiedad paralizante a activación funcional en 4 semanas.',
    paragraphs: [
      'Muchos deportistas llegan a consulta con manos sudorosas, pensamientos intrusivos como "voy a fallar" y alta autoexigencia antes de competir.',
      'El objetivo no es eliminar los nervios, sino transformar la ansiedad paralizante en activación funcional al servicio del rendimiento.',
    ],
    sections: [
      {
        heading: 'Herramientas aplicadas',
        body: 'Trabajamos con respiración 4-7-8 para regular la activación fisiológica, reencuadre cognitivo para cuestionar pensamientos automáticos, un ritual precompetitivo de 3 minutos y un diario de ansiedad deportiva.',
      },
      {
        heading: 'Resultados en 4 semanas',
        body: 'El deportista aprendió a identificar la señal temprana, ponerle nombre y aplicar sus técnicas antes de que escalara. Logró competir sin bloqueo y con mayor confianza.',
      },
    ],
  },
  {
    title: 'La ansiedad en el deporte no se elimina, se entrena',
    slug: { current: 'ansiedad-se-entrena' },
    publishedAt: '2026-09-10T12:00:00Z',
    category: 'Psicoeducación',
    excerpt:
      'Tu cerebro busca protegerte bajo presión. Entender cómo funciona la amígdala y tu zona óptima de activación cambia tu forma de competir.',
    paragraphs: [
      'No hay deporte sin ansiedad. El debut, la presión, el error y las expectativas activan la respuesta de alerta del organismo.',
      'Bajo incertidumbre, el cerebro prioriza protegerte antes que rendir al máximo. Si la activación es muy baja te desconectas; si es demasiado alta te bloqueas.',
    ],
    sections: [
      {
        heading: 'Encuentra tu zona óptima',
        body: 'Cada deportista vive la activación de manera distinta. Reconocer qué situaciones disparan tu alerta y cómo se manifiesta en tu cuerpo, movimiento y mente es el primer paso.',
      },
      {
        heading: 'Ejercicios base para entrenar la calma',
        body: 'Practica respiración 6×6 (inhala 6 segundos, exhala 6 segundos), entrena atención plena sin juicio y define metas individuales claras con posibles obstáculos y soluciones.',
      },
    ],
  },
];
