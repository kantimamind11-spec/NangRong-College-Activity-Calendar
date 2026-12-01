import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://bbjoexnityeiassadskc.supabase.co';
const supabaseKey = 'sb_publishable_K4mQW3BgHvSVAduSGBGYnw_FWSwL1kZ';

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseKey);

export const supabase = createClient(supabaseUrl, supabaseKey);