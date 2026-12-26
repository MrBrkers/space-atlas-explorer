package tr.gokkubbe.app;

import android.view.View;
import android.webkit.WebChromeClient;

/** Videoların tam ekran düğmesi. */
class Ekran extends WebChromeClient {
    final MainActivity ana;

    Ekran(MainActivity a) {
        ana = a;
    }

    @Override
    public void onShowCustomView(View v, WebChromeClient.CustomViewCallback c) {
        ana.tamEkranAc(v, c);
    }

    @Override
    public void onHideCustomView() {
        ana.tamEkranKapat();
    }
}
