package fr.loopa.app;

import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageInfo;
import android.net.Uri;
import android.os.Build;
import android.provider.Settings;
import androidx.core.content.FileProvider;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import okhttp3.OkHttpClient;
import okhttp3.Request;
import okhttp3.Response;
import okhttp3.ResponseBody;

/**
 * Mises à jour de Tuply (Paramètres › Mise à jour, voir www/maj.js).
 *  - version() : la version de l'APK installé (versionCode et versionName).
 *  - installer({url}) : télécharge le nouvel APK depuis le site de Tuply, puis ouvre l'installation.
 *    Android demande toujours à la personne de confirmer. La première fois, il faut aussi autoriser
 *    Tuply à installer des applications : on ouvre alors le bon écran des réglages.
 */
@CapacitorPlugin(name = "TuplyMaj")
public class MiseAJourPlugin extends Plugin {

    private static final String SITE = "https://svgstudio.github.io/tuply-app/";

    @PluginMethod
    public void version(PluginCall call) {
        try {
            Context c = getContext();
            PackageInfo pi = c.getPackageManager().getPackageInfo(c.getPackageName(), 0);
            long code = Build.VERSION.SDK_INT >= 28 ? pi.getLongVersionCode() : pi.versionCode;
            JSObject r = new JSObject();
            r.put("code", code);
            r.put("nom", pi.versionName);
            call.resolve(r);
        } catch (Exception e) {
            call.reject("Version inconnue");
        }
    }

    @PluginMethod
    public void installer(PluginCall call) {
        final String url = call.getString("url", "");
        // On n'installe que ce qui vient du site de Tuply
        if (!url.startsWith(SITE)) {
            call.reject("Adresse refusée");
            return;
        }
        final Context c = getContext();
        if (Build.VERSION.SDK_INT >= 26 && !c.getPackageManager().canRequestPackageInstalls()) {
            Intent i = new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, Uri.parse("package:" + c.getPackageName()));
            i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            c.startActivity(i);
            JSObject r = new JSObject();
            r.put("etat", "autorisation");
            call.resolve(r);
            return;
        }
        new Thread(() -> {
            try {
                File dossier = new File(c.getCacheDir(), "maj");
                if (!dossier.exists() && !dossier.mkdirs()) throw new IOException("Dossier impossible à créer");
                File apk = new File(dossier, "tuply.apk");
                Request req = new Request.Builder().url(url).build();
                try (Response rep = new OkHttpClient().newCall(req).execute()) {
                    ResponseBody corps = rep.body();
                    if (!rep.isSuccessful() || corps == null) throw new IOException("HTTP " + rep.code());
                    long total = corps.contentLength();
                    try (InputStream in = corps.byteStream(); OutputStream out = new FileOutputStream(apk)) {
                        byte[] tampon = new byte[65536];
                        long lu = 0;
                        int n, dernier = -1;
                        while ((n = in.read(tampon)) != -1) {
                            out.write(tampon, 0, n);
                            lu += n;
                            if (total > 0) {
                                int pct = (int) (lu * 100 / total);
                                if (pct != dernier) {
                                    dernier = pct;
                                    JSObject p = new JSObject();
                                    p.put("pct", pct);
                                    notifyListeners("progression", p);
                                }
                            }
                        }
                    }
                }
                Uri uri = FileProvider.getUriForFile(c, c.getPackageName() + ".fileprovider", apk);
                Intent i = new Intent(Intent.ACTION_VIEW);
                i.setDataAndType(uri, "application/vnd.android.package-archive");
                i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_ACTIVITY_NEW_TASK);
                c.startActivity(i);
                JSObject r = new JSObject();
                r.put("etat", "installation");
                call.resolve(r);
            } catch (Exception e) {
                call.reject("Téléchargement impossible : " + e.getMessage());
            }
        }).start();
    }
}
