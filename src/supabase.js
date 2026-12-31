import { createClient } from '@supabase/supabase-js'

const url = 'https://chlpcrtfozbzswtjgevp.supabase.co'
const anonKey = 'sb_publishable_DGInRCeSaqHTiDKSjUBgYw_3EH2uPda'
export const supabase = createClient(url, anonKey)