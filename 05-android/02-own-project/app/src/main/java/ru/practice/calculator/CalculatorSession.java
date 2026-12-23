package ru.practice.calculator;

import java.io.Serializable;
import java.math.BigDecimal;
import java.math.MathContext;

/** State machine for a four-function calculator keypad; independent of Android. */
public final class CalculatorSession implements Serializable {
    private static final long serialVersionUID = 1L;
    private String display = "0";
    private String left = null, repeatRight = null;
    private char pending = '\0', repeat = '\0';
    private boolean fresh = true, error = false;
    private String expression = "";

    public String getDisplay() { return display; }
    public String getExpression() { return expression; }

    public void press(String key) {
        if (key.equals("AC")) { clear(); return; }
        if (key.length() == 1 && Character.isDigit(key.charAt(0))) { digit(key); return; }
        if (key.equals(".")) { decimal(); return; }
        if (error) return;
        try {
            switch (key) {
                case "±": toggleSign(); break;
                case "%": percent(); break;
                case "+": case "−": case "×": case "÷": selectOperation(key.charAt(0)); break;
                case "=": equalsOperation(); break;
                default: throw new IllegalArgumentException("неизвестная клавиша");
            }
        } catch (IllegalArgumentException | ArithmeticException e) {
            display = "Ошибка";
            expression = e.getMessage() == null ? "Некорректная операция" : e.getMessage();
            pending = repeat = '\0'; left = repeatRight = null; fresh = true; error = true;
        }
    }

    private void clear() {
        display = "0"; expression = ""; left = repeatRight = null;
        pending = repeat = '\0'; fresh = true; error = false;
    }
    private void digit(String d) {
        if (error) clear();
        if (fresh) {
            if (pending == '\0') { repeat = '\0'; repeatRight = null; expression = ""; }
            display = d; fresh = false; return;
        }
        if (display.equals("0")) display = d;
        else if (display.length() < 15) display += d;
    }
    private void decimal() {
        if (error) clear();
        if (fresh) {
            if (pending == '\0') { repeat = '\0'; repeatRight = null; expression = ""; }
            display = "0."; fresh = false;
        } else if (!display.contains(".") && display.length() < 15) display += ".";
    }
    private void toggleSign() {
        if (fresh && pending != '\0') { display = "0"; fresh = false; }
        if (!display.equals("0")) display = display.startsWith("-") ? display.substring(1) : "-" + display;
        fresh = false;
    }
    private void percent() {
        BigDecimal v = new BigDecimal(display);
        if (pending == '+' || pending == '−') v = new BigDecimal(left).multiply(v, MathContext.DECIMAL64);
        display = v.movePointLeft(2).stripTrailingZeros().toPlainString();
        fresh = false;
    }
    private static char normalize(char op) {
        switch (op) { case '−': return '-'; case '×': return '*'; case '÷': return '/'; default: return op; }
    }
    private static String eval(String a, String b, char op) {
        return Calculator.calculate(a, b, normalize(op));
    }
    private void selectOperation(char op) {
        if (pending != '\0' && !fresh) display = eval(left, display, pending);
        left = display; pending = op; fresh = true;
        repeat = '\0'; repeatRight = null; expression = left + " " + op;
    }
    private void equalsOperation() {
        if (pending != '\0') {
            String right = display;
            expression = left + " " + pending + " " + right + " =";
            display = eval(left, right, pending);
            repeat = pending; repeatRight = right; pending = '\0'; left = null;
        } else if (repeat != '\0' && repeatRight != null) {
            expression = display + " " + repeat + " " + repeatRight + " =";
            display = eval(display, repeatRight, repeat);
        }
        fresh = true;
    }
}
