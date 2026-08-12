package ma.stage.conges.controller;

import lombok.RequiredArgsConstructor;
import ma.stage.conges.enums.StatutDemande;
import ma.stage.conges.repository.DemandeRepository;
import ma.stage.conges.repository.EmployeRepository;
import ma.stage.conges.repository.SoldeCongeRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.Map;

@RestController
@RequestMapping("/api/statistiques")
@RequiredArgsConstructor
public class StatistiquesController {

    private final DemandeRepository demandeRepository;
    private final EmployeRepository employeRepository;
    private final SoldeCongeRepository soldeCongeRepository;

    @GetMapping("/rh")
    public ResponseEntity<?> getStatistiquesRH() {
        long totalEmployes = employeRepository.count();
        long totalDemandes = demandeRepository.count();
        long demandesApprouvees = demandeRepository
            .countByStatut(StatutDemande.APPROUVEE);
        long demandesRefusees = demandeRepository
            .countByStatut(StatutDemande.REFUSEE);
        long demandesEnAttente = demandeRepository
            .countByStatut(StatutDemande.EN_ATTENTE_CHEF) +
            demandeRepository.countByStatut(StatutDemande.EN_ATTENTE_RH);

        return ResponseEntity.ok(Map.of(
            "totalEmployes", totalEmployes,
            "totalDemandes", totalDemandes,
            "demandesApprouvees", demandesApprouvees,
            "demandesRefusees", demandesRefusees,
            "demandesEnAttente", demandesEnAttente
        ));
    }

    @GetMapping("/chef/{serviceId}")
    public ResponseEntity<?> getStatistiquesChef(@PathVariable Long serviceId) {
        long demandesService = demandeRepository
            .countByEmployeServiceId(serviceId);
        long approuvees = demandeRepository
            .countByEmployeServiceIdAndStatut(serviceId, StatutDemande.APPROUVEE);
        long refusees = demandeRepository
            .countByEmployeServiceIdAndStatut(serviceId, StatutDemande.REFUSEE);
        long enAttente = demandeRepository
            .countByEmployeServiceIdAndStatut(serviceId, StatutDemande.EN_ATTENTE_CHEF);

        return ResponseEntity.ok(Map.of(
            "totalDemandes", demandesService,
            "approuvees", approuvees,
            "refusees", refusees,
            "enAttente", enAttente
        ));
    }
}
