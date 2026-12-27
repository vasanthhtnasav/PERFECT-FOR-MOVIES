package com.perfectmovies;

import java.util.List;
import java.util.Optional;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface ReviewRepository extends MongoRepository<Review, String> {
    List<Review> findByImdbIdOrderByUpdatedAtDesc(String imdbId);
    Optional<Review> findByUsernameAndImdbId(String username, String imdbId);
}
