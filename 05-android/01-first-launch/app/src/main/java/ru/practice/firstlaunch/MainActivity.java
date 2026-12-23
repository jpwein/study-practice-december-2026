package ru.practice.firstlaunch;

import android.app.Activity;
import android.os.Bundle;
import android.widget.TextView;

public class MainActivity extends Activity {
    private boolean checked;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_main);
        TextView message = findViewById(R.id.message);
        checked = savedInstanceState != null && savedInstanceState.getBoolean("checked");
        if (checked) message.setText(R.string.success);
        findViewById(R.id.checkButton).setOnClickListener(view -> {
            checked = true;
            message.setText(R.string.success);
        });
    }

    @Override
    protected void onSaveInstanceState(Bundle state) {
        super.onSaveInstanceState(state);
        state.putBoolean("checked", checked);
    }
}
