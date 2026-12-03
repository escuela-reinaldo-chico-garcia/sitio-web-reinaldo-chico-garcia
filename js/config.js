const SUPABASE_URL = "https://ozhrurtcwngspvlzyqjx.supabase.co";
const SUPABASE_KEY = "sb_publishable_eN7CiPWTBKi_715wBvfK-w_waobzkuo";
const db = supabase.createClient(SUPABASE_URL, SUPABASE_KEY, {
    auth: { storage: window.sessionStorage }
});