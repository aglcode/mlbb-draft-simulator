import { createClient as createSupabaseClient } from "@supabase/supabase-js"

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!

// Singleton instance to prevent "lock stealing" errors
export const supabase = createSupabaseClient(supabaseUrl, supabaseKey)

// Export a factory function for backward compatibility
export function createClient() {
    return supabase
}