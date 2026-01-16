
import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

dotenv.config();

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('Error: SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are required.');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

const BUCKETS = [
  'products',
  'sourcing',
  'categories',
  'banners',
  'shopee_drafts'
];

async function setupStorage() {
  console.log('🚀 Starting Supabase Storage Setup...');

  for (const bucket of BUCKETS) {
    console.log(`\nChecking bucket: ${bucket}...`);
    
    const { data, error } = await supabase.storage.getBucket(bucket);

    if (error && error.message.includes('not found')) {
      console.log(`Bucket '${bucket}' does not exist. Creating...`);
      
      const { error: createError } = await supabase.storage.createBucket(bucket, {
        public: true,
        fileSizeLimit: 5242880, // 5MB
        allowedMimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/gif']
      });

      if (createError) {
        console.error(`Failed to create bucket '${bucket}':`, createError.message);
      } else {
        console.log(`✅ Bucket '${bucket}' created successfully.`);
      }
    } else if (error) {
      console.error(`Error checking bucket '${bucket}':`, error.message);
    } else {
      console.log(`✅ Bucket '${bucket}' already exists.`);
      
      // Update public access if needed
      if (!data.public) {
          console.log(`Updating bucket '${bucket}' to be public...`);
          await supabase.storage.updateBucket(bucket, { public: true });
      }
    }
  }

  console.log('\n🎉 Storage Setup Completed!');
}

setupStorage().catch(console.error);
