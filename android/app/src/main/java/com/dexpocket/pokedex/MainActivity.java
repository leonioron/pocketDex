package com.dexpocket.pokedex;

import android.content.Context;
import android.content.SharedPreferences;
import android.graphics.Color;
import android.os.Bundle;
import android.view.View;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowInsetsCompat;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        registerPlugin(SystemBarsPlugin.class);
        super.onCreate(savedInstanceState);

        SharedPreferences prefs = getSharedPreferences(
            SystemBarsPlugin.PREFS_NAME,
            Context.MODE_PRIVATE
        );
        String savedColorHex = prefs.getString(
            SystemBarsPlugin.KEY_COLOR,
            SystemBarsPlugin.DEFAULT_BAR_COLOR
        );
        boolean savedLightAppearance = prefs.getBoolean(
            SystemBarsPlugin.KEY_LIGHT_APPEARANCE,
            false
        );

        int initialColor;
        try {
            initialColor = Color.parseColor(savedColorHex);
        } catch (IllegalArgumentException ex) {
            initialColor = Color.parseColor(SystemBarsPlugin.DEFAULT_BAR_COLOR);
        }

        SystemBarsPlugin.applySystemBarsStyle(this, initialColor, savedLightAppearance);

        View contentView = findViewById(android.R.id.content);
        if (contentView != null) {
            ViewCompat.setOnApplyWindowInsetsListener(contentView, (view, windowInsets) -> {
                Insets insets = windowInsets.getInsets(
                    WindowInsetsCompat.Type.systemBars()
                        | WindowInsetsCompat.Type.displayCutout()
                        | WindowInsetsCompat.Type.ime()
                );
                view.setPadding(insets.left, insets.top, insets.right, insets.bottom);
                return WindowInsetsCompat.CONSUMED;
            });
            ViewCompat.requestApplyInsets(contentView);
        }
    }
}
