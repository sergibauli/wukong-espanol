package com.aiespanol.app;

import android.os.Bundle;
import android.view.View;
import android.webkit.WebSettings;
import android.webkit.WebView;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        ajustarWebView();
    }

    // Que la web se comporte como una pantalla nativa: el tamaño de letra del sistema no descoloca
    // el diseño (la app ya escala sus textos), sin el brillo de «fin de lista» ni barras de desplazamiento.
    private void ajustarWebView() {
        try {
            if (getBridge() == null) return;
            WebView webView = getBridge().getWebView();
            if (webView == null) return;
            WebSettings ajustes = webView.getSettings();
            ajustes.setTextZoom(100);
            webView.setOverScrollMode(View.OVER_SCROLL_NEVER);
            webView.setVerticalScrollBarEnabled(false);
            webView.setHorizontalScrollBarEnabled(false);
        } catch (Exception e) {
            // Si algo falla, la app sigue funcionando con los valores por defecto
        }
    }
}
