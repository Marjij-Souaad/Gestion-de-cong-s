package ma.stage.conges.controller;

import lombok.RequiredArgsConstructor;
import ma.stage.conges.entity.SoldeConge;
import ma.stage.conges.service.SoldeService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/soldes")
@RequiredArgsConstructor
public class SoldeController {

    private final SoldeService soldeService;

    @GetMapping("/employe/{employeId}")
    public ResponseEntity<SoldeConge> getSolde(@PathVariable Long employeId) {
        return ResponseEntity.ok(soldeService.getSolde(employeId));
    }

    // Historique des soldes de congés, toutes années confondues
    @GetMapping("/employe/{employeId}/historique")
    public ResponseEntity<java.util.List<SoldeConge>> getHistoriqueSolde(@PathVariable Long employeId) {
        return ResponseEntity.ok(soldeService.getTousLesSoldes(employeId));
    }

    @PutMapping("/employe/{employeId}/modifier")
    public ResponseEntity<?> modifierSolde(
            @PathVariable Long employeId,
            @RequestParam int nouveauSolde) {
        SoldeConge solde = soldeService.getSolde(employeId);
        solde.setSoldeTotal(nouveauSolde);
        return ResponseEntity.ok(solde);
    }
}