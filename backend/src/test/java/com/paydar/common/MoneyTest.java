package com.paydar.common;

import org.junit.jupiter.api.Test;

import java.math.BigDecimal;

import static org.assertj.core.api.Assertions.assertThat;

class MoneyTest {

    @Test
    void formatsWithSymbolAndCents() {
        assertThat(Money.format(new BigDecimal("12345.67"), "ZAR")).isEqualTo("R12,345.67");
        assertThat(Money.format(new BigDecimal("-5"), "USD")).isEqualTo("-$5.00");
    }

    @Test
    void yenHasNoDecimals() {
        assertThat(Money.format(new BigDecimal("1200.00"), "JPY")).isEqualTo("¥1,200");
    }

    @Test
    void unknownCurrencyFallsBackToItsCode() {
        assertThat(Money.format(new BigDecimal("1200"), "KES")).isEqualTo("KES 1,200.00");
    }
}
