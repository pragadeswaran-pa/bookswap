const { z } = require('zod');

const createBookBody = z.object({
  title: z.string().min(1).max(160),
  author: z.string().min(1).max(160),
  genre: z.string().max(80).optional(),
  condition: z.enum(['New', 'Used']),
  description: z.string().max(2000).optional(),
  isAvailable: z.boolean().optional(),
});

const updateBookBody = createBookBody.partial();

const listBooksQuery = z.object({
  q: z.string().max(200).optional(),
  title: z.string().max(160).optional(),
  author: z.string().max(160).optional(),
  genre: z.string().max(80).optional(),
  condition: z.enum(['New', 'Used']).optional(),
  isAvailable: z.coerce.boolean().optional(),
  ownerId: z.string().min(24).optional(),
  city: z.string().max(120).optional(),
  pincode: z.string().max(20).optional(),

  lat: z.coerce.number().min(-90).max(90).optional(),
  lng: z.coerce.number().min(-180).max(180).optional(),
  radiusKm: z.coerce.number().min(0.1).max(200).optional(),

  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
});

module.exports = { createBookBody, updateBookBody, listBooksQuery };

