package com.perfectmovies;

import java.util.List;
import java.util.Optional;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface LibraryRepository extends MongoRepository<LibraryEntry, String> {
    List<LibraryEntry> findByUsernameOrderByUpdatedAtDesc(String username);
    Optional<LibraryEntry> findByUsernameAndImdbId(String username, String imdbId);
}
