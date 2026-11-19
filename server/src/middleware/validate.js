import { z } from 'zod';

/**
 * Validate request body/params/query against a Zod schema.
 * Usage: router.post('/path', validate(mySchema), handler)
 */
export const validate = (schema, source = 'body') => (req, res, next) => {
  const result = schema.safeParse(req[source]);
  if (!result.success) {
    const errors = result.error.flatten().fieldErrors;
    const firstKey = Object.keys(errors)[0];
    const firstMsg = errors[firstKey]?.[0] || 'Validation failed';
    return res.status(422).json({ error: firstMsg, details: errors });
  }
  req.validated = result.data;
  next();
};

// ─── Common Schemas ─────────────────────────────────────────────────────────

export const registerSchema = z.object({
  username: z
    .string()
    .trim()
    .min(2, 'Username must be at least 2 characters')
    .max(30, 'Username cannot exceed 30 characters')
    .regex(/^[a-zA-Z0-9_\-]+$/, 'Username can only contain letters, numbers, underscores, and hyphens'),
  email: z.string().trim().toLowerCase().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters').max(100, 'Password is too long'),
});

export const loginSchema = z.object({
  email: z.string().trim().min(1, 'Email or username is required'),
  password: z.string().min(1, 'Password is required'),
});

export const resetPasswordSchema = z.object({
  email: z.string().trim().toLowerCase().email('Invalid email address'),
  secretkey: z.string().min(1, 'Secret key is required'),
  newpassword: z.string().min(6, 'Password must be at least 6 characters').max(100, 'Password is too long'),
});

export const createRoomSchema = z.object({
  name: z.string().min(2).max(30),
  description: z.string().max(150).default(''),
  password: z.string().max(20).default(''),
  access: z.coerce.number().min(0).max(11).default(0),
});

export const sendMessageSchema = z.object({
  content: z.string().min(1).max(5000).trim(),
  type: z.enum(['public__message', 'action__message']).default('public__message'),
});

export const updateProfileSchema = z.object({
  mood: z.string().max(40).optional(),
  about: z.string().max(900).optional(),
  age: z.coerce.number().min(0).max(99).optional(),
  gender: z.coerce.number().min(0).max(2).optional(),
  country: z.string().length(2).optional(),
  timezone: z.string().optional(),
  privateMode: z.coerce.number().min(0).max(3).optional(),
  status: z.coerce.number().min(1).max(4).optional(),
  theme: z.string().optional(),
});

export const paginationSchema = z.object({
  limit: z.coerce.number().min(1).max(100).default(30),
  before: z.string().optional(), // cursor: ISO date or ObjectId
  after: z.string().optional(),
});
