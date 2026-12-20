package fr.loopa.app;

import android.Manifest;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.os.Build;
import androidx.annotation.NonNull;
import androidx.core.app.NotificationCompat;
import androidx.core.app.NotificationManagerCompat;
import androidx.core.content.ContextCompat;
import androidx.work.Constraints;
import androidx.work.ExistingPeriodicWorkPolicy;
import androidx.work.NetworkType;
import androidx.work.PeriodicWorkRequest;
import androidx.work.WorkManager;
import androidx.work.Worker;
import androidx.work.WorkerParameters;
import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.concurrent.TimeUnit;
import org.json.JSONArray;
import org.json.JSONObject;

/**
 * Annonces de Tuply en arrière-plan : toutes les 15 minutes environ (le minimum d'Android),
 * même quand l'appli est fermée, on demande à Supabase s'il y a de nouvelles notifications
 * envoyées depuis le tableau de bord admin, et on les affiche.
 * L'adresse du serveur, la clé publique et le jeton de l'appareil viennent de l'appli (annonces.js).
 */
public class AnnoncesWorker extends Worker {

    static final String PREFS = "tuply_annonces";
    static final String CANAL = "annonces";
    /** Notifications personnelles (demandes d'ami, ligue, Tuply Plus offert) : canal à part, réglable dans Android. */
    static final String CANAL_AMIS = "amis";
    static final String TRAVAIL = "tuply-annonces";

    public AnnoncesWorker(@NonNull Context c, @NonNull WorkerParameters p) {
        super(c, p);
    }

    /** Lance (ou arrête) la vérification régulière. */
    static void planifier(Context c, boolean actif) {
        WorkManager wm = WorkManager.getInstance(c);
        if (!actif) {
            wm.cancelUniqueWork(TRAVAIL);
            return;
        }
        Constraints contraintes = new Constraints.Builder().setRequiredNetworkType(NetworkType.CONNECTED).build();
        PeriodicWorkRequest req = new PeriodicWorkRequest.Builder(AnnoncesWorker.class, 15, TimeUnit.MINUTES)
            .setConstraints(contraintes)
            .build();
        wm.enqueueUniquePeriodicWork(TRAVAIL, ExistingPeriodicWorkPolicy.KEEP, req);
    }

    @NonNull
    @Override
    public Result doWork() {
        Context c = getApplicationContext();
        // Secours : si le service instantané a été arrêté par le système, on le relance
        AnnoncesService.demarrerSiActif(c);
        return verifier(c) ? Result.success() : Result.retry();
    }

    /** Demande les nouvelles annonces au serveur et les affiche. Faux en cas d'erreur réseau. */
    static synchronized boolean verifier(Context c) {
        SharedPreferences p = c.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        if (!p.getBoolean("actif", true)) return true;
        String url = p.getString("url", ""), cle = p.getString("cle", ""), jeton = p.getString("jeton", "");
        String langue = p.getString("langue", "fr");
        long dernier = p.getLong("dernier", 0);
        if (url.isEmpty() || cle.isEmpty() || jeton.isEmpty()) return true;
        try {
            JSONObject corps = new JSONObject();
            corps.put("p_jeton", jeton);
            corps.put("p_plateforme", "android");
            corps.put("p_langue", langue);
            corps.put("p_depuis", dernier > 0 ? dernier : JSONObject.NULL);
            corps.put("p_compte", JSONObject.NULL); // on garde le compte connu du serveur
            HttpURLConnection h = (HttpURLConnection) new URL(url + "/rest/v1/rpc/notifs_recevoir").openConnection();
            h.setRequestMethod("POST");
            h.setConnectTimeout(15000);
            h.setReadTimeout(15000);
            h.setDoOutput(true);
            h.setRequestProperty("Content-Type", "application/json");
            h.setRequestProperty("apikey", cle);
            // Ancienne clé « anon » (un JWT) : on l'envoie aussi comme autorisation
            if (!cle.startsWith("sb_")) h.setRequestProperty("Authorization", "Bearer " + cle);
            try (OutputStream o = h.getOutputStream()) {
                o.write(corps.toString().getBytes(StandardCharsets.UTF_8));
            }
            if (h.getResponseCode() != 200) return false;
            JSONObject r;
            try (InputStream in = h.getInputStream()) {
                ByteArrayOutputStream b = new ByteArrayOutputStream();
                byte[] buf = new byte[4096];
                int n;
                while ((n = in.read(buf)) > 0) b.write(buf, 0, n);
                r = new JSONObject(b.toString("UTF-8"));
            }
            // L'appli a peut-être avancé entre-temps : on relit la valeur avant d'écrire
            long dejaVu = p.getLong("dernier", 0);
            JSONArray notifs = r.optJSONArray("notifs");
            if (notifs != null) {
                for (int i = 0; i < notifs.length(); i++) {
                    JSONObject n = notifs.getJSONObject(i);
                    if (n.optLong("id") > dejaVu) afficher(c, n, langue);
                }
            }
            p.edit().putLong("dernier", Math.max(dejaVu, r.optLong("dernier", dernier))).commit();
            return true;
        } catch (Exception e) {
            return false;
        }
    }

    static void creerCanal(Context c) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            NotificationChannel canal = new NotificationChannel(CANAL, "Annonces de Tuply", NotificationManager.IMPORTANCE_DEFAULT);
            canal.setDescription("Les nouveautés et les messages de l'équipe Tuply");
            c.getSystemService(NotificationManager.class).createNotificationChannel(canal);
            NotificationChannel amis = new NotificationChannel(CANAL_AMIS, "Amis et ligue", NotificationManager.IMPORTANCE_DEFAULT);
            amis.setDescription("Demandes d'ami, amis qui acceptent, dépassé en ligue, Tuply Plus offert");
            c.getSystemService(NotificationManager.class).createNotificationChannel(amis);
        }
    }

    static void afficher(Context c, JSONObject n, String langue) {
        if (Build.VERSION.SDK_INT >= 33
            && ContextCompat.checkSelfPermission(c, Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) {
            return;
        }
        JSONObject textes = n.optJSONObject("textes");
        if (textes == null) return;
        JSONObject t = textes.optJSONObject(langue);
        if (t == null || t.optString("titre", "").isEmpty()) t = textes.optJSONObject("fr");
        if (t == null) return;
        creerCanal(c);
        Intent ouvrir = c.getPackageManager().getLaunchIntentForPackage(c.getPackageName());
        PendingIntent pi = ouvrir == null ? null
            : PendingIntent.getActivity(c, (int) n.optLong("id"), ouvrir, PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
        String message = t.optString("message", "");
        String genre = n.optString("genre", "annonce");
        NotificationCompat.Builder b = new NotificationCompat.Builder(c, "annonce".equals(genre) ? CANAL : CANAL_AMIS)
            .setSmallIcon(R.drawable.ic_launcher_tupi_mono)
            .setContentTitle(t.optString("titre", "Tuply"))
            .setContentText(message)
            .setStyle(new NotificationCompat.BigTextStyle().bigText(message))
            .setAutoCancel(true);
        if (pi != null) b.setContentIntent(pi);
        try {
            NotificationManagerCompat.from(c).notify(100000 + (int) (n.optLong("id") % 100000), b.build());
        } catch (SecurityException e) {
            // permission retirée entre-temps
        }
    }
}
