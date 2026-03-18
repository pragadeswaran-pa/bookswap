const { z } = require('zod');

const registerBody = z.object({
  name: z.string().min(2).max(80),
  email: z.string().email().max(254),
  password: z.string().min(8).max(72),
  city: z.string().max(120).optional(),
  pincode: z.string().max(20).optional(),
  lat: z.coerce.number().min(-90).max(90).optional(),
  lng: z.coerce.number().min(-180).max(180).optional(),
});

const loginBody = z.object({
  email: z.string().email().max(254),
  password: z.string().min(1).max(72),
});

const refreshBody = z.object({
  refreshToken: z.string().min(10),
});

module.exports = { registerBody, loginBody, refreshBody };

