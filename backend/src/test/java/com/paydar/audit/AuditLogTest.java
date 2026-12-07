package com.paydar.audit;

import com.jayway.jsonpath.JsonPath;
import com.paydar.auth.JwtService;
import com.paydar.client.ClientService;
import com.paydar.client.dto.ClientRequest;
import com.paydar.domain.organisation.Organisation;
import com.paydar.domain.organisation.OrganisationRepository;
import com.paydar.domain.user.Role;
import com.paydar.domain.user.User;
import com.paydar.domain.user.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.support.TransactionTemplate;

import java.time.Duration;
import java.util.List;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.awaitility.Awaitility.await;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/** Not @Transactional: entries are only written once the action really commits. */
@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class AuditLogTest {

    @Autowired MockMvc                mockMvc;
    @Autowired JwtService             jwtService;
    @Autowired ClientService          clientService;
    @Autowired UserRepository         users;
    @Autowired OrganisationRepository organisations;
    @Autowired PasswordEncoder        passwordEncoder;
    @Autowired TransactionTemplate    transaction;

    private User admin;

    @BeforeEach
    void createAdmin() {
        admin = createUser(Role.ADMIN, organisations.save(Organisation.builder().name("Org").build()));
    }

    @Test
    void recordsWhoDidWhatAndFromWhere() throws Exception {
        mockMvc.perform(post("/v1/clients")
                        .header("Authorization", "Bearer " + jwtService.generateAccessToken(admin))
                        .header("X-Forwarded-For", "203.0.113.7")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\":\"Acme\",\"email\":\"a@acme.test\"}"))
                .andExpect(status().isCreated());

        awaitActions(admin, "CLIENT_CREATED");
        String log = auditLog(admin);
        assertThat(JsonPath.<String>read(log, "$[0].actorEmail")).isEqualTo(admin.getEmail());
        assertThat(JsonPath.<String>read(log, "$[0].detail")).isEqualTo("Acme");
        assertThat(JsonPath.<String>read(log, "$[0].ipAddress")).isEqualTo("203.0.113.7");
    }

    @Test
    void recordsFailedAndSuccessfulLogins() throws Exception {
        login("wrong", 401);
        awaitActions(admin, "LOGIN_FAILED");
        login("correct", 200);
        awaitActions(admin, "LOGIN_SUCCESS", "LOGIN_FAILED");
    }

    @Test
    void actionThatRollsBackIsNotRecorded() throws Exception {
        transaction.executeWithoutResult(tx -> {
            clientService.create(new ClientRequest("Rolled back", "r@b.test", null, null), admin);
            tx.setRollbackOnly();
        });
        clientService.create(new ClientRequest("Kept", "k@b.test", null, null), admin);

        awaitActions(admin, "CLIENT_CREATED");
        assertThat(JsonPath.<String>read(auditLog(admin), "$[0].detail")).isEqualTo("Kept");
    }

    @Test
    void onlyAdminsOfTheSameOrganisationCanReadIt() throws Exception {
        clientService.create(new ClientRequest("Acme", "a@acme.test", null, null), admin);
        awaitActions(admin, "CLIENT_CREATED");

        User viewer = createUser(Role.VIEWER, admin.getOrganisation());
        mockMvc.perform(get("/v1/audit-logs").header("Authorization", "Bearer " + jwtService.generateAccessToken(viewer)))
                .andExpect(status().isForbidden());

        User otherAdmin = createUser(Role.ADMIN, organisations.save(Organisation.builder().name("Other").build()));
        assertThat(actions(otherAdmin)).isEmpty();
    }

    private User createUser(Role role, Organisation organisation) {
        return users.save(User.builder()
                .organisation(organisation).firstName("Test").lastName("User")
                .email(UUID.randomUUID() + "@org.test")
                .passwordHash(passwordEncoder.encode("correct")).role(role)
                .build());
    }

    private void login(String password, int expectedStatus) throws Exception {
        mockMvc.perform(post("/v1/auth/login").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"%s\",\"password\":\"%s\"}".formatted(admin.getEmail(), password)))
                .andExpect(status().is(expectedStatus));
    }

    /** Entries are written in the background, so give them a moment to arrive. */
    private void awaitActions(User reader, String... newestFirst) {
        await().atMost(Duration.ofSeconds(5)).untilAsserted(() -> assertThat(actions(reader)).containsExactly(newestFirst));
    }

    private List<String> actions(User reader) throws Exception {
        return JsonPath.read(auditLog(reader), "$[*].action");
    }

    private String auditLog(User reader) throws Exception {
        return mockMvc.perform(get("/v1/audit-logs").header("Authorization", "Bearer " + jwtService.generateAccessToken(reader)))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();
    }
}
