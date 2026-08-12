package ma.stage.conges.controller;

import lombok.RequiredArgsConstructor;
import ma.stage.conges.entity.Service;
import ma.stage.conges.repository.DepServiceRepository;
import ma.stage.conges.repository.EmployeRepository;
import ma.stage.conges.repository.OfficeRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/services")
@RequiredArgsConstructor
public class ServiceController {

    private final DepServiceRepository serviceRepository;
    private final EmployeRepository employeRepository;
    private final OfficeRepository officeRepository;

    @GetMapping
    public ResponseEntity<List<Service>> listerTous() {
        return ResponseEntity.ok(serviceRepository.findAll());
    }

    @PreAuthorize("hasRole('RH')")
    @PostMapping
    public ResponseEntity<Service> ajouter(@RequestBody Service service) {
        return ResponseEntity.ok(serviceRepository.save(service));
    }

    @PreAuthorize("hasRole('RH')")
    @PutMapping("/{id}")
    public ResponseEntity<?> modifier(@PathVariable Long id, @RequestBody Service payload) {
        Service service = serviceRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Service non trouvé"));
        service.setNom(payload.getNom());
        if (payload.getNomAr() != null) {
            service.setNomAr(payload.getNomAr().isBlank() ? null : payload.getNomAr());
        }
        return ResponseEntity.ok(serviceRepository.save(service));
    }

    @PreAuthorize("hasRole('RH')")
    @DeleteMapping("/{id}")
    public ResponseEntity<?> supprimer(@PathVariable Long id) {
        Service service = serviceRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Service non trouvé"));

        long nbEmployes = employeRepository.findByServiceId(id).size();
        if (nbEmployes > 0) {
            return ResponseEntity.badRequest().body(Map.of(
                "message", "Impossible de supprimer : " + nbEmployes + " employé(s) sont encore rattaché(s) à ce service."
            ));
        }

        long nbBureaux = officeRepository.findByServiceId(id).size();
        if (nbBureaux > 0) {
            return ResponseEntity.badRequest().body(Map.of(
                "message", "Impossible de supprimer : " + nbBureaux + " bureau(x) sont encore rattaché(s) à ce service. Supprimez-les d'abord."
            ));
        }

        serviceRepository.delete(service);
        return ResponseEntity.ok(Map.of("message", "Service supprimé"));
    }
}
