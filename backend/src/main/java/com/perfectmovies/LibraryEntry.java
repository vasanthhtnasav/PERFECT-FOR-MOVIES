package com.perfectmovies;

import com.fasterxml.jackson.annotation.JsonIgnore;
import java.time.Instant;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.CompoundIndex;
import org.springframework.data.mongodb.core.mapping.Document;

/** A user's favourite flag and tracking status for one movie. */
@Document("library")
@CompoundIndex(name = "user_movie", def = "{'username': 1, 'imdbId': 1}", unique = true)
public record LibraryEntry(@Id @JsonIgnore String id,
                           @JsonIgnore String username,
                           String imdbId,
                           boolean favorite,
                           Status status,
                           Instant updatedAt) {
    public enum Status { NONE, WATCHLIST, WATCHING, WATCHED }
}
