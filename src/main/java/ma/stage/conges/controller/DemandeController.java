package ma.stage.conges.controller;

import lombok.RequiredArgsConstructor;
import ma.stage.conges.entity.Demande;
import ma.stage.conges.service.DemandeService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/demandes")
@RequiredArgsConstructor
public class DemandeController {

    private final DemandeService demandeService;
@PostMapping
public ResponseEntity<?> creer(@RequestBody Map<String, Object> request) {
    Long employeId = Long.valueOf(request.get("employeId").toString());
    Long typeCongeId = Long.valueOf(request.get("typeCongeId").toString());
    LocalDate debut = LocalDate.parse(request.get("dateDebut").toString());
    LocalDate fin = LocalDate.parse(request.get("dateFin").toString());
    String motif = request.get("motif").toString();
    Long remplacantId = request.get("remplacantId") != null ? 
        Long.valueOf(request.get("remplacantId").toString()) : null;

    Demande demande = demandeService.creer(employeId, typeCongeId, 
                                           debut, fin, motif, remplacantId);
    return ResponseEntity.ok(demande);
}
    @GetMapping
    public ResponseEntity<List<Demande>> listerToutes() {
        return ResponseEntity.ok(demandeService.listerToutes());
    }

    @GetMapping("/statut/{statut}")
    public ResponseEntity<List<Demande>> listerParStatut(@PathVariable String statut) {
        return ResponseEntity.ok(demandeService.listerParStatut(
            ma.stage.conges.enums.StatutDemande.valueOf(statut)));
    }

    // Prévisualisation du nombre réel de jours ouvrés (week-ends + jours fériés
    // exclus), pour que le formulaire de demande affiche EXACTEMENT le même
    // nombre que celui qui sera enregistré par creer() — au lieu de laisser le
    // frontend recompter les jours calendaires par soustraction de dates, ce
    // qui désynchronisait l'aperçu du calcul réel côté serveur.
    @GetMapping("/jours-ouvres")
    public ResponseEntity<Map<String, Integer>> calculerJoursOuvres(
            @RequestParam("debut") String debut,
            @RequestParam("fin") String fin) {
        LocalDate dateDebut = LocalDate.parse(debut);
        LocalDate dateFin = LocalDate.parse(fin);
        int nbJours = dateFin.isBefore(dateDebut)
            ? 0
            : demandeService.calculerJoursOuvres(dateDebut, dateFin);
        return ResponseEntity.ok(Map.of("nbJours", nbJours));
    }

    @GetMapping("/employe/{id}")
    public ResponseEntity<List<Demande>> listerParEmploye(@PathVariable Long id) {
        return ResponseEntity.ok(demandeService.listerParEmploye(id));
    }

    @GetMapping("/service/{id}")
    public ResponseEntity<List<Demande>> listerParService(@PathVariable Long id) {
        return ResponseEntity.ok(demandeService.listerParService(id));
    }

    @PreAuthorize("hasRole('CHEF_SERVICE')")
    @PutMapping("/{id}/valider-chef")
    public ResponseEntity<?> validerChef(@PathVariable Long id,
                                          @RequestBody Map<String, Object> request) {
        boolean approuve = (boolean) request.get("approuve");
        String commentaire = request.get("commentaire").toString();
        Long acteurId = Long.valueOf(request.get("acteurId").toString());
        return ResponseEntity.ok(demandeService.validerChef(id, approuve, commentaire, acteurId));
    }

    @PreAuthorize("hasRole('RH')")
    @PutMapping("/{id}/valider-rh")
    public ResponseEntity<?> validerRH(@PathVariable Long id,
                                        @RequestBody Map<String, Object> request) {
        boolean approuve = (boolean) request.get("approuve");
        String commentaire = request.get("commentaire").toString();
        Long acteurId = Long.valueOf(request.get("acteurId").toString());
        return ResponseEntity.ok(demandeService.validerRH(id, approuve, commentaire, acteurId));
    }

    @PutMapping("/{id}/annuler")
    public ResponseEntity<?> annuler(@PathVariable Long id,
                                      @RequestBody Map<String, Object> request) {
        Long employeId = Long.valueOf(request.get("employeId").toString());
        return ResponseEntity.ok(demandeService.annuler(id, employeId));
    }
}