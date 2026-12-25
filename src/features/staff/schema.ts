import { z } from 'zod';
import { STAFF_ROLES } from './types';

// The same rules as AddStaffRequest in user-service. The messages are keys of "staffPage" in en.json.
export const StaffSchema = z.object({
  fullName: z.string().trim().max(200, 'tooLong').regex(/^\S{1,100}(\s+\S{1,100})+$/, 'needName'),
  phone: z.string().trim().regex(/^\+?[0-9 ()-]{6,20}$/, 'needPhone'),
  email: z.email('needEmail').max(255, 'tooLong'),
  role: z.enum(STAFF_ROLES),
});
