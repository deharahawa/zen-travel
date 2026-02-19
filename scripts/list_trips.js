const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');

// Load env vars
const envPath = path.resolve(__dirname, '../.env');
const envConfig = fs.readFileSync(envPath, 'utf8');
const env = {};
envConfig.split('\n').forEach(line => {
  const [key, value] = line.split('=');
  if (key && value) {
    env[key.trim()] = value.trim().replace(/^["']|["']$/g, '');
  }
});

const url = env.NEXT_PUBLIC_SUPABASE_URL;
const key = env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

if (!url || !key) {
  console.error('❌ Missing Supabase env vars in .env');
  process.exit(1);
}

const supabase = createClient(url, key);

async function listTrips() {
  console.log('🔍 Connecting to Supabase...');
  console.log(`   URL: ${url}`);
  
  const { data: trips, error } = await supabase
    .from('trips')
    .select('id, title, created_at');

  if (error) {
    console.error('❌ Error fetching trips:', error.message);
    return;
  }

  if (!trips || trips.length === 0) {
    console.log('⚠️ No trips found in the database.');
    console.log('   Did you run the INSERT script?');
  } else {
    console.log(`✅ Found ${trips.length} trip(s):`);
    trips.forEach(trip => {
      console.log(`   -----------------------------------------`);
      console.log(`   Title: ${trip.title}`);
      console.log(`   ID:    ${trip.id}`); // This is what we need
      console.log(`   Date:  ${trip.created_at}`);
    });
    console.log(`   -----------------------------------------`);
  }
}

listTrips();
