// ═══════════════════════════════════════════════════════════
// Publish Worker
// Processes BullMQ "publish" queue jobs — posts media to social platforms
// ═══════════════════════════════════════════════════════════

import { Worker, Job } from 'bullmq';
import { redis } from '../lib/redis';
import { supabase } from '../lib/supabase';

type PublishJob = {
  postId: string;
  platforms: string[];
  userId: string;
};

// ─── Platform Publishers ─────────────────────────────────────
// These are stub functions. You'd integrate the real social SDKs
// (e.g., Instagram Graph API, TikTok API) inside each.

async function publishToInstagram(postId: string, userId: string): Promise<string> {
  // Instagram integration reset — will be re-implemented from scratch
  throw new Error('Instagram publishing not yet integrated.');
}



async function publishToTikTok(postId: string, userId: string): Promise<string> {
  console.log(`[publish] Publishing ${postId} to TikTok for user ${userId}`);
  // TODO: Integrate TikTok Content Posting API here
  throw new Error('TikTok publishing not yet integrated.');
}

import { google } from 'googleapis';
import { decryptToken } from '../lib/encryption';
import axios from 'axios';
import { Readable } from 'stream';

async function publishToYoutube(postId: string, userId: string): Promise<string> {
  console.log(`[publish] Publishing ${postId} to YouTube for user ${userId}`);

  // 1. Fetch connected YouTube account
  const { data: accounts, error: accountError } = await supabase
    .from('social_accounts')
    .select('*')
    .eq('user_id', userId)
    .eq('platform', 'youtube')
    .eq('status', 'connected');

  if (accountError || !accounts || accounts.length === 0) {
    throw new Error('YouTube account is not connected or valid.');
  }

  const account = accounts[0];

  // 2. Decrypt tokens
  const accessToken = decryptToken(account.access_token_enc, account.access_token_iv);
  let refreshToken: string | undefined;
  if (account.refresh_token_enc && account.refresh_token_iv) {
    refreshToken = decryptToken(account.refresh_token_enc, account.refresh_token_iv);
  }

  // 3. Init Google Client
  const oauth2Client = new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET
  );
  
  oauth2Client.setCredentials({
    access_token: accessToken,
    refresh_token: refreshToken,
    // Google client auto-refreshes if we provide refresh_token
  });

  oauth2Client.on('tokens', async (tokens) => {
    // If tokens get refreshed automatically, save the new access token
    if (tokens.access_token) {
      const { encryptToken } = await import('../lib/encryption');
      const newAccess = encryptToken(tokens.access_token);
      let newRefresh = undefined;
      if (tokens.refresh_token) {
         newRefresh = encryptToken(tokens.refresh_token);
      }
      
      const updates: any = {
        access_token_enc: newAccess.encrypted,
        access_token_iv: newAccess.iv,
        token_expires_at: tokens.expiry_date ? new Date(tokens.expiry_date).toISOString() : null,
      };
      if (newRefresh) {
        updates.refresh_token_enc = newRefresh.encrypted;
        updates.refresh_token_iv = newRefresh.iv;
      }
      
      await supabase.from('social_accounts').update(updates).eq('id', account.id);
    }
  });

  // 4. Fetch the post and caption
  const { data: postData } = await supabase.from('posts').select('*').eq('id', postId).single();
  const { data: platformData } = await supabase.from('post_platforms').select('*').eq('post_id', postId).eq('platform', 'youtube').single();

  if (!postData) throw new Error('Post not found');

  const videoUrl = postData.media_url;
  const rawCaption = platformData?.generated_caption || postData.content_text || 'Sociofy Post';
  
  // YouTube requires a title (max 100 chars). Let's extract from caption or use default
  const title = rawCaption.split('\n')[0].substring(0, 95) || 'Sociofy Video';
  const description = rawCaption;

  // 5. Download media stream from R2/S3 public URL
  const response = await axios({
    method: 'get',
    url: videoUrl,
    responseType: 'stream'
  });

  // 6. Upload to YouTube
  const youtube = google.youtube({ version: 'v3', auth: oauth2Client });
  const res = await youtube.videos.insert({
    part: ['snippet', 'status'],
    requestBody: {
      snippet: {
        title,
        description,
        tags: ['sociofy'],
        categoryId: '22', // People & Blogs
      },
      status: {
        privacyStatus: 'public', // change to private/unlisted if you want purely testing
      },
    },
    media: {
      body: response.data as Readable,
    },
  });

  const videoId = res.data.id;
  if (!videoId) throw new Error('YouTube upload returned empty ID');

  return videoId;
}

async function publishToPinterest(postId: string, userId: string): Promise<string> {
  console.log(`[publish] Publishing ${postId} to Pinterest for user ${userId}`);
  // TODO: Integrate Pinterest API v5 here
  throw new Error('Pinterest publishing not yet integrated.');
}

async function publishToFacebook(postId: string, userId: string): Promise<string> {
  console.log(`[publish] Publishing ${postId} to Facebook for user ${userId}`);
  // TODO: Integrate Facebook Graph API here
  throw new Error('Facebook publishing not yet integrated.');
}

async function publishToLinkedIn(postId: string, userId: string): Promise<string> {
  console.log(`[publish] Publishing ${postId} to LinkedIn for user ${userId}`);
  // TODO: Integrate LinkedIn Share API here
  throw new Error('LinkedIn publishing not yet integrated.');
}

const publishers: Record<string, (postId: string, userId: string) => Promise<string>> = {
  instagram: publishToInstagram,
  tiktok: publishToTikTok,
  youtube: publishToYoutube,
  pinterest: publishToPinterest,
  facebook: publishToFacebook,
  linkedin: publishToLinkedIn,
};

// ─── Worker ──────────────────────────────────────────────────

export const publishWorker = new Worker<PublishJob>(
  'publish',
  async (job: Job<PublishJob>) => {
    const { postId, platforms, userId } = job.data;
    console.log(`[publish-worker] Processing job for post ${postId}`);

    // Update post status to posting
    await supabase.from('posts').update({ status: 'scheduled' }).eq('id', postId);

    let allSucceeded = true;
    let anySucceeded = false;

    // Publish to each platform
    for (const platform of platforms) {
      const publisher = publishers[platform];
      if (!publisher) {
        await supabase.from('post_platforms')
          .update({ status: 'error', error_message: `No publisher for platform: ${platform}` })
          .eq('post_id', postId).eq('platform', platform);
        allSucceeded = false;
        continue;
      }

      try {
        await supabase.from('post_platforms')
          .update({ status: 'posting' })
          .eq('post_id', postId).eq('platform', platform);

        const platformPostId = await publisher(postId, userId);

        await supabase.from('post_platforms')
          .update({ status: 'posted', platform_post_id: platformPostId, posted_at: new Date().toISOString() })
          .eq('post_id', postId).eq('platform', platform);

        anySucceeded = true;
      } catch (err: any) {
        console.error(`[publish-worker] Failed ${platform}:`, err.message);
        await supabase.from('post_platforms')
          .update({ status: 'error', error_message: err.message })
          .eq('post_id', postId).eq('platform', platform);
        allSucceeded = false;
      }
    }

    // Final post status
    const finalStatus = allSucceeded ? 'completed' : anySucceeded ? 'partial' : 'failed';
    await supabase.from('posts').update({ status: finalStatus }).eq('id', postId);

    // Notify the user
    await supabase.from('notifications').insert({
      user_id: userId,
      type: finalStatus === 'completed' ? 'post_success' : finalStatus === 'partial' ? 'post_partial' : 'post_failed',
      title: finalStatus === 'completed' ? 'Post Published!' : finalStatus === 'partial' ? 'Post Partially Published' : 'Post Failed',
      body: `Your post to ${platforms.join(', ')} has ${finalStatus === 'completed' ? 'been published successfully.' : finalStatus === 'partial' ? 'published to some platforms. Check your content library.' : 'failed to publish.'}`,
      metadata: { post_id: postId },
    });

    console.log(`[publish-worker] Finished post ${postId} with status: ${finalStatus}`);
  },
  {
    connection: redis,
    concurrency: 3,
  }
);

publishWorker.on('failed', (job, err) => {
  console.error(`[publish-worker] Job ${job?.id} failed:`, err);
});

console.log('✅  Publish worker started');
