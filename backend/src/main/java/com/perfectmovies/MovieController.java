package com.perfectmovies;

import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/movies")
public class MovieController {
    private final MovieService movies;

    MovieController(MovieService movies) {
        this.movies = movies;
    }

    @GetMapping("/all")
    List<MovieService.MovieView> all() {
        return movies.all();
    }

    @GetMapping("/top")
    List<MovieService.MovieView> top(@RequestParam(defaultValue = "10") int limit) {
        return movies.top(Math.max(1, Math.min(limit, 50)));
    }
}
