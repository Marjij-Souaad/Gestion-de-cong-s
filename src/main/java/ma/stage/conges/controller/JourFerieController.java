package ma.stage.conges.controller;

import lombok.RequiredArgsConstructor;
import ma.stage.conges.entity.JourFerie;
import ma.stage.conges.enums.TypeJourFerie;
import ma.stage.conges.service.JourFerieService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/jours-feries")
@RequiredArgsConstructor
public class JourFerieController {

    private final JourFerieService jourFerieService;

    @GetMapping
    public ResponseEntity<List<JourFerie>> listerTous() {
        return ResponseEntity.ok(jourFerieService.listerTous());
    }

    @PreAuthorize("hasRole('RH')")
    @PostMapping("/generer/{annee}")
    public ResponseEntity<?> genererPourAnnee(@PathVariable int annee) {
        List<JourFerie> nouveaux = jourFerieService.genererPourAnnee(annee);
        return ResponseEntity.ok(Map.of(
            "message", "Jours fériés générés pour " + annee,
            "nombre", nouveaux.size(),
            "jours", nouveaux
        ));
    }

    @PreAuthorize("hasRole('RH')")
    @PostMapping
    public ResponseEntity<JourFerie> ajouter(@RequestBody Map<String, Object> request) {
        LocalDate date = LocalDate.parse(request.get("date").toString());
        LocalDate dateFin = request.get("dateFin") != null
            ? LocalDate.parse(request.get("dateFin").toString())
            : null;
        String libelle = request.get("libelle").toString();
        TypeJourFerie type = request.get("type") != null
            ? TypeJourFerie.valueOf(request.get("type").toString())
            : TypeJourFerie.NATIONAL;
        boolean recurrent = request.get("recurrent") != null
            && Boolean.parseBoolean(request.get("recurrent").toString());

        return ResponseEntity.ok(jourFerieService.ajouter(date, dateFin, libelle, type, recurrent));
    }

    // Met à jour la date d'une fête religieuse une fois l'annonce officielle publiée
    @PreAuthorize("hasRole('RH')")
    @PutMapping("/{id}/date")
    public ResponseEntity<JourFerie> mettreAJourDate(@PathVariable Long id, @RequestBody Map<String, Object> request) {
        LocalDate date = LocalDate.parse(request.get("date").toString());
        LocalDate dateFin = request.get("dateFin") != null
            ? LocalDate.parse(request.get("dateFin").toString())
            : null;
        return ResponseEntity.ok(jourFerieService.mettreAJourDate(id, date, dateFin));
    }

    @PreAuthorize("hasRole('RH')")
    @PutMapping("/{id}/desactiver")
    public ResponseEntity<JourFerie> desactiver(@PathVariable Long id) {
        return ResponseEntity.ok(jourFerieService.desactiver(id));
    }

    @PreAuthorize("hasRole('RH')")
    @DeleteMapping("/{id}")
    public ResponseEntity<?> supprimer(@PathVariable Long id) {
        jourFerieService.supprimer(id);
        return ResponseEntity.ok(Map.of("message", "Jour férié supprimé"));
    }

    @GetMapping("/entre-dates")
    public ResponseEntity<List<JourFerie>> listerEntreDates(
            @RequestParam String debut,
            @RequestParam String fin) {
        return ResponseEntity.ok(jourFerieService.listerEntreDates(
            LocalDate.parse(debut), LocalDate.parse(fin)));
    }
}
