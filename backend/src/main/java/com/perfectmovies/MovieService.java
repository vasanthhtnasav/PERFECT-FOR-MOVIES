package com.perfectmovies;

import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;
import org.springframework.stereotype.Service;

@Service
public class MovieService {

    /** A movie plus its rating numbers, as sent to the frontend. */
    public record MovieView(String imdbId, String title, String releaseDate, String trailerLink, String poster,
                            List<String> backdrops, List<String> genres, String overview,
                            double averageRating, int reviewCount) {
    }

    private static final int PRIOR_WEIGHT = 3;

    private final MovieRepository movies;
    private final ReviewRepository reviews;

    MovieService(MovieRepository movies, ReviewRepository reviews) {
        this.movies = movies;
        this.reviews = reviews;
    }

    public List<MovieView> all() {
        Map<String, List<Review>> byMovie = reviews.findAll().stream()
                .collect(Collectors.groupingBy(Review::imdbId));
        return movies.findAll().stream()
                .map(m -> view(m, byMovie.getOrDefault(m.imdbId(), List.of())))
                .toList();
    }

    /**
     * Rated movies, best first. The score pulls movies with few reviews towards the
     * overall average, so a single 10/10 does not take first place by itself.
     */
    public List<MovieView> top(int limit) {
        List<MovieView> rated = all().stream().filter(m -> m.reviewCount() > 0).toList();
        double total = rated.stream().mapToDouble(m -> m.averageRating() * m.reviewCount()).sum();
        int count = rated.stream().mapToInt(MovieView::reviewCount).sum();
        double mean = count == 0 ? 0 : total / count;
        return rated.stream()
                .sorted(Comparator.<MovieView>comparingDouble(m ->
                                (m.averageRating() * m.reviewCount() + mean * PRIOR_WEIGHT)
                                        / (m.reviewCount() + PRIOR_WEIGHT))
                        .reversed()
                        .thenComparing(MovieView::title))
                .limit(limit)
                .toList();
    }

    private MovieView view(Movie m, List<Review> list) {
        double average = list.stream().mapToInt(Review::rating).average().orElse(0);
        return new MovieView(m.imdbId(), m.title(), m.releaseDate(), m.trailerLink(), m.poster(),
                m.backdrops() == null ? List.of() : m.backdrops(),
                m.genres() == null ? List.of() : m.genres(),
                m.overview(), Math.round(average * 10) / 10.0, list.size());
    }
}
