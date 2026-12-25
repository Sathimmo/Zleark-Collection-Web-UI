import { z } from 'zod';

// The same rules as RegisterRequest and UpdateProfileRequest in user-service. The messages are keys of "account" in en.json.
const name = z.string().trim().min(1, 'needThis').max(100, 'tooLong');
const phone = z.string().trim().refine((v) => !v || /^\+?[0-9 ()-]{6,20}$/.test(v), 'badPhone');

export const ProfileSchema = z.object({ firstName: name, lastName: name, phone });
export const SignupSchema = ProfileSchema.extend({
  username: z.string().trim().regex(/^[A-Za-z0-9._@-]{3,64}$/, 'badUsername'),
  email: z.email('badEmail').max(255, 'tooLong'),
  password: z.string().min(8, 'shortPassword').max(128, 'tooLong'),
}).refine((v) => v.password.toLowerCase() !== v.username.toLowerCase(), { path: ['password'], message: 'passwordIsUsername' });
