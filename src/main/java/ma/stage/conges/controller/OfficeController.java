package ma.stage.conges.controller;

import lombok.RequiredArgsConstructor;
import ma.stage.conges.entity.Office;
import ma.stage.conges.entity.Service;
import ma.stage.conges.repository.DepServiceRepository;
import ma.stage.conges.repository.OfficeRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/offices")
@RequiredArgsConstructor
public class OfficeController {

    private final OfficeRepository officeRepository;
    private final DepServiceRepository serviceRepository;

    @GetMapping
    public ResponseEntity<List<Office>> listerTous() {
        return ResponseEntity.ok(officeRepository.findAll());
    }

    @GetMapping("/service/{serviceId}")
    public ResponseEntity<List<Office>> listerParService(@PathVariable Long serviceId) {
        return ResponseEntity.ok(officeRepository.findByServiceId(serviceId));
    }

    @PreAuthorize("hasRole('RH')")
    @PostMapping
    public ResponseEntity<?> ajouter(@RequestBody Map<String, Object> body) {
        String nom = (String) body.get("nom");
        Long serviceId = Long.valueOf(String.valueOf(body.get("serviceId")));

        Service service = serviceRepository.findById(serviceId)
            .orElseThrow(() -> new RuntimeException("Service non trouvé"));

        Office office = new Office();
        office.setNom(nom);
        office.setService(service);

        return ResponseEntity.ok(officeRepository.save(office));
    }
}
