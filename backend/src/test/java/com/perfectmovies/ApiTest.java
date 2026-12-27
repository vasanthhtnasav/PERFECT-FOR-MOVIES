package com.perfectmovies;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.jayway.jsonpath.JsonPath;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;

/** Needs a running MongoDB. Uses its own database. */
@SpringBootTest(properties = "spring.data.mongodb.uri=mongodb://localhost:27017/perfectmovies_test")
@AutoConfigureMockMvc
class ApiTest {

    @Autowired MockMvc mvc;
    @Autowired UserRepository users;
    @Autowired ReviewRepository reviews;
    @Autowired LibraryRepository library;

    @BeforeEach
    void clean() {
        users.deleteAll();
        reviews.deleteAll();
        library.deleteAll();
    }

    private MockHttpServletRequestBuilder json(MockHttpServletRequestBuilder req, String body) {
        return req.contentType(MediaType.APPLICATION_JSON).content(body);
    }

    private String signUp(String name) throws Exception {
        mvc.perform(json(post("/api/auth/register"),
                        "{\"username\":\"%s\",\"email\":\"%s@example.com\",\"password\":\"secret1\"}".formatted(name, name)))
                .andExpect(status().isCreated());
        return "Bearer " + mvc.perform(json(post("/api/auth/login"),
                        "{\"username\":\"%s\",\"password\":\"secret1\"}".formatted(name)))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();
    }

    @Test
    void protectedRoutesAndBadInput() throws Exception {
        mvc.perform(get("/api/v1/movies/all")).andExpect(status().isUnauthorized());
        mvc.perform(get("/api/v1/movies/all").header("Authorization", "Bearer nonsense"))
                .andExpect(status().isUnauthorized());
        signUp("asha");
        mvc.perform(json(post("/api/auth/register"),
                        "{\"username\":\"asha\",\"email\":\"b@example.com\",\"password\":\"secret1\"}"))
                .andExpect(status().isConflict());
        mvc.perform(json(post("/api/auth/login"), "{\"username\":\"asha\",\"password\":\"wrong\"}"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.message").value("Wrong username or password"));
    }

    @Test
    void reviewsTopListAndOwnership() throws Exception {
        String asha = signUp("asha");
        String ravi = signUp("ravi");
        String review = "{\"imdbId\":\"tt1375666\",\"rating\":%d,\"reviewBody\":\"Good\"}";

        mvc.perform(json(post("/api/v1/reviews"), review.formatted(11)).header("Authorization", asha))
                .andExpect(status().isBadRequest());
        mvc.perform(json(post("/api/v1/reviews"), review.formatted(6)).header("Authorization", asha))
                .andExpect(status().isOk());
        String saved = mvc.perform(json(post("/api/v1/reviews"), review.formatted(9)).header("Authorization", asha))
                .andReturn().getResponse().getContentAsString();
        mvc.perform(get("/api/v1/movies/tt1375666/reviews").header("Authorization", asha))
                .andExpect(jsonPath("$.length()").value(1));
        mvc.perform(get("/api/v1/movies/top").header("Authorization", asha))
                .andExpect(jsonPath("$[0].imdbId").value("tt1375666"))
                .andExpect(jsonPath("$[0].averageRating").value(9.0))
                .andExpect(jsonPath("$[0].reviewCount").value(1));

        String id = JsonPath.read(saved, "$.id");
        mvc.perform(delete("/api/v1/reviews/" + id).header("Authorization", ravi)).andExpect(status().isForbidden());
        mvc.perform(delete("/api/v1/reviews/" + id).header("Authorization", asha)).andExpect(status().isNoContent());
    }

    @Test
    void libraryBelongsToEachUser() throws Exception {
        String asha = signUp("asha");
        String ravi = signUp("ravi");
        mvc.perform(json(put("/api/v1/me/library/tt0133093"), "{\"favorite\":true,\"status\":\"WATCHED\"}")
                        .header("Authorization", asha))
                .andExpect(status().isOk());
        mvc.perform(get("/api/v1/me/library").header("Authorization", asha))
                .andExpect(jsonPath("$[0].status").value("WATCHED"))
                .andExpect(jsonPath("$[0].favorite").value(true));
        mvc.perform(get("/api/v1/me/library").header("Authorization", ravi))
                .andExpect(jsonPath("$.length()").value(0));
        mvc.perform(json(put("/api/v1/me/library/tt0133093"), "{\"favorite\":false,\"status\":\"NONE\"}")
                        .header("Authorization", asha))
                .andExpect(status().isOk());
        mvc.perform(get("/api/v1/me/library").header("Authorization", asha))
                .andExpect(jsonPath("$.length()").value(0));
    }
}
