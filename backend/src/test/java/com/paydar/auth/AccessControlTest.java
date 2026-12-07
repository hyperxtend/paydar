package com.paydar.auth;

import com.paydar.domain.client.Client;
import com.paydar.domain.client.ClientRepository;
import com.paydar.domain.invoice.Invoice;
import com.paydar.domain.invoice.InvoiceRepository;
import com.paydar.domain.organisation.Organisation;
import com.paydar.domain.organisation.OrganisationRepository;
import com.paydar.domain.user.Role;
import com.paydar.domain.user.User;
import com.paydar.domain.user.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.junit.jupiter.params.provider.EnumSource;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.UUID;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.request;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/** Who can do what: roles within an organisation, and nothing across organisations. */
@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@Transactional
class AccessControlTest {

    private static final String NEW_CLIENT = "{\"name\":\"Acme\",\"email\":\"a@acme.test\"}";

    @Autowired MockMvc                mockMvc;
    @Autowired JwtService             jwtService;
    @Autowired UserRepository         users;
    @Autowired OrganisationRepository organisations;
    @Autowired ClientRepository       clients;
    @Autowired InvoiceRepository      invoices;
    @Autowired PasswordEncoder        passwordEncoder;

    private Organisation org;
    private Invoice      invoice;

    @BeforeEach
    void createInvoice() {
        org = organisations.save(Organisation.builder().name("Org").build());
        Client client = clients.save(Client.builder().organisation(org).name("Acme").email("a@acme.test").build());
        invoice = invoices.save(Invoice.builder()
                .organisation(org).client(client).number("INV-1")
                .issueDate(LocalDate.of(2026, 12, 1)).dueDate(LocalDate.of(2026, 12, 31))
                .build());
    }

    @ParameterizedTest
    @EnumSource(value = Role.class, names = {"ADMIN", "FINANCE"})
    void adminAndFinanceCanChangeData(Role role) throws Exception {
        call("POST", "/v1/clients", user(role, org), NEW_CLIENT, 201);
    }

    @ParameterizedTest
    @CsvSource({
            "POST,   /v1/clients",
            "DELETE, /v1/clients/{id}",
            "POST,   /v1/invoices",
            "PATCH,  /v1/invoices/{id}/status?status=VOID",
            "DELETE, /v1/invoices/{id}",
            "POST,   /v1/payments/invoice/{id}",
            "POST,   /v1/notification-rules",
            "POST,   /v1/notifications/invoice/{id}/ping?channel=EMAIL",
    })
    void viewerCannotChangeData(String method, String path) throws Exception {
        call(method, path, user(Role.VIEWER, org), NEW_CLIENT, 403);
    }

    @ParameterizedTest
    @ValueSource(strings = {"/v1/users/me", "/v1/clients", "/v1/invoices/{id}", "/v1/payments/invoice/{id}",
            "/v1/notifications/invoice/{id}", "/v1/notification-rules", "/v1/reports/dashboard", "/v1/mfa/status"})
    void viewerCanRead(String path) throws Exception {
        call("GET", path, user(Role.VIEWER, org), null, 200);
    }

    @Test
    void viewerCanSetUpTheirOwnMfa() throws Exception {
        call("POST", "/v1/mfa/enrol", user(Role.VIEWER, org), null, 200);
    }

    @Test
    void disabledUserIsRejectedAtSignIn() throws Exception {
        User user = user(Role.FINANCE, org);
        user.setPasswordHash(passwordEncoder.encode("Paydar123!"));
        user.setEnabled(false);
        users.save(user);

        mockMvc.perform(post("/v1/auth/login").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"" + user.getEmail() + "\",\"password\":\"Paydar123!\"}"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void unknownPathIsNotFound() throws Exception {
        call("GET", "/v1/does-not-exist", user(Role.ADMIN, org), null, 404);
    }

    @ParameterizedTest
    @ValueSource(strings = {"/v1/invoices/{id}", "/v1/payments/invoice/{id}", "/v1/notifications/invoice/{id}"})
    void anotherOrganisationsInvoiceIsNotFound(String path) throws Exception {
        Organisation other = organisations.save(Organisation.builder().name("Other").build());
        call("GET", path, user(Role.ADMIN, other), null, 404);
    }

    private User user(Role role, Organisation organisation) {
        return users.save(User.builder()
                .organisation(organisation).firstName("Test").lastName("User")
                .email(UUID.randomUUID() + "@org.test").passwordHash("hash").role(role)
                .build());
    }

    private void call(String method, String path, User user, String body, int expectedStatus) throws Exception {
        var request = request(HttpMethod.valueOf(method), path.replace("{id}", invoice.getId().toString()))
                .header("Authorization", "Bearer " + jwtService.generateAccessToken(user));
        if (body != null) request.contentType(MediaType.APPLICATION_JSON).content(body);
        mockMvc.perform(request).andExpect(status().is(expectedStatus));
    }
}
