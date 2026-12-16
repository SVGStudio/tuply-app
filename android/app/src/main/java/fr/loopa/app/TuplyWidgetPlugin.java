package fr.loopa.app;

import android.content.Context;
import android.content.SharedPreferences;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/**
 * Reçoit la série depuis l'application (app.js, fonction majWidget),
 * la garde dans les préférences du téléphone et redessine les widgets.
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
}
