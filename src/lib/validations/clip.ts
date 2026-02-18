import { z } from 'zod';

export const clipUpdateSchema = z.object({
  is_selected: z.boolean().optional(),
  user_title: z.string().max(200).nullable().optional(),
  sort_order: z.number().int().min(0).optional(),
});

export const clipAdjustSchema = z
  .object({
    start_time: z.number().min(0, 'Start time must be non-negative'),
    end_time: z.number().positive('End time must be positive'),
  })
  .refine((data) => data.end_time > data.start_time, {
    message: 'End time must be greater than start time',
    path: ['end_time'],
  })
  .refine((data) => data.end_time - data.start_time <= 300, {
    message: 'Clip duration cannot exceed 300 seconds',
    path: ['end_time'],
  });

export const clipCreateSchema = z
  .object({
    start_time: z.number().min(0, 'Start time must be non-negative'),
    end_time: z.number().positive('End time must be positive'),
    user_title: z.string().max(200).optional(),
  })
  .refine((data) => data.end_time > data.start_time, {
    message: 'End time must be greater than start time',
    path: ['end_time'],
  })
  .refine((data) => data.end_time - data.start_time <= 300, {
    message: 'Clip duration cannot exceed 300 seconds',
    path: ['end_time'],
  });

export const exportSchema = z.object({
  clip_ids: z
    .array(z.string().uuid())
    .min(1, 'At least one clip required')
    .max(50, 'Maximum 50 clips per export'),
  format: z.enum(['zip', 'individual']).default('zip'),
  include_metadata: z.boolean().default(false),
});

export const uploadRequestSchema = z.object({
  filename: z
    .string()
    .min(1)
    .regex(
      /\.(mp4|mov|avi|mkv|webm|m4v)$/i,
      'Unsupported file type. Allowed: mp4, mov, avi, mkv, webm, m4v'
    ),
  content_type: z
    .string()
    .regex(/^video\//, 'Content type must be a video type'),
  size: z
    .number()
    .int()
    .positive()
    .max(2 * 1024 * 1024 * 1024, 'File too large (max 2GB)'),
  project_id: z.string().uuid('Invalid project ID'),
});

export type ClipUpdateInput = z.infer<typeof clipUpdateSchema>;
export type ClipAdjustInput = z.infer<typeof clipAdjustSchema>;
export type ClipCreateInput = z.infer<typeof clipCreateSchema>;
export type ExportInput = z.infer<typeof exportSchema>;
export type UploadRequestInput = z.infer<typeof uploadRequestSchema>;
