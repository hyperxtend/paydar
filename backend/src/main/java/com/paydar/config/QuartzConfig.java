package com.paydar.config;

import com.paydar.scheduler.NotificationDispatchJob;
import com.paydar.scheduler.OverdueDetectionJob;
import org.quartz.*;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.time.Clock;
import java.util.TimeZone;

/** Cron times are in the business timezone (see TimeConfig). */
@Configuration
public class QuartzConfig {

    // ── Overdue detection — nightly at 00:05 ──────────────────────────────

    @Bean
    public JobDetail overdueDetectionJobDetail() {
        return JobBuilder.newJob(OverdueDetectionJob.class)
                .withIdentity("overdueDetectionJob")
                .storeDurably()
                .build();
    }

    @Bean
    public Trigger overdueDetectionTrigger(JobDetail overdueDetectionJobDetail, Clock clock) {
        return TriggerBuilder.newTrigger()
                .forJob(overdueDetectionJobDetail)
                .withIdentity("overdueDetectionTrigger")
                .withSchedule(dailyAt(0, 5, clock))
                .build();
    }

    // ── Notification dispatch — daily at 08:00 ─────────────────────────────

    @Bean
    public JobDetail notificationDispatchJobDetail() {
        return JobBuilder.newJob(NotificationDispatchJob.class)
                .withIdentity("notificationDispatchJob")
                .storeDurably()
                .build();
    }

    @Bean
    public Trigger notificationDispatchTrigger(JobDetail notificationDispatchJobDetail, Clock clock) {
        return TriggerBuilder.newTrigger()
                .forJob(notificationDispatchJobDetail)
                .withIdentity("notificationDispatchTrigger")
                .withSchedule(dailyAt(8, 0, clock))
                .build();
    }

    private static CronScheduleBuilder dailyAt(int hour, int minute, Clock clock) {
        return CronScheduleBuilder.dailyAtHourAndMinute(hour, minute)
                .inTimeZone(TimeZone.getTimeZone(clock.getZone()));
    }
}
