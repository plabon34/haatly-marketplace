(() => {
  if (!window.supabase?.createClient) {
    console.error('Supabase client library did not load.');
    return;
  }

  window.haatlySupabase = window.supabase.createClient(
    'https://wzplulymhvoeqjhmsboe.supabase.co',
    'sb_publishable_xZS00PBnRyOv1ThwojcN0w_ilEh7C_e'
  );
})();
