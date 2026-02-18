import fs from 'fs/promises';

interface SubtitleSegment {
  start: number;
  end: number;
  text: string;
}

function secondsToSrtTime(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);
  const ms = Math.round((seconds % 1) * 1000);
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')},${String(ms).padStart(3, '0')}`;
}

export async function generateSubtitleFile(
  segments: object[],
  outputPath: string,
  startOffset: number,
  _subtitleConfig: object
): Promise<void> {
  const typedSegments = segments as SubtitleSegment[];

  // startOffset 内に収まるセグメントのみ対象にし、時刻を相対化
  const filtered = typedSegments
    .filter((seg) => seg.end > startOffset)
    .map((seg) => ({
      start: Math.max(0, seg.start - startOffset),
      end: seg.end - startOffset,
      text: seg.text.trim(),
    }));

  const lines: string[] = [];
  filtered.forEach((seg, idx) => {
    lines.push(String(idx + 1));
    lines.push(`${secondsToSrtTime(seg.start)} --> ${secondsToSrtTime(seg.end)}`);
    lines.push(seg.text);
    lines.push('');
  });

  await fs.writeFile(outputPath, lines.join('\n'), 'utf-8');
}
