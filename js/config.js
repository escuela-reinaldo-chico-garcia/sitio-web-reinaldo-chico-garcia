const SUPABASE_URL = "https://swrwfdxjtjofewrrwqqu.supabase.co";
const SUPABASE_KEY = "sb_publishable_NtjjPp_osNAyLfl6RpHADA_XExal-ma";
const db = supabase.createClient(SUPABASE_URL, SUPABASE_KEY, {
    auth: { storage: window.sessionStorage }
});