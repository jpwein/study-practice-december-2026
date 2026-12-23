package ru.practice.calculator;

import android.app.Activity;
import android.os.Bundle;
import android.widget.TextView;

public class MainActivity extends Activity {
    private CalculatorSession calculator;
    private TextView result, expression;

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        setContentView(R.layout.activity_main);
        calculator = state == null ? new CalculatorSession() :
            (CalculatorSession) state.getSerializable("calculator");
        if (calculator == null) calculator = new CalculatorSession();
        result = findViewById(R.id.result);
        expression = findViewById(R.id.expression);
        int[] ids = {R.id.ac, R.id.sign, R.id.percent, R.id.divide, R.id.d7, R.id.d8, R.id.d9, R.id.multiply,
                R.id.d4, R.id.d5, R.id.d6, R.id.subtract, R.id.d1, R.id.d2, R.id.d3, R.id.add,
                R.id.d0, R.id.dot, R.id.equals};
        String[] keys = {"AC","±","%","÷","7","8","9","×","4","5","6","−","1","2","3","+","0",".","="};
        for (int i = 0; i < ids.length; i++) {
            final String key = keys[i];
            findViewById(ids[i]).setOnClickListener(v -> { calculator.press(key); refresh(); });
        }
        refresh();
    }

    private void refresh() {
        result.setText(calculator.getDisplay());
        expression.setText(calculator.getExpression());
        result.setTextSize(calculator.getDisplay().length() > 17 ? 28 :
                (calculator.getDisplay().length() > 10 ? 39 : 58));
    }

    @Override
    protected void onSaveInstanceState(Bundle state) {
        state.putSerializable("calculator", calculator);
        super.onSaveInstanceState(state);
    }
}
