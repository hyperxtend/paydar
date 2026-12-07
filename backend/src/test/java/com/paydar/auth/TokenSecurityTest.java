package com.paydar.auth;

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
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@Transactional
class TokenSecurityTest {

    @Autowired MockMvc                mockMvc;
    @Autowired JwtService             jwtService;
    @Autowired UserRepository         users;
    @Autowired OrganisationRepository organisations;

    private User viewer;

    @BeforeEach
    void createUser() {
        Organisation org = organisations.save(Organisation.builder().name("Org").build());
        viewer = users.save(User.builder()
                .organisation(org).firstName("Vera").lastName("L").email("vera@org.test")
                .passwordHash("hash").role(Role.VIEWER)
                .build());
    }

    @Test
    void accessTokenWorks() throws Exception {
        requestWith("/v1/users/me", jwtService.generateAccessToken(viewer), 200);
    }

    @Test
    void mfaPendingTokenCannotBeUsedInsteadOfTheCode() throws Exception {
        requestWith("/v1/users/me", jwtService.generateMfaPendingToken(viewer), 401);
    }

    @Test
    void invalidTokenIsUnauthorised() throws Exception {
        requestWith("/v1/users/me", "not-a-token", 401);
    }

    @Test
    void signedInWithoutTheRoleIsForbidden() throws Exception {
        requestWith("/actuator/metrics", jwtService.generateAccessToken(viewer), 403);
    }

    private void requestWith(String path, String token, int expectedStatus) throws Exception {
        mockMvc.perform(get(path).header("Authorization", "Bearer " + token))
                .andExpect(status().is(expectedStatus));
    }
}
