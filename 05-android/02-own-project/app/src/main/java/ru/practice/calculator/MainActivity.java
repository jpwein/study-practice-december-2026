package ru.practice.calculator;

import android.app.Activity;
import android.os.Bundle;
import android.widget.EditText;
import android.widget.TextView;

public class MainActivity extends Activity {
    private EditText firstNumber;
    private EditText secondNumber;
    private TextView result;

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        setContentView(R.layout.activity_main);
        firstNumber = findViewById(R.id.firstNumber);
        secondNumber = findViewById(R.id.secondNumber);
        result = findViewById(R.id.result);

        bind(R.id.add, '+');
        bind(R.id.subtract, '-');
        bind(R.id.multiply, '*');
        bind(R.id.divide, '/');
        findViewById(R.id.clear).setOnClickListener(view -> {
            firstNumber.setText("");
            secondNumber.setText("");
            result.setText(R.string.initial_result);
            firstNumber.requestFocus();
        });

        if (state != null) {
            result.setText(state.getCharSequence("result", getText(R.string.initial_result)));
        }
    }

    private void bind(int id, char operation) {
        findViewById(id).setOnClickListener(view -> {
            try {
                String value = Calculator.calculate(firstNumber.getText().toString(),
                        secondNumber.getText().toString(), operation);
                result.setText(getString(R.string.result_format, value));
            } catch (IllegalArgumentException ex) {
                result.setText(getString(R.string.error_format, ex.getMessage()));
            }
        });
    }

    @Override
    protected void onSaveInstanceState(Bundle state) {
        super.onSaveInstanceState(state);
        state.putCharSequence("result", result.getText());
    }
}
