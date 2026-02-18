import { z } from 'zod';

export const projectCreateSchema = z.object({
  title: z.string().min(1, 'Title is required').max(200, 'Title too long'),
  source_type: z.enum(['upload', 'youtube', 'url']),
  target_duration: z
    .number()
    .int()
    .min(15, 'Minimum 15 seconds')
    .max(300, 'Maximum 300 seconds')
    .default(60),
  target_count: z
    .number()
    .int()
    .min(1, 'Minimum 1 clip')
    .max(10, 'Maximum 10 clips')
    .default(5),
  target_ratio: z.enum(['16:9', '9:16', '1:1', '4:5']).default('9:16'),
  add_subtitles: z.boolean().default(true),
  subtitle_style: z.string().default('default'),
  style_preset_id: z.string().uuid().optional().nullable(),
});

export const projectYoutubeSchema = z.object({
  youtube_url: z
    .string()
    .url('Invalid URL')
    .regex(
      /^https?:\/\/(www\.)?(youtube\.com\/watch\?v=|youtu\.be\/)[\w-]+/,
      'Must be a valid YouTube URL'
    ),
  title: z.string().min(1, 'Title is required').max(200, 'Title too long'),
  target_duration: z.number().int().min(15).max(300).default(60),
  target_count: z.number().int().min(1).max(10).default(5),
  target_ratio: z.enum(['16:9', '9:16', '1:1', '4:5']).default('9:16'),
  add_subtitles: z.boolean().default(true),
  subtitle_style: z.string().default('default'),
  style_preset_id: z.string().uuid().optional().nullable(),
});

export const projectUpdateSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  add_subtitles: z.boolean().optional(),
  subtitle_style: z.string().optional(),
  style_preset_id: z.string().uuid().nullable().optional(),
});

export const uploadCompleteSchema = z.object({
  filename: z.string().min(1),
  size: z
    .number()
    .int()
    .positive()
    .max(2 * 1024 * 1024 * 1024, 'File too large (max 2GB)'),
  duration: z.number().positive().optional(),
  resolution: z
    .string()
    .regex(/^\d+x\d+$/, 'Invalid resolution format')
    .optional(),
});

export const projectListQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  per_page: z.coerce.number().int().min(1).max(100).default(20),
  status: z
    .enum([
      'pending',
      'uploading',
      'processing',
      'completed',
      'failed',
    ])
    .optional(),
});

export type ProjectCreateInput = z.infer<typeof projectCreateSchema>;
export type ProjectYoutubeInput = z.infer<typeof projectYoutubeSchema>;
export type ProjectUpdateInput = z.infer<typeof projectUpdateSchema>;
export type UploadCompleteInput = z.infer<typeof uploadCompleteSchema>;
export type ProjectListQuery = z.infer<typeof projectListQuerySchema>;
