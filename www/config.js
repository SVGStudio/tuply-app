/*
  Tuply : configuration des comptes (Supabase)

  Colle ici les deux valeurs de ton projet Supabase :
  l'URL du projet (https://xxxx.supabase.co) et la clé publique :
  la nouvelle clé « publishable » (sb_publishable_...) ou l'ancienne clé « anon » marchent toutes les deux.
  Cette clé est faite pour être dans l'application : la sécurité vient des règles
  de la base (fichier supabase/schema.sql). Ne mets JAMAIS ici la clé « service_role » ou « secret ».

  Tant que ces deux valeurs sont vides, l'application fonctionne sans compte (mode invité).
*/
window.TUPLY_CONFIG = {
  supabaseUrl: "https://izoaljhzknwzzogvuuml.supabase.co",
  supabaseAnonKey: "sb_publishable_b3xpOKAIxZforfunn0FBog_LYnAWsID", // clé sb_publishable_... (ou anon)
};
