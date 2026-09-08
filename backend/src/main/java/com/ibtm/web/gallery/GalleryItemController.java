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

import jakarta.validation.Valid;

/*
    Endpoints da Galeria — ao contrário do "Sobre Nós", aqui cada
    foto/vídeo é a sua própria linha, por isso é um CRUD a sério:
      GET    /api/gallery      -> lista tudo (fotos e vídeos juntos,
                                   ordenados por tipo e posição —
                                   o frontend é que separa por
                                   separador)
      POST   /api/gallery      -> cria um item novo
      PUT    /api/gallery/{id} -> actualiza um item existente
      DELETE /api/gallery/{id} -> remove um item

    Sem autenticação por agora, tal como o resto da Administração.
*/
@RestController
@RequestMapping("/api/gallery")
public class GalleryItemController {

    private final GalleryItemRepository repository;

    public GalleryItemController(GalleryItemRepository repository) {
        this.repository = repository;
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
        return repository.save(incoming);
    }

    @PutMapping("/{id}")
    public ResponseEntity<GalleryItem> update(@PathVariable Long id, @Valid @RequestBody GalleryItem incoming) {
        return repository.findById(id)
                .map(existing -> {
                    existing.setTitle(incoming.getTitle());
                    existing.setDescription(incoming.getDescription());
                    existing.setMediaUrl(incoming.getMediaUrl());
                    existing.setType(incoming.getType());
                    if (incoming.getPosition() != null) {
                        existing.setPosition(incoming.getPosition());
                    }
                    return ResponseEntity.ok(repository.save(existing));
                })
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        if (!repository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }
        repository.deleteById(id);
        return ResponseEntity.status(HttpStatus.NO_CONTENT).build();
    }
}
