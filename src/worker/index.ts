import { Worker } from 'bullmq';
import { connection } from './connection';
import { processExtractAudio } from './processors/extract-audio';
import { processTranscribe } from './processors/transcribe';
import { processAnalyze } from './processors/analyze';
import { processGenerateClip } from './processors/generate-clip';

// Extract Audio Worker
const extractAudioWorker = new Worker(
  'extract-audio',
  processExtractAudio,
  { connection, concurrency: 5 }
);

// Transcribe Worker
const transcribeWorker = new Worker(
  'transcribe',
  processTranscribe,
  { connection, concurrency: 3 }
);

// Analyze Worker
const analyzeWorker = new Worker(
  'analyze',
  processAnalyze,
  { connection, concurrency: 5 }
);

// Generate Clip Worker
const generateClipWorker = new Worker(
  'generate-clip',
  processGenerateClip,
  { connection, concurrency: 2 }
);

// エラーハンドリング
const workers = [
  extractAudioWorker,
  transcribeWorker,
  analyzeWorker,
  generateClipWorker,
];

workers.forEach((worker) => {
  worker.on('completed', (job) => {
    console.log(`Job ${job.id} (${worker.name}) completed`);
  });

  worker.on('failed', (job, err) => {
    console.error(`Job ${job?.id} (${worker.name}) failed:`, err.message);
  });
});

// Graceful shutdown
process.on('SIGTERM', async () => {
  console.log('Shutting down workers...');
  await Promise.all([
    extractAudioWorker.close(),
    transcribeWorker.close(),
    analyzeWorker.close(),
    generateClipWorker.close(),
  ]);
  process.exit(0);
});

console.log('Workers started');
