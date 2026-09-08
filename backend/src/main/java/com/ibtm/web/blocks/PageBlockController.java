package com.ibtm.web.blocks;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import jakarta.validation.Valid;

/*
    Endpoints das secções personalizadas (criadas pelo administrador
    em Definições -> Geral):
      GET    /api/page-blocks            -> lista tudo, por ordem
                                             (o site público usa
                                             este para desenhar as
                                             secções extra)
      POST   /api/page-blocks            -> cria uma secção nova
      PUT    /api/page-blocks/{id}       -> actualiza uma secção
      DELETE /api/page-blocks/{id}       -> remove uma secção
      PATCH  /api/page-blocks/reorder    -> recebe a lista de ids na
                                             nova ordem (arrastar-e-
                                             largar), grava as
                                             posições todas de uma vez
*/
@RestController
@RequestMapping("/api/page-blocks")
public class PageBlockController {

    private final PageBlockRepository repository;

    public PageBlockController(PageBlockRepository repository) {
        this.repository = repository;
    }

    @GetMapping
    public List<PageBlock> list() {
        return repository.findAllByOrderByPositionAsc();
    }

    @PostMapping
    public PageBlock create(@Valid @RequestBody PageBlock incoming) {
        incoming.setId(null);
        if (incoming.getPosition() == null) {
            incoming.setPosition((int) repository.count());
        }
        wireCards(incoming);
        return repository.save(incoming);
    }

    @PutMapping("/{id}")
    public ResponseEntity<PageBlock> update(@PathVariable Long id, @Valid @RequestBody PageBlock incoming) {
        return repository.findById(id)
                .map(existing -> {
                    existing.setLayout(incoming.getLayout());
                    existing.setBackground(incoming.getBackground());
                    existing.setLightText(incoming.isLightText());
                    existing.setEyebrow(incoming.getEyebrow());
                    existing.setTitle(incoming.getTitle());
                    existing.setText(incoming.getText());
                    existing.setMediaType(incoming.getMediaType());
                    existing.setMediaUrl(incoming.getMediaUrl());

                    existing.getCards().clear();
                    int position = 0;
                    for (PageBlockCard card : incoming.getCards()) {
                        card.setId(null);
                        card.setPosition(position++);
                        card.setPageBlock(existing);
                        existing.getCards().add(card);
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

    @PatchMapping("/reorder")
    public List<PageBlock> reorder(@RequestBody List<Long> orderedIds) {
        for (int position = 0; position < orderedIds.size(); position++) {
            Long id = orderedIds.get(position);
            int finalPosition = position;
            repository.findById(id).ifPresent(block -> {
                block.setPosition(finalPosition);
                repository.save(block);
            });
        }
        return repository.findAllByOrderByPositionAsc();
    }

    private void wireCards(PageBlock block) {
        int position = 0;
        for (PageBlockCard card : block.getCards()) {
            card.setPosition(position++);
            card.setPageBlock(block);
        }
    }
}
