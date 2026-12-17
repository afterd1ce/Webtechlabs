import { z } from 'zod';

export const ideaSchema = z.object({
  title: z.string().trim().min(1, 'Укажите название').max(100, 'Не длиннее 100 символов'),
  status: z.enum(['new', 'approved', 'rejected']),
  tags: z.string().trim(),
});