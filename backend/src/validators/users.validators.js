const { z } = require('zod');

const updateProfileBody = z
  .object({
    name: z.string().min(2).max(80).optional(),
    city: z.string().max(120).optional(),
    pincode: z.string().max(20).optional(),
    lat: z.coerce.number().min(-90).max(90).optional(),
    lng: z.coerce.number().min(-180).max(180).optional(),
  })
  .refine((v) => !('lat' in v) || 'lng' in v, { message: 'lng is required when lat is provided' })
  .refine((v) => !('lng' in v) || 'lat' in v, { message: 'lat is required when lng is provided' });

const nearbyQuery = z.object({
  lat: z.coerce.number().min(-90).max(90),
  lng: z.coerce.number().min(-180).max(180),
  radiusKm: z.coerce.number().min(0.1).max(200).default(10),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
});

module.exports = { updateProfileBody, nearbyQuery };

