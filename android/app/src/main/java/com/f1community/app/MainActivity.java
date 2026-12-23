package com.f1community.app;

import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.webkit.CookieManager;
import android.webkit.WebResourceRequest;
import android.webkit.WebView;
import androidx.activity.EdgeToEdge;
import com.getcapacitor.BridgeActivity;
import com.getcapacitor.BridgeWebViewClient;
import java.net.URISyntaxException;

public class MainActivity extends BridgeActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);

        if (this.bridge != null) {
            this.bridge.setWebViewClient(new BridgeWebViewClient(this.bridge) {
                @Override
                public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                    Uri uri = request.getUrl();
                    if (uri != null) {
                        String scheme = uri.getScheme();
                        if ("intent".equalsIgnoreCase(scheme)) {
                            return handleIntentUri(view, uri.toString());
                        }
                        if (
                            scheme != null &&
                            !"http".equalsIgnoreCase(scheme) &&
                            !"https".equalsIgnoreCase(scheme) &&
                            !"about".equalsIgnoreCase(scheme) &&
                            !"blob".equalsIgnoreCase(scheme) &&
                            !"data".equalsIgnoreCase(scheme) &&
                            !"javascript".equalsIgnoreCase(scheme) &&
                            !"com.f1community.app".equalsIgnoreCase(scheme)
                        ) {
                            return handleExternalScheme(uri);
                        }
                    }
                    return super.shouldOverrideUrlLoading(view, request);
                }
            });
        }
    }

    @Override
    public void onPause() {
        CookieManager.getInstance().flush();
        super.onPause();
    }

    /**
     * Handles Android intent:// URIs used by Toss Payments & Korean card/EasyPay apps.
     */
    private boolean handleIntentUri(WebView view, String url) {
        try {
            Intent intent = Intent.parseUri(url, Intent.URI_INTENT_SCHEME);
            if (intent == null) {
                return false;
            }
            // Prevent arbitrary internal component targeting from web content
            intent.addCategory(Intent.CATEGORY_BROWSABLE);
            intent.setComponent(null);
            intent.setSelector(null);

            try {
                startActivity(intent);
                return true;
            } catch (ActivityNotFoundException ignored) {
                String fallbackUrl = intent.getStringExtra("browser_fallback_url");
                if (fallbackUrl != null && (fallbackUrl.startsWith("https://") || fallbackUrl.startsWith("http://"))) {
                    view.loadUrl(fallbackUrl);
                    return true;
                }
                String targetPackage = intent.getPackage();
                if (targetPackage != null && !targetPackage.isEmpty()) {
                    try {
                        startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse("market://details?id=" + targetPackage)));
                    } catch (ActivityNotFoundException ignoredMarket) {
                        // Ignore if Play Store is unavailable
                    }
                }
                return true;
            }
        } catch (URISyntaxException ignored) {
            return false;
        }
    }

    /**
     * Launches native Korean payment app schemes (supertoss://, ispmobile://, kakaotalk://, etc.).
     */
    private boolean handleExternalScheme(Uri uri) {
        try {
            Intent intent = new Intent(Intent.ACTION_VIEW, uri);
            intent.addCategory(Intent.CATEGORY_BROWSABLE);
            startActivity(intent);
        } catch (ActivityNotFoundException ignored) {
            // App is not installed; prevent WebView ERR_UNKNOWN_URL_SCHEME crash
        }
        return true;
    }
}
