package ma.stage.conges.controller;

import lombok.RequiredArgsConstructor;
import ma.stage.conges.entity.TypeConge;
import ma.stage.conges.repository.TypeCongeRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/types-conge")
@RequiredArgsConstructor
public class TypeCongeController {

    private final TypeCongeRepository typeCongeRepository;

    @GetMapping
    public ResponseEntity<List<TypeConge>> listerTous() {
        return ResponseEntity.ok(typeCongeRepository.findAll());
    }

    @PreAuthorize("hasRole('RH')")
    @PostMapping
    public ResponseEntity<TypeConge> ajouter(@RequestBody TypeConge typeConge) {
        return ResponseEntity.ok(typeCongeRepository.save(typeConge));
    }
}
