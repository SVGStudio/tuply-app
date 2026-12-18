package fr.loopa.app;

import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.net.Uri;
import android.util.Base64;
import androidx.core.content.FileProvider;
import java.io.File;
import java.io.FileOutputStream;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/**
 * Reçoit la série depuis l'application (app.js, fonction majWidget),
 * la garde dans les préférences du téléphone et redessine les widgets.
 * Reçoit aussi les réglages des annonces (annonces.js) pour la vérification en arrière-plan.
 */
@CapacitorPlugin(name = "TuplyWidget")
public class TuplyWidgetPlugin extends Plugin {

    @PluginMethod
    public void maj(PluginCall call) {
        Context c = getContext();
        SharedPreferences.Editor e = c.getSharedPreferences(WidgetSerie.PREFS, Context.MODE_PRIVATE).edit();
        e.putInt("serie", call.getInt("serie", 0));
        e.putString("dernier", call.getString("dernier", ""));
        e.putInt("gels", call.getInt("gels", 0));
        e.putString("jours", call.getString("jours", ""));
        e.putString("geles", call.getString("geles", ""));
        e.putInt("xp", call.getInt("xp", 0));
        e.putString("xpDate", call.getString("xpDate", ""));
        e.putInt("objectif", call.getInt("objectif", 20));
        e.apply();
        WidgetSerie.toutMettreAJour(c);
        call.resolve();
    }

    /** Réglages des annonces : serveur, clé publique, jeton de l'appareil, langue, dernière annonce vue. */
    @PluginMethod
    public void annonces(PluginCall call) {
        Context c = getContext();
        SharedPreferences p = c.getSharedPreferences(AnnoncesWorker.PREFS, Context.MODE_PRIVATE);
        boolean actif = Boolean.TRUE.equals(call.getBoolean("actif", true));
        long vu = 0;
        try { vu = Long.parseLong(call.getString("dernier", "0")); } catch (NumberFormatException e) { }
        long dernier = Math.max(p.getLong("dernier", 0), vu);
        p.edit()
            .putString("url", call.getString("url", ""))
            .putString("cle", call.getString("cle", ""))
            .putString("jeton", call.getString("jeton", ""))
            .putString("langue", call.getString("langue", "fr"))
            .putLong("dernier", dernier)
            .putBoolean("actif", actif)
            .putBoolean("instant", Boolean.TRUE.equals(call.getBoolean("instant", true)))
            .commit();
        AnnoncesWorker.planifier(c, actif);
        AnnoncesService.demarrerSiActif(c);
        call.resolve();
    }

    /** La dernière annonce déjà vue (peut-être affichée en arrière-plan pendant que l'appli était fermée). */
    @PluginMethod
    public void annoncesDernier(PluginCall call) {
        SharedPreferences p = getContext().getSharedPreferences(AnnoncesWorker.PREFS, Context.MODE_PRIVATE);
        JSObject r = new JSObject();
        r.put("dernier", String.valueOf(p.getLong("dernier", 0)));
        call.resolve(r);
    }

    /** Carte de profil (carte.js) : enregistre l'image PNG et ouvre le menu de partage du téléphone. */
    @PluginMethod
    public void partagerImage(PluginCall call) {
        try {
            byte[] png = Base64.decode(call.getString("base64", ""), Base64.DEFAULT);
            File f = new File(getContext().getCacheDir(), "tuply-profil.png");
            try (FileOutputStream o = new FileOutputStream(f)) { o.write(png); }
            Uri uri = FileProvider.getUriForFile(getContext(), getContext().getPackageName() + ".fileprovider", f);
            Intent i = new Intent(Intent.ACTION_SEND);
            i.setType("image/png");
            i.putExtra(Intent.EXTRA_STREAM, uri);
            i.putExtra(Intent.EXTRA_TEXT, call.getString("texte", ""));
            i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
            Intent choix = Intent.createChooser(i, "Partager ma carte Tuply");
            choix.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
            getActivity().startActivity(choix);
            call.resolve();
        } catch (Exception e) {
            call.reject("Partage impossible : " + e.getMessage());
        }
    }
}
