package com.perfectmovies;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import java.security.Principal;
import java.time.Instant;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/v1/me/library")
public class LibraryController {

    record LibraryRequest(boolean favorite, @NotNull LibraryEntry.Status status) {
    }

    private final LibraryRepository library;
    private final MovieRepository movies;

    LibraryController(LibraryRepository library, MovieRepository movies) {
        this.library = library;
        this.movies = movies;
    }

    @GetMapping
    List<LibraryEntry> mine(Principal user) {
        return library.findByUsernameOrderByUpdatedAtDesc(user.getName());
    }

    @PutMapping("/{imdbId}")
    LibraryEntry save(@PathVariable String imdbId, @Valid @RequestBody LibraryRequest req, Principal user) {
        if (!movies.existsByImdbId(imdbId)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Movie not found");
        }
        String id = library.findByUsernameAndImdbId(user.getName(), imdbId).map(LibraryEntry::id).orElse(null);
        LibraryEntry entry = new LibraryEntry(id, user.getName(), imdbId, req.favorite(), req.status(), Instant.now());
        if (!req.favorite() && req.status() == LibraryEntry.Status.NONE) {
            if (id != null) {
                library.deleteById(id);
            }
            return entry;
        }
        return library.save(entry);
    }
}
