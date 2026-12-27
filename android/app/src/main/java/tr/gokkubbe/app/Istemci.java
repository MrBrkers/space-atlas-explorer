package tr.gokkubbe.app;

import android.content.Intent;
import android.net.Uri;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.HashMap;

/**
 * Uygulama dosyalarını assets/web'den verir ve /proxy?u=... isteklerini
 * yalnızca izin verilen bilim sunucularına iletir (tarayıcı CORS engeline takılmasın diye).
 */
class Istemci extends WebViewClient {
    static final String IZIN = " celestrak.org ssd.jpl.nasa.gov images-api.nasa.gov epic.gsfc.nasa.gov"
            + " gibs.earthdata.nasa.gov tr.wikipedia.org en.wikipedia.org www.youtube.com"
            + " vizier.idia.ac.za vizier.cfa.harvard.edu vizier.cds.unistra.fr"
            + " simbad.idia.ac.za simbad.cfa.harvard.edu simbad.cds.unistra.fr alasky.cds.unistra.fr"
            + " raw.githubusercontent.com exoplanetarchive.ipac.caltech.edu ned.ipac.caltech.edu ";
    final MainActivity ana;

    Istemci(MainActivity a) {
        ana = a;
    }

    @Override
    public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
        Uri u = r.getUrl();
        if (!"appassets.androidplatform.net".equals(u.getHost())) {
            return null;
        }
        String yol = u.getPath();
        if ("/proxy".equals(yol)) {
            return ilet(u.getQueryParameter("u"));
        }
        return dosya(yol);
    }

    WebResourceResponse dosya(String yol) {
        try {
            InputStream g = ana.getAssets().open("web" + yol);
            return new WebResourceResponse(tur(yol), "utf-8", g);
        } catch (IOException e) {
            return bos(404, "Yok");
        }
    }

    WebResourceResponse ilet(String adres) {
        try {
            URL u = new URL(adres);
            if (!"https".equals(u.getProtocol()) || IZIN.indexOf(" " + u.getHost() + " ") < 0) {
                return bos(403, "Izin yok");
            }
            HttpURLConnection b = (HttpURLConnection) u.openConnection();
            b.setConnectTimeout(15000);
            b.setReadTimeout(80000);
            if ("www.youtube.com".equals(u.getHost())) {
                b.setRequestProperty("User-Agent", "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36");
            } else {
                b.setRequestProperty("User-Agent", "SpaceAtlasExplorer/1.5 (Android)");
            }
            int kod = b.getResponseCode();
            if (kod != 200) {
                b.disconnect();
                return bos(kod < 400 ? 502 : kod, "Sunucu hatasi");
            }
            String t = b.getContentType();
            if (t == null) {
                t = "text/plain";
            }
            int i = t.indexOf(';');
            if (i > 0) {
                t = t.substring(0, i);
            }
            return new WebResourceResponse(t, "utf-8", 200, "OK", new HashMap<String, String>(), b.getInputStream());
        } catch (IOException e) {
            return bos(502, "Baglanti yok");
        }
    }

    static WebResourceResponse bos(int kod, String neden) {
        return new WebResourceResponse("text/plain", "utf-8", kod, neden, new HashMap<String, String>(), new ByteArrayInputStream(new byte[0]));
    }

    static String tur(String y) {
        if (y.endsWith(".html")) {
            return "text/html";
        }
        if (y.endsWith(".js")) {
            return "text/javascript";
        }
        if (y.endsWith(".css")) {
            return "text/css";
        }
        if (y.endsWith(".jpg")) {
            return "image/jpeg";
        }
        return "application/octet-stream";
    }

    /** Dış bağlantılar (YouTube, Vikipedi) telefonun kendi uygulamasında açılır. */
    @Override
    public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
        Uri u = r.getUrl();
        if (!r.isForMainFrame() || "appassets.androidplatform.net".equals(u.getHost())) {
            return false;
        }
        try {
            ana.startActivity(new Intent(Intent.ACTION_VIEW, u));
        } catch (RuntimeException e) {
            return true;
        }
        return true;
    }
}
