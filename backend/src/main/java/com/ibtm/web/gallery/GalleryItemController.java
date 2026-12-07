package com.ibtm.web.gallery;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.fasterxml.jackson.databind.JsonNode;
import com.ibtm.web.logs.UserLogService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/gallery")
public class GalleryItemController {

    private final GalleryItemRepository repository;
    private final UserLogService userLogService;

    public GalleryItemController(GalleryItemRepository repository, UserLogService userLogService) {
        this.repository = repository;
        this.userLogService = userLogService;
    }

    @GetMapping
    public List<GalleryItem> list() {
        return repository.findAllByOrderByTypeAscPositionAsc();
    }

    @PostMapping
    public GalleryItem create(@Valid @RequestBody GalleryItem incoming) {
        incoming.setId(null);
        if (incoming.getPosition() == null) {
            incoming.setPosition(0);
        }
        GalleryItem created = repository.save(incoming);
        userLogService.logContentCreated("Adicionou um item à Galeria", userLogService.snapshotOf(created));
        return created;
    }

    @PutMapping("/{id}")
    public ResponseEntity<GalleryItem> update(@PathVariable Long id, @Valid @RequestBody GalleryItem incoming) {
        return repository.findById(id)
                .map(existing -> {
                    JsonNode before = userLogService.snapshotOf(existing);
                    existing.setTitle(incoming.getTitle());
                    existing.setDescription(incoming.getDescription());
                    existing.setTitleEn(incoming.getTitleEn());
                    existing.setDescriptionEn(incoming.getDescriptionEn());
                    existing.setMediaUrl(incoming.getMediaUrl());
                    existing.setType(incoming.getType());
                    if (incoming.getPosition() != null) {
                        existing.setPosition(incoming.getPosition());
                    }
                    GalleryItem saved = repository.save(existing);
                    userLogService.logContentChange("Actualizou um item da Galeria", before, saved);
                    return ResponseEntity.ok(saved);
                })
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        if (!repository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }
        repository.findById(id).ifPresent(item ->
                userLogService.logContentDeleted("Removeu um item da Galeria", userLogService.snapshotOf(item)));
        repository.deleteById(id);
        return ResponseEntity.status(HttpStatus.NO_CONTENT).build();
    }
}
