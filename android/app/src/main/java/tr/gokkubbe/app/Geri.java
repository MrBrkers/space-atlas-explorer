package tr.gokkubbe.app;

import android.webkit.ValueCallback;

/** Arayüz geri tuşunu kullanmadıysa uygulamadan çıkar. */
class Geri implements ValueCallback<String> {
    final MainActivity ana;

    Geri(MainActivity a) {
        ana = a;
    }

    @Override
    public void onReceiveValue(String s) {
        if (!"true".equals(s)) {
            ana.finish();
        }
    }
}
