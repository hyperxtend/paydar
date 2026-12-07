package com.paydar.notification;

import com.paydar.audit.AuditAction;
import com.paydar.audit.AuditService;
import com.paydar.domain.notification.NotificationRule;
import com.paydar.domain.notification.NotificationRuleRepository;
import com.paydar.domain.user.User;
import com.paydar.notification.dto.NotificationRuleRequest;
import com.paydar.notification.dto.NotificationRuleResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class NotificationRuleService {

    private final NotificationRuleRepository ruleRepository;
    private final AuditService auditService;

    public List<NotificationRuleResponse> findAll(User currentUser) {
        return ruleRepository
                .findAllByOrganisationId(currentUser.getOrganisation().getId())
                .stream()
                .map(NotificationRuleResponse::from)
                .toList();
    }

    @Transactional
    public NotificationRuleResponse create(NotificationRuleRequest request, User currentUser) {
        NotificationRule rule = NotificationRule.builder()
                .organisation(currentUser.getOrganisation())
                .name(request.name())
                .triggerDaysOffset(request.triggerDaysOffset())
                .channels(request.channels())
                .active(request.active() != null ? request.active() : true)
                .build();
        ruleRepository.save(rule);
        auditService.record(currentUser, AuditAction.NOTIFICATION_RULE_CREATED, "NotificationRule", rule.getId(), rule.getName());
        return NotificationRuleResponse.from(rule);
    }

    @Transactional
    public NotificationRuleResponse update(UUID id, NotificationRuleRequest request, User currentUser) {
        NotificationRule rule = getOwned(id, currentUser);
        rule.setName(request.name());
        rule.setTriggerDaysOffset(request.triggerDaysOffset());
        rule.getChannels().clear();
        rule.getChannels().addAll(request.channels());
        if (request.active() != null) rule.setActive(request.active());
        auditService.record(currentUser, AuditAction.NOTIFICATION_RULE_UPDATED, "NotificationRule", id, rule.getName());
        return NotificationRuleResponse.from(ruleRepository.save(rule));
    }

    @Transactional
    public void delete(UUID id, User currentUser) {
        NotificationRule rule = getOwned(id, currentUser);
        ruleRepository.delete(rule);
        auditService.record(currentUser, AuditAction.NOTIFICATION_RULE_DELETED, "NotificationRule", id, rule.getName());
    }

    private NotificationRule getOwned(UUID id, User currentUser) {
        return ruleRepository
                .findByIdAndOrganisationId(id, currentUser.getOrganisation().getId())
                .orElseThrow(() -> new IllegalArgumentException("Notification rule not found: " + id));
    }
}
