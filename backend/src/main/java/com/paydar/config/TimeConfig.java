package com.paydar.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.time.Clock;
import java.time.ZoneId;

/**
 * The business timezone (app.timezone). Due dates have no time attached, so "today" has to be
 * the local date: on UTC, an invoice in Johannesburg would only turn overdue at 02:00.
 * Inject this Clock wherever the current date matters. Timestamps are still stored in UTC.
 */
@Configuration
public class TimeConfig {

    @Bean
    public Clock clock(@Value("${app.timezone}") String timezone) {
        return Clock.system(ZoneId.of(timezone));
    }
}
