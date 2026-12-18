package fr.loopa.app;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        // Plugin maison : transmet la série aux widgets de l'écran d'accueil
        registerPlugin(TuplyWidgetPlugin.class);
        // Plugin maison : vérifie et installe les mises à jour (Paramètres › Mise à jour)
        registerPlugin(MiseAJourPlugin.class);
        super.onCreate(savedInstanceState);
    }
}
