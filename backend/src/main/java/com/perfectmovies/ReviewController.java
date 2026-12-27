package com.perfectmovies;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.security.Principal;
import java.time.Instant;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/v1")
public class ReviewController {

    record ReviewRequest(@NotBlank String imdbId,
                         @Min(1) @Max(10) int rating,
                         @Size(max = 2000) String reviewBody) {
    }

    private final ReviewRepository reviews;
    private final MovieRepository movies;

    ReviewController(ReviewRepository reviews, MovieRepository movies) {
        this.reviews = reviews;
        this.movies = movies;
    }

    @GetMapping("/movies/{imdbId}/reviews")
    List<Review> list(@PathVariable String imdbId) {
        return reviews.findByImdbIdOrderByUpdatedAtDesc(imdbId);
    }

    /** Adds the user's review, or replaces it if they already wrote one. */
    @PostMapping("/reviews")
    Review save(@Valid @RequestBody ReviewRequest req, Principal user) {
        if (!movies.existsByImdbId(req.imdbId())) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Movie not found");
        }
        String id = reviews.findByUsernameAndImdbId(user.getName(), req.imdbId()).map(Review::id).orElse(null);
        String body = req.reviewBody() == null ? "" : req.reviewBody().trim();
        return reviews.save(new Review(id, req.imdbId(), user.getName(), req.rating(), body, Instant.now()));
    }

    @DeleteMapping("/reviews/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void delete(@PathVariable String id, Principal user) {
        Review review = reviews.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Review not found"));
        if (!review.username().equals(user.getName())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You can only delete your own review");
        }
        reviews.delete(review);
    }
}
