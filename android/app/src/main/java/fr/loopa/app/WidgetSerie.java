package fr.loopa.app;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.widget.RemoteViews;
import java.text.ParseException;
import java.text.SimpleDateFormat;
import java.util.Arrays;
import java.util.Calendar;
import java.util.Date;
import java.util.HashSet;
import java.util.Locale;
import java.util.Set;

/**
 * Petit widget de série (2 × 2) : flamme et nombre de jours.
 * WidgetSerieGrand (4 × 2) ajoute Tupi, la semaine et l'objectif du jour.
 */
public class WidgetSerie extends AppWidgetProvider {

    public static final String PREFS = "tuply_widget";
    private static final int[] JOURS_IDS = {
        R.id.w_j0, R.id.w_j1, R.id.w_j2, R.id.w_j3, R.id.w_j4, R.id.w_j5, R.id.w_j6
    };
    private static final String LETTRES = "LMMJVSD";

    protected boolean grand() {
        return false;
    }

    @Override
    public void onUpdate(Context c, AppWidgetManager m, int[] ids) {
        for (int id : ids) m.updateAppWidget(id, vue(c, grand()));
    }

    /** Appelé par l'application après chaque sauvegarde. */
    public static void toutMettreAJour(Context c) {
        AppWidgetManager m = AppWidgetManager.getInstance(c);
        for (int id : m.getAppWidgetIds(new ComponentName(c, WidgetSerie.class))) m.updateAppWidget(id, vue(c, false));
        for (int id : m.getAppWidgetIds(new ComponentName(c, WidgetSerieGrand.class))) m.updateAppWidget(id, vue(c, true));
    }

    private static SimpleDateFormat format() {
        return new SimpleDateFormat("yyyy-MM-dd", Locale.US);
    }

    private static String jour(Calendar cal) {
        return format().format(cal.getTime());
    }

    private static Set<String> ensemble(String csv) {
        Set<String> s = new HashSet<>();
        if (csv != null && !csv.isEmpty()) s.addAll(Arrays.asList(csv.split(",")));
        return s;
    }

    /** Nombre de jours entre deux dates AAAA-MM-JJ (b − a). */
    private static int joursEntre(String a, String b) {
        try {
            Date da = format().parse(a), db = format().parse(b);
            return (int) Math.round((db.getTime() - da.getTime()) / 86400000.0);
        } catch (ParseException e) {
            return 9999;
        }
    }

    static RemoteViews vue(Context c, boolean grand) {
        SharedPreferences p = c.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        int serieEnregistree = p.getInt("serie", 0), gels = p.getInt("gels", 0);
        String dernier = p.getString("dernier", "");
        Set<String> jours = ensemble(p.getString("jours", "")), geles = ensemble(p.getString("geles", ""));
        Calendar maintenant = Calendar.getInstance();
        String auj = jour(maintenant);

        // Série affichée : on tient compte des jours passés depuis la dernière ouverture de l'appli
        int serie = 0;
        boolean faitAuj = jours.contains(auj), enJeu = false;
        if (!dernier.isEmpty()) {
            int d = joursEntre(dernier, auj);
            if (d <= 0) {
                serie = serieEnregistree;
            } else if (d == 1) {
                serie = serieEnregistree;
                enJeu = serie > 0;
            } else if (d - 1 <= gels) {
                // des gels vont sauver la série : on les montre déjà (un jour gelé n'allonge pas la série)
                serie = serieEnregistree;
                enJeu = true;
                Calendar g = Calendar.getInstance();
                for (int i = 1; i < d; i++) {
                    g.setTime(maintenant.getTime());
                    g.add(Calendar.DAY_OF_YEAR, -i);
                    geles.add(jour(g));
                }
            }
        }

        RemoteViews v = new RemoteViews(c.getPackageName(), grand ? R.layout.widget_serie_grand : R.layout.widget_serie);
        v.setTextViewText(R.id.w_nombre, String.valueOf(serie));
        v.setTextViewText(R.id.w_libelle, serie > 1 ? "jours de série" : "jour de série");
        v.setImageViewResource(R.id.w_flamme, faitAuj ? R.drawable.ic_flamme : R.drawable.ic_flamme_gris);

        if (grand) {
            String message;
            if (faitAuj) message = "Bravo, c'est fait pour aujourd'hui !";
            else if (enJeu) message = "Ta série t'attend : une petite leçon ?";
            else if (serie == 0) message = "Lance ta série avec une leçon !";
            else message = "On continue aujourd'hui ?";
            v.setTextViewText(R.id.w_message, message);
            v.setImageViewResource(R.id.w_tupi, faitAuj ? R.drawable.ic_tupi_joie : R.drawable.ic_tupi);

            // Semaine en cours, du lundi au dimanche
            Calendar lundi = Calendar.getInstance();
            int decalage = (lundi.get(Calendar.DAY_OF_WEEK) + 5) % 7; // lundi = 0
            lundi.add(Calendar.DAY_OF_YEAR, -decalage);
            for (int i = 0; i < 7; i++) {
                Calendar d = (Calendar) lundi.clone();
                d.add(Calendar.DAY_OF_YEAR, i);
                String j = jour(d);
                int fond, couleur = 0xFFFFFFFF;
                if (jours.contains(j)) fond = R.drawable.jour_fait;
                else if (geles.contains(j)) fond = R.drawable.jour_gele;
                else if (j.equals(auj)) fond = R.drawable.jour_auj;
                else { fond = R.drawable.jour_vide; couleur = 0xFF8D90A8; }
                v.setTextViewText(JOURS_IDS[i], String.valueOf(LETTRES.charAt(i)));
                v.setInt(JOURS_IDS[i], "setBackgroundResource", fond);
                v.setTextColor(JOURS_IDS[i], couleur);
            }

            int objectif = Math.max(1, p.getInt("objectif", 20));
            int xp = auj.equals(p.getString("xpDate", "")) ? p.getInt("xp", 0) : 0;
            v.setProgressBar(R.id.w_barre, objectif, Math.min(xp, objectif), false);
            v.setTextViewText(R.id.w_objectif, "Objectif : " + Math.min(xp, objectif) + " / " + objectif + " XP");
        }

        // Un appui ouvre l'application
        Intent ouvrir = new Intent(c, MainActivity.class);
        ouvrir.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        PendingIntent pi = PendingIntent.getActivity(c, grand ? 2 : 1, ouvrir,
            PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        v.setOnClickPendingIntent(R.id.w_racine, pi);
        return v;
    }
}
