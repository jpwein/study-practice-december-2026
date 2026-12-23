package ru.practice.calculator;

public class CalculatorTest {
    public static void main(String[] args) {
        check("2", "3", '+', "5");
        check("7", "9", '-', "-2");
        check("-2", "3.5", '*', "-7");
        check("10", "4", '/', "2.5");
        check("0,1", "0,2", '+', "0.3");
        check("1", "3", '/', "0.3333333333333333");
        check("0", "14", '*', "0");
        error("3", "0", '/', "деление на ноль");
        error("", "4", '+', "введите оба числа");
        error("abc", "6", '-', "некорректное число");
        error("3", "4", '?', "неизвестная операция");
        System.out.println("PASS: 11/11 tests");
    }
    private static void check(String a, String b, char op, String expected) {
        String actual = Calculator.calculate(a, b, op);
        if (!expected.equals(actual)) throw new AssertionError(expected + " != " + actual);
        System.out.println("OK: " + a + " " + op + " " + b + " = " + actual);
    }
    private static void error(String a, String b, char op, String expected) {
        try {
            Calculator.calculate(a, b, op);
            throw new AssertionError("Expected exception");
        } catch (IllegalArgumentException e) {
            if (!e.getMessage().contains(expected)) throw new AssertionError(e);
        }
        System.out.println("OK: invalid input -> " + expected);
    }
}
