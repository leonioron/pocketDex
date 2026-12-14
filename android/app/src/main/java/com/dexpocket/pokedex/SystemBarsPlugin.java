package com.dexpocket.pokedex;

import android.app.Activity;
import android.content.Context;
import android.content.SharedPreferences;
import android.graphics.Color;
import android.view.View;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

@CapacitorPlugin(name = "SystemBars")
public class SystemBarsPlugin extends Plugin {
    static final String PREFS_NAME = "dexpocket_system_bars";
    static final String KEY_COLOR = "bar_color";
    static final String KEY_LIGHT_APPEARANCE = "light_bar_appearance";
    static final String DEFAULT_BAR_COLOR = "#B02430";

    @PluginMethod
    public void setStyle(PluginCall call) {
        String colorHex = call.getString("color", DEFAULT_BAR_COLOR);
        boolean lightAppearance = Boolean.TRUE.equals(call.getBoolean("lightAppearance", false));

        Activity activity = getActivity();
        if (activity == null) {
            call.resolve();
            return;
        }

        activity.runOnUiThread(() -> {
            try {
                int parsedColor = Color.parseColor(colorHex);
                applySystemBarsStyle(activity, parsedColor, lightAppearance);

                SharedPreferences prefs = getContext()
                    .getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
                prefs.edit()
                    .putString(KEY_COLOR, colorHex)
                    .putBoolean(KEY_LIGHT_APPEARANCE, lightAppearance)
                    .apply();

                call.resolve();
            } catch (IllegalArgumentException ex) {
                call.reject("Invalid color value: " + colorHex, ex);
            }
        });
    }

    @SuppressWarnings("deprecation")
    static void applySystemBarsStyle(
        Activity activity,
        int color,
        boolean lightBarAppearance
    ) {
        if (activity == null || activity.getWindow() == null) return;

        android.view.Window window = activity.getWindow();
        View decorView = window.getDecorView();
        WindowInsetsControllerCompat insetsController =
            WindowCompat.getInsetsController(window, decorView);
        if (insetsController != null) {
            insetsController.setAppearanceLightStatusBars(lightBarAppearance);
            insetsController.setAppearanceLightNavigationBars(lightBarAppearance);
        }

        window.setStatusBarColor(color);
        window.setNavigationBarColor(color);
        decorView.setBackgroundColor(color);

        View contentView = activity.findViewById(android.R.id.content);
        if (contentView != null) {
            contentView.setBackgroundColor(color);
        }
    }
}
