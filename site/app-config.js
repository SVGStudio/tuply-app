/*
  Tuply : configuration des comptes (Supabase)

  Colle ici les deux valeurs de ton projet Supabase :
  Project Settings > API > Project URL, et la clé publique « anon » (ou « publishable »).
  Cette clé est faite pour être dans l'application : la sécurité vient des règles
  de la base (fichier supabase/schema.sql). Ne mets JAMAIS ici la clé « service_role » ou « secret ».

  Tant que ces deux valeurs sont vides, l'application fonctionne sans compte (mode invité).
*/
window.TUPLY_CONFIG = {
  supabaseUrl: "https://izoaljhzknwzzogvuuml.supabase.co",
  siteWeb: "https://svgstudio.github.io/tuply-app/app/",
  supabaseAnonKey: "sb_publishable_b3xpOKAIxZforfunn0FBog_LYnAWsID",
};
