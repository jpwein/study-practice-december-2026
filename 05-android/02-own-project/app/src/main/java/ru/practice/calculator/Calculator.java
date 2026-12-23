package ru.practice.calculator;

import java.math.BigDecimal;
import java.math.MathContext;

/** Независимый вычислительный модуль; Android API не используется. */
public final class Calculator {
    private Calculator() {}

    public static String calculate(String first, String second, char operation) {
        BigDecimal a = parse(first);
        BigDecimal b = parse(second);
        BigDecimal result;
        switch (operation) {
            case '+': result = a.add(b); break;
            case '-': result = a.subtract(b); break;
            case '*': result = a.multiply(b); break;
            case '/':
                if (b.signum() == 0) {
                    throw new IllegalArgumentException("деление на ноль");
                }
                result = a.divide(b, MathContext.DECIMAL64);
                break;
            default: throw new IllegalArgumentException("неизвестная операция");
        }
        return result.stripTrailingZeros().toPlainString();
    }

    private static BigDecimal parse(String input) {
        if (input == null || input.trim().isEmpty()) {
            throw new IllegalArgumentException("введите оба числа");
        }
        String normalized = input.trim().replace(',', '.').replace('−', '-');
        if (normalized.length() > 40 || !normalized.matches("[+-]?(\\d+(\\.\\d*)?|\\.\\d+)")) {
            throw new IllegalArgumentException("некорректное число (до 40 символов)");
        }
        return new BigDecimal(normalized);
    }
}
