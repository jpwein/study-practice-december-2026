package ru.practice.calculator;

public class CalculatorSessionTest {
    public static void main(String[] args) {
        check("173", "1","2","5","+","4","8","=");
        check("3", "8","−","5","=");
        check("42", "7","×","6","=");
        check("2.5", "1","0","÷","4","=");
        check("0.3", "0",".","1","+","0",".","2","=");
        check("20", "2","+","3","×","4","=");
        check("8", "2","+","3","=","=");
        check("110", "1","0","0","+","1","0","%","=");
        check("0.25", "2","5","%");
        check("-12", "1","2","±");
        check("Ошибка", "3","÷","0","=");
        check("9", "3","÷","0","=","9");
        check("0", "3","×","4","AC");
        check("5", "2","+","×","2",".","5","=");
        check("6", "1","+","2","=","6");
        System.out.println("PASS: 15/15 keypad tests");
    }
    private static void check(String expected, String... keys) {
        CalculatorSession calculator = new CalculatorSession();
        for (String key : keys) calculator.press(key);
        String actual = calculator.getDisplay();
        if (!expected.equals(actual)) throw new AssertionError(String.join(" ",keys) + ": " + actual + " != " + expected);
        System.out.println("OK " + String.join(" ",keys) + " → " + actual);
    }
}
