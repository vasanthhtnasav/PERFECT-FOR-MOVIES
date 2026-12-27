package com.perfectmovies;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.io.InputStream;
import java.util.List;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Component;

/** Loads movies.json the first time, when the movies collection is empty. */
@Component
public class MovieSeeder implements CommandLineRunner {
    private final MovieRepository movies;
    private final ObjectMapper json;

    MovieSeeder(MovieRepository movies, ObjectMapper json) {
        this.movies = movies;
        this.json = json;
    }

    @Override
    public void run(String... args) throws Exception {
        if (movies.count() > 0) {
            return;
        }
        try (InputStream in = new ClassPathResource("movies.json").getInputStream()) {
            movies.saveAll(json.readValue(in, new TypeReference<List<Movie>>() { }));
        }
    }
}
