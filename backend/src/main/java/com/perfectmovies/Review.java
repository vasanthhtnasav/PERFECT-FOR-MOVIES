package com.perfectmovies;

import java.time.Instant;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.CompoundIndex;
import org.springframework.data.mongodb.core.mapping.Document;

/** One review for each user and movie. */
@Document("reviews")
@CompoundIndex(name = "user_movie", def = "{'username': 1, 'imdbId': 1}", unique = true)
public record Review(@Id String id, String imdbId, String username, int rating, String body, Instant updatedAt) {
}
