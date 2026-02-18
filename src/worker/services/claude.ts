import Anthropic from '@anthropic-ai/sdk';

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

export interface ClipSuggestion {
  startTime: number;
  endTime: number;
  title: string;
  hook: string;
  reason: string;
  score: number;
  hashtags: string[];
  keywords: string[];
}

export async function analyzeHighlights(
  transcript: string,
  options: {
    targetCount: number;
    targetDuration: number;
    language?: string;
  }
): Promise<ClipSuggestion[]> {
  const prompt = `あなたは動画コンテンツの専門家です。以下の文字起こしから、ショート動画（${options.targetDuration}秒程度）として最も効果的な${options.targetCount}箇所を特定してください。

## 選定基準
1. フック（冒頭で視聴者を引きつける力）が強い
2. 独立したコンテンツとして成立する
3. 感情的なピーク、驚き、学びがある
4. クリフハンガー（続きが気になる終わり方）になりやすい

## 文字起こし
${transcript}

## 出力形式（JSON配列）
[
  {
    "startTime": 開始秒数,
    "endTime": 終了秒数,
    "title": "SNS向けのキャッチーなタイトル",
    "hook": "動画冒頭に表示するフック文（1文）",
    "reason": "この区間を選んだ理由",
    "score": 1-10のスコア,
    "hashtags": ["推奨ハッシュタグ"],
    "keywords": ["検出されたキーワード"]
  }
]

重要: 各クリップは${options.targetDuration - 10}〜${options.targetDuration + 10}秒の範囲で、文の途中で切れないようにしてください。`;

  const response = await anthropic.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 2048,
    messages: [{ role: 'user', content: prompt }],
  });

  const content = response.content[0];
  if (content.type !== 'text') {
    throw new Error('Unexpected response type');
  }

  // JSON部分を抽出
  const jsonMatch = content.text.match(/\[[\s\S]*\]/);
  if (!jsonMatch) {
    throw new Error('Failed to parse highlights from response');
  }

  return JSON.parse(jsonMatch[0]);
}
