import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv'; // Corrigido

dotenv.config();

const supabaseUrl = process.env.SUPABASE_URL!;
const supabaseKey = process.env.SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseKey);