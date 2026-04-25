// ============================================
// Supabase Client Configuration
// ============================================

// NOTE: Replace with your actual Supabase project URL and anon key
// Get these from: https://supabase.com/dashboard/project/YOUR_PROJECT/settings/api
const SUPABASE_URL = 'https://YOUR_PROJECT_ID.supabase.co';
const SUPABASE_ANON_KEY = 'your-anon-key-here';

let supabase = null;

// Initialize Supabase client
export async function initSupabase() {
  if (supabase) return supabase;

  try {
    const { createClient } = await import(
      'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm'
    );
    supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
    console.log('✅ Supabase connected');
    return supabase;
  } catch (error) {
    console.error('❌ Supabase init failed:', error);
    return null;
  }
}

// Fetch all venues
export async function fetchVenues() {
  if (!supabase) await initSupabase();
  if (!supabase) return { data: [], error: 'Supabase not initialized' };

  const { data, error } = await supabase
    .from('venues')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching venues:', error);
    return { data: [], error };
  }

  return { data: data || [], error: null };
}

// Fetch venues by category
export async function fetchVenuesByCategory(category) {
  if (!supabase) await initSupabase();
  if (!supabase) return { data: [], error: 'Supabase not initialized' };

  const { data, error } = await supabase
    .from('venues')
    .select('*')
    .eq('category', category)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching venues by category:', error);
    return { data: [], error };
  }

  return { data: data || [], error: null };
}

// Fetch single venue by ID
export async function fetchVenueById(id) {
  if (!supabase) await initSupabase();
  if (!supabase) return { data: null, error: 'Supabase not initialized' };

  const { data, error } = await supabase
    .from('venues')
    .select('*')
    .eq('id', id)
    .single();

  if (error) {
    console.error('Error fetching venue:', error);
    return { data: null, error };
  }

  return { data, error: null };
}

// Search venues
export async function searchVenues(query) {
  if (!supabase) await initSupabase();
  if (!supabase) return { data: [], error: 'Supabase not initialized' };

  const lang = getCurrentLang();
  const nameField = `name_${lang}`;
  const descField = `description_${lang}`;

  const { data, error } = await supabase
    .from('venues')
    .select('*')
    .or(
      `${nameField}.ilike.%${query}%,${descField}.ilike.%${query}%`
    )
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error searching venues:', error);
    return { data: [], error };
  }

  return { data: data || [], error: null };
}

// Get current language from URL param or localStorage
export function getCurrentLang() {
  const params = new URLSearchParams(window.location.search);
  return params.get('lang') || localStorage.getItem('lang') || 'ko';
}
