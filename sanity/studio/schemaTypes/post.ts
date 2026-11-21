import { defineField, defineType } from 'sanity';

export default defineType({
  name: 'post',
  title: 'Entradas del Blog',
  type: 'document',
  fields: [
    defineField({
      name: 'title',
      title: 'Título del Post',
      type: 'string',
      validation: (Rule) => Rule.required().min(5).max(100),
    }),
    defineField({
      name: 'slug',
      title: 'URL del artículo',
      type: 'slug',
      options: { source: 'title', maxLength: 96 },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'category',
      title: 'Categoría',
      type: 'string',
      options: {
        list: [
          'Foco y Atención',
          'Manejo de Ansiedad',
          'Caso Práctico',
          'Padres y Familias',
          'Team Building',
        ],
      },
    }),
    defineField({
      name: 'mainImage',
      title: 'Imagen de Portada',
      type: 'image',
      options: { hotspot: true },
    }),
    defineField({
      name: 'publishedAt',
      title: 'Fecha de Publicación',
      type: 'datetime',
      initialValue: () => new Date().toISOString(),
    }),
    defineField({
      name: 'body',
      title: 'Contenido del Artículo',
      type: 'array',
      of: [
        { type: 'block' },
        {
          type: 'image',
          options: { hotspot: true },
          fields: [
            {
              name: 'alt',
              type: 'string',
              title: 'Texto alternativo',
            },
          ],
        },
      ],
    }),
  ],
  preview: {
    select: { title: 'title', media: 'mainImage' },
    prepare({ title, media }) {
      return { title, media };
    },
  },
});
