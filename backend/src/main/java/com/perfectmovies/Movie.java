package com.perfectmovies;

import java.util.List;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

@Document("movies")
public record Movie(@Id String id,
                    @Indexed(unique = true) String imdbId,
                    String title,
                    String releaseDate,
                    String trailerLink,
                    String poster,
                    List<String> backdrops,
                    List<String> genres,
                    String overview) {
}
