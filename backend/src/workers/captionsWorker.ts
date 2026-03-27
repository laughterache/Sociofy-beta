// ═══════════════════════════════════════════════════════════
// AI Captions Worker
// Processes BullMQ "captions" queue jobs — calls OpenAI API
// ═══════════════════════════════════════════════════════════

import { Worker, Job } from 'bullmq';
import { redis } from '../lib/redis';
import { openai } from '../routes/captions';

const PLATFORM_PROMPTS: Record<string, string> = {
  instagram: 'Write an engaging Instagram caption with 3-5 relevant hashtags. Be conversational and inspiring.',
  tiktok: 'Write a short, punchy TikTok caption under 150 characters. Make it trend-aware and energetic.',
  youtube: 'Write a YouTube video description with title suggestion, timestamps placeholder, and call to action.',
  pinterest: 'Write a Pinterest description that is searchable, descriptive, and ends with a call to save.',
  facebook: 'Write a Facebook post that encourages engagement through a question or relatable story.',
  linkedin: 'Write a professional LinkedIn post that shares a business insight and ends with a thoughtful question.',
};

type CaptionJob = {
  content_description: string;
  tone: string;
  platforms: string[];
  userId: string;
};

export const captionsWorker = new Worker<CaptionJob>(
  'captions',
  async (job: Job<CaptionJob>) => {
    const { content_description, tone, platforms } = job.data;
    console.log(`[captions-worker] Processing job ${job.id} for platforms: ${platforms.join(', ')}`);

    const captions: Record<string, string> = {};

    // Generate captions in parallel for all platforms
    await Promise.all(
      platforms.map(async (platform) => {
        const systemPrompt = PLATFORM_PROMPTS[platform] || `Write a social media caption for ${platform}.`;
        const userPrompt = `Content: ${content_description}\nTone: ${tone || 'balanced'}`;

        try {
          const completion = await openai.chat.completions.create({
            model: 'gpt-4o-mini',  // cheapest capable model (~$0.15/1M tokens)
            messages: [
              { role: 'system', content: systemPrompt },
              { role: 'user', content: userPrompt },
            ],
            max_tokens: 400,
            temperature: 0.75,
          });

          captions[platform] = completion.choices[0]?.message?.content?.trim() || '';
        } catch (err) {
          console.error(`[captions-worker] OpenAI failed for ${platform}:`, err);
          captions[platform] = `Failed to generate caption for ${platform}.`;
        }
      })
    );

    console.log(`[captions-worker] Completed job ${job.id}`);
    
    // Return the captions so BullMQ stores it in job.returnvalue
    return captions;
  },
  {
    connection: redis,
    concurrency: 5,
  }
);

captionsWorker.on('failed', (job, err) => {
  console.error(`[captions-worker] Job ${job?.id} failed:`, err);
});

console.log('✅  Captions worker started');
