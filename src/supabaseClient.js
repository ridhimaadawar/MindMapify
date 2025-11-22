// src/supabaseClient.js
import { createClient } from "@supabase/supabase-js";

// ⚠️ Replace these with YOUR actual values
const SUPABASE_URL = "https://vvthtnhlukhnbqvvafde.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZ2dGh0bmhsdWtobmJxdnZhZmRlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjI4ODcxODMsImV4cCI6MjA3ODQ2MzE4M30.uTDA9jAR7Eqim2YzeLnXvuMDu4N_m3UmVNuE7SWzQD4";
export const supabase = createClient("https://vvthtnhlukhnbqvvafde.supabase.co", "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZ2dGh0bmhsdWtobmJxdnZhZmRlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjI4ODcxODMsImV4cCI6MjA3ODQ2MzE4M30.uTDA9jAR7Eqim2YzeLnXvuMDu4N_m3UmVNuE7SWzQD4", {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
});
