import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const SUPABASE_URL = 'https://pnigbgfslbqovvwbxpst.supabase.co';
const SUPABASE_KEY = 'sb_publishable_yGC3v1jA6xsr1PAuKygn9g_PeE-l80p';

export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);