package ma.stage.conges.controller;

import lombok.RequiredArgsConstructor;
import ma.stage.conges.entity.Historique;
import ma.stage.conges.service.HistoriqueService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/historique")
@RequiredArgsConstructor
public class HistoriqueController {

    private final HistoriqueService historiqueService;

    @GetMapping("/demande/{demandeId}")
    public ResponseEntity<List<Historique>> getHistoriqueDemande(
            @PathVariable Long demandeId) {
        return ResponseEntity.ok(historiqueService.getHistoriqueDemande(demandeId));
    }
}