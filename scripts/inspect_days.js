const { createClient } = require('@supabase/supabase-js');

const fs = require('fs');
const path = require('path');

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

const supabase = createClient(url, key);

async function inspectSchema() {
  console.log('Fetching one day...');
  const { data, error } = await supabase
    .from('days')
    .select('*')
    .limit(1);

  if (error) {
    console.error('Error:', error);
  } else {
    console.log('Success! Keys found in "days" table:');
    if (data && data.length > 0) {
       console.log(Object.keys(data[0]));
    } else {
       console.log('Table is empty, cannot infer keys.');
    }
  }
}

inspectSchema();
