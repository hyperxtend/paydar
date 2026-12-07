package com.paydar.common;

import java.math.BigDecimal;
import java.util.Locale;
import java.util.Map;
import java.util.Set;

/**
 * Formats amounts with their currency symbol, e.g. "R12,345.67", for text the backend writes itself:
 * notifications and PDFs. API responses carry raw amounts, which the frontend formats (lib/currency.ts).
 * Codes without a listed symbol fall back to the ISO code ("KES 1,200.00"). Symbols are kept
 * to what the PDF's built-in Helvetica (WinAnsi) can render.
 */
public final class Money {

    public static final String DEFAULT_CURRENCY = "ZAR";

    private static final Map<String, String> SYMBOLS = Map.of(
            "ZAR", "R",
            "USD", "$",
            "EUR", "€",
            "GBP", "£",
            "JPY", "¥",
            "BWP", "P",
            "NAD", "N$"
    );

    /** Currencies without cents, as in the frontend's formatMoney. */
    private static final Set<String> NO_DECIMALS = Set.of("JPY");

    private Money() {}

    public static String format(BigDecimal amount, String currency) {
        String code   = currency != null ? currency : DEFAULT_CURRENCY;
        String prefix = SYMBOLS.getOrDefault(code, code + " ");
        BigDecimal value = amount != null ? amount : BigDecimal.ZERO;
        String pattern   = NO_DECIMALS.contains(code) ? "%s%s%,.0f" : "%s%s%,.2f";
        return String.format(Locale.US, pattern, value.signum() < 0 ? "-" : "", prefix, value.abs());
    }
}
