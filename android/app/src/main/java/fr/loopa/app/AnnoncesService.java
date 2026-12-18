package fr.loopa.app;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.ServiceInfo;
import android.os.Build;
import android.os.Handler;
import android.os.HandlerThread;
import android.os.IBinder;
import androidx.core.app.NotificationCompat;
import androidx.core.content.ContextCompat;
import java.util.concurrent.TimeUnit;
import okhttp3.OkHttpClient;
import okhttp3.Request;
import okhttp3.Response;
import okhttp3.WebSocket;
import okhttp3.WebSocketListener;
import org.json.JSONObject;

/**
 * Annonces instantanées sans Firebase : un service au premier plan reste connecté à
 * Supabase Realtime (canal public « annonces »). Quand l'admin envoie une annonce, la base
 * prévient ce canal (trigger notifs_signal) et le service va chercher l'annonce tout de suite.
 * Android oblige à montrer une petite notification permanente tant que le service tourne.
 * Désactivable dans Paramètres › Annonces ; la vérification toutes les 15 min reste en secours.
 */
public class AnnoncesService extends Service {

    static final String CANAL_SERVICE = "annonces_service";
    static final int ID_NOTIF = 4242;

    private OkHttpClient client;
    private WebSocket ws;
    private HandlerThread fil;
    private Handler h;
    private int ref = 1;
    private long attente = 2000;
    private boolean arret = false;

    static boolean actif(Context c) {
        SharedPreferences p = c.getSharedPreferences(AnnoncesWorker.PREFS, Context.MODE_PRIVATE);
        return p.getBoolean("actif", true) && p.getBoolean("instant", true) && !p.getString("url", "").isEmpty();
    }

    static void demarrerSiActif(Context c) {
        try {
            if (actif(c)) ContextCompat.startForegroundService(c, new Intent(c, AnnoncesService.class));
            else c.stopService(new Intent(c, AnnoncesService.class));
        } catch (Exception e) {
            // démarrage refusé en arrière-plan : la tâche toutes les 15 min prend le relais
        }
    }

    @Override
    public void onCreate() {
        super.onCreate();
        fil = new HandlerThread("tuply-annonces");
        fil.start();
        h = new Handler(fil.getLooper());
        client = new OkHttpClient.Builder().pingInterval(30, TimeUnit.SECONDS).build();
    }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        premierPlan();
        if (!actif(this)) { stopSelf(); return START_NOT_STICKY; }
        arret = false;
        h.post(this::connecter);
        return START_STICKY;
    }

    private void premierPlan() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            NotificationChannel canal = new NotificationChannel(CANAL_SERVICE, "Connexion aux annonces", NotificationManager.IMPORTANCE_MIN);
            canal.setDescription("Garde Tuply prêt à recevoir les annonces tout de suite");
            canal.setShowBadge(false);
            getSystemService(NotificationManager.class).createNotificationChannel(canal);
        }
        Intent ouvrir = getPackageManager().getLaunchIntentForPackage(getPackageName());
        PendingIntent pi = ouvrir == null ? null : PendingIntent.getActivity(this, 0, ouvrir, PendingIntent.FLAG_IMMUTABLE);
        NotificationCompat.Builder b = new NotificationCompat.Builder(this, CANAL_SERVICE)
            .setSmallIcon(R.drawable.ic_launcher_tupi_mono)
            .setContentTitle("Tuply")
            .setContentText("Prêt à recevoir les annonces")
            .setPriority(NotificationCompat.PRIORITY_MIN)
            .setOngoing(true);
        if (pi != null) b.setContentIntent(pi);
        Notification n = b.build();
        if (Build.VERSION.SDK_INT >= 34) {
            startForeground(ID_NOTIF, n, ServiceInfo.FOREGROUND_SERVICE_TYPE_REMOTE_MESSAGING);
        } else {
            startForeground(ID_NOTIF, n);
        }
    }

    private void connecter() {
        if (arret || ws != null) return;
        SharedPreferences p = getSharedPreferences(AnnoncesWorker.PREFS, Context.MODE_PRIVATE);
        String url = p.getString("url", ""), cle = p.getString("cle", "");
        if (url.isEmpty() || cle.isEmpty()) return;
        String wss = url.replaceFirst("^http", "ws") + "/realtime/v1/websocket?apikey=" + cle + "&vsn=1.0.0";
        ws = client.newWebSocket(new Request.Builder().url(wss).build(), new WebSocketListener() {
            @Override
            public void onOpen(WebSocket s, Response r) {
                attente = 2000;
                envoyer(s, "realtime:annonces", "phx_join",
                    "{\"config\":{\"broadcast\":{\"self\":false},\"presence\":{\"key\":\"\"},\"private\":false}}");
                h.post(() -> AnnoncesWorker.verifier(AnnoncesService.this)); // rattrape ce qui a pu être manqué
                battement(s);
            }

            @Override
            public void onMessage(WebSocket s, String texte) {
                try {
                    JSONObject m = new JSONObject(texte);
                    if ("broadcast".equals(m.optString("event"))) {
                        h.post(() -> AnnoncesWorker.verifier(AnnoncesService.this));
                    }
                } catch (Exception e) { }
            }

            @Override
            public void onClosed(WebSocket s, int code, String raison) { perdu(s); }

            @Override
            public void onFailure(WebSocket s, Throwable t, Response r) { perdu(s); }
        });
    }

    private void envoyer(WebSocket s, String topic, String event, String payload) {
        s.send("{\"topic\":\"" + topic + "\",\"event\":\"" + event + "\",\"payload\":" + payload + ",\"ref\":\"" + (ref++) + "\"}");
    }

    // Battement de cœur Phoenix toutes les 25 s, sinon le serveur ferme la connexion
    private void battement(WebSocket s) {
        h.postDelayed(() -> {
            if (s != ws || arret) return;
            envoyer(s, "phoenix", "heartbeat", "{}");
            battement(s);
        }, 25000);
    }

    private void perdu(WebSocket s) {
        h.post(() -> {
            if (s != ws) return;
            ws = null;
            if (arret) return;
            long d = attente;
            attente = Math.min(attente * 2, 120000);
            h.postDelayed(this::connecter, d);
        });
    }

    @Override
    public void onDestroy() {
        arret = true;
        if (ws != null) ws.close(1000, "arrêt");
        ws = null;
        if (fil != null) fil.quitSafely();
        super.onDestroy();
    }

    @Override
    public IBinder onBind(Intent intent) { return null; }
}
