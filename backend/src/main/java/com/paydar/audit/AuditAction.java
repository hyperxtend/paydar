package com.paydar.audit;

/** Every event the audit log records. Stored by name, so don't rename existing values. */
public enum AuditAction {
    ACCOUNT_REGISTERED,
    LOGIN_SUCCESS,
    LOGIN_FAILED,
    MFA_ENABLED,
    MFA_DISABLED,

    CLIENT_CREATED,
    CLIENT_UPDATED,
    CLIENT_DELETED,

    INVOICE_CREATED,
    INVOICE_UPDATED,
    INVOICE_STATUS_CHANGED,
    INVOICE_DELETED,
    PAYMENT_RECORDED,

    NOTIFICATION_RULE_CREATED,
    NOTIFICATION_RULE_UPDATED,
    NOTIFICATION_RULE_DELETED,
    REMINDER_SENT
}
