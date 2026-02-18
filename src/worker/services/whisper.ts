import OpenAI from 'openai';
import fs from 'fs';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export interface TranscriptSegment {
  id: number;
  start: number;
  end: number;
  text: string;
  words?: {
    word: string;
    start: number;
    end: number;
  }[];
}

export interface TranscriptResult {
  text: string;
  segments: TranscriptSegment[];
  language: string;
  duration: number;
}

export async function transcribeAudio(
  audioPath: string
): Promise<TranscriptResult> {
  const file = fs.createReadStream(audioPath);

  const response = await openai.audio.transcriptions.create({
    file,
    model: 'whisper-1',
    response_format: 'verbose_json',
    timestamp_granularities: ['word', 'segment'],
    language: 'ja', // または自動検出
  });

  return {
    text: response.text,
    segments: response.segments?.map((seg, idx) => ({
      id: idx,
      start: seg.start,
      end: seg.end,
      text: seg.text,
      words: (response as any).words?.filter(
        (w: any) => w.start >= seg.start && w.end <= seg.end
      ),
    })) || [],
    language: response.language || 'ja',
    duration: response.duration || 0,
  };
}
