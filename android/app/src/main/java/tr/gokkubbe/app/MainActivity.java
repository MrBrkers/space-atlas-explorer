package tr.gokkubbe.app;

import android.app.Activity;
import android.content.pm.ActivityInfo;
import android.os.Bundle;
import android.view.View;
import android.view.ViewGroup;
import android.webkit.WebChromeClient;
import android.webkit.WebSettings;
import android.webkit.WebView;

/** Tek ekran: arayüz assets/web içindedir, ağ istekleri Istemci üzerinden geçer. */
public class MainActivity extends Activity {
    static final String KOK = "https://appassets.androidplatform.net/";
    WebView web;
    View tamEkran;
    WebChromeClient.CustomViewCallback tamEkranBitti;

    @Override
    protected void onCreate(Bundle durum) {
        super.onCreate(durum);
        requestWindowFeature(android.view.Window.FEATURE_NO_TITLE);
        web = new WebView(this);
        web.setBackgroundColor(0xFF09090B);
        WebSettings a = web.getSettings();
        a.setJavaScriptEnabled(true);
        a.setDomStorageEnabled(true);
        a.setMediaPlaybackRequiresUserGesture(false);
        a.setAllowFileAccess(false);
        a.setAllowContentAccess(false);
        a.setTextZoom(100);
        web.setWebViewClient(new Istemci(this));
        web.setWebChromeClient(new Ekran(this));
        setContentView(web);
        web.loadUrl(KOK + "index.html");
    }

    @Override
    protected void onPause() {
        super.onPause();
        web.onPause();
    }

    @Override
    protected void onResume() {
        super.onResume();
        web.onResume();
    }

    @Override
    public void onBackPressed() {
        if (tamEkran != null) {
            tamEkranKapat();
            return;
        }
        web.evaluateJavascript("window.geri ? geri() : false", new Geri(this));
    }

    void tamEkranAc(View v, WebChromeClient.CustomViewCallback c) {
        if (tamEkran != null) {
            c.onCustomViewHidden();
            return;
        }
        tamEkran = v;
        tamEkranBitti = c;
        addContentView(v, new ViewGroup.LayoutParams(-1, -1));
        web.setVisibility(View.INVISIBLE);
        setRequestedOrientation(ActivityInfo.SCREEN_ORIENTATION_SENSOR_LANDSCAPE);
        getWindow().getDecorView().setSystemUiVisibility(0x1006);
    }

    void tamEkranKapat() {
        if (tamEkran == null) {
            return;
        }
        ((ViewGroup) tamEkran.getParent()).removeView(tamEkran);
        tamEkran = null;
        web.setVisibility(View.VISIBLE);
        setRequestedOrientation(ActivityInfo.SCREEN_ORIENTATION_PORTRAIT);
        getWindow().getDecorView().setSystemUiVisibility(0);
        tamEkranBitti.onCustomViewHidden();
        tamEkranBitti = null;
    }
}
