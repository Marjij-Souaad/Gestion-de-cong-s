package ma.stage.conges.controller;

import lombok.RequiredArgsConstructor;
import ma.stage.conges.entity.Employe;
import ma.stage.conges.entity.Office;
import ma.stage.conges.enums.StatutCompte;
import ma.stage.conges.repository.DepServiceRepository;
import ma.stage.conges.repository.EmployeRepository;
import ma.stage.conges.repository.OfficeRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/employes")
@RequiredArgsConstructor
public class EmployeController {

    private final EmployeRepository employeRepository;
    private final OfficeRepository officeRepository;
    private final DepServiceRepository serviceRepository;
    private final PasswordEncoder passwordEncoder;

    @GetMapping
    public ResponseEntity<List<Employe>> listerTous() {
        return ResponseEntity.ok(employeRepository.findAll());
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getParId(@PathVariable Long id) {
        return employeRepository.findById(id)
            .<ResponseEntity<?>>map(ResponseEntity::ok)
            .orElse(ResponseEntity.status(404).body(Map.of("message", "Employé non trouvé")));
    }

    @GetMapping("/service/{serviceId}")
    public ResponseEntity<List<Employe>> listerParService(@PathVariable Long serviceId) {
        return ResponseEntity.ok(employeRepository.findByServiceId(serviceId));
    }

    // Comptes en attente de validation pour un service donné (vue du chef de service)
    @GetMapping("/service/{serviceId}/en-attente")
    public ResponseEntity<List<Employe>> listerEnAttenteParService(@PathVariable Long serviceId) {
        return ResponseEntity.ok(
            employeRepository.findByServiceIdAndStatutCompte(serviceId, StatutCompte.EN_ATTENTE)
        );
    }

    // Toutes les demandes de compte en attente, tous services confondus (vue RH)
    @GetMapping("/en-attente")
    public ResponseEntity<List<Employe>> listerToutesEnAttente() {
        return ResponseEntity.ok(
            employeRepository.findAll().stream()
                .filter(e -> e.getStatutCompte() == StatutCompte.EN_ATTENTE)
                .toList()
        );
    }

    // Mise à jour de ses propres informations (téléphone, fonction, bureau).
    // Volontairement limité : nom, prénom, email, matricule, rôle et service ne
    // sont pas modifiables ici, pour éviter qu'un employé change son propre rôle.
    @PutMapping("/{id}/mot-de-passe")
    public ResponseEntity<?> changerMotDePasse(@PathVariable Long id, @RequestBody Map<String, Object> body) {
        Employe employe = employeRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Employé non trouvé"));

        String ancien = String.valueOf(body.get("ancienMotDePasse"));
        String nouveau = String.valueOf(body.get("nouveauMotDePasse"));

        if (!passwordEncoder.matches(ancien, employe.getPassword())) {
            return ResponseEntity.badRequest().body(Map.of("message", "Ancien mot de passe incorrect"));
        }
        if (nouveau == null || nouveau.length() < 8) {
            return ResponseEntity.badRequest().body(Map.of("message", "Le nouveau mot de passe doit contenir au moins 8 caractères"));
        }

        employe.setPassword(passwordEncoder.encode(nouveau));
        employeRepository.save(employe);
        return ResponseEntity.ok(Map.of("message", "Mot de passe modifié avec succès"));
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> mettreAJour(@PathVariable Long id, @RequestBody Map<String, Object> body) {
        Employe employe = employeRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Employé non trouvé"));

        if (body.get("telephone") != null) {
            employe.setTelephone(body.get("telephone").toString());
        }
        if (body.get("fonction") != null) {
            employe.setFonction(body.get("fonction").toString());
        }
        if (body.get("grade") != null) {
            employe.setGrade(body.get("grade").toString());
        }
        if (body.containsKey("officeId")) {
            if (body.get("officeId") == null) {
                employe.setOffice(null);
            } else {
                Office office = officeRepository.findById(Long.valueOf(body.get("officeId").toString()))
                    .orElseThrow(() -> new RuntimeException("Bureau non trouvé"));
                employe.setOffice(office);
            }
        }

        return ResponseEntity.ok(employeRepository.save(employe));
    }

    // Mise à jour COMPLÈTE d'un employé par le RH (nom, prénom, email, rôle,
    // service, bureau, téléphone, fonction, grade, actif). Contrairement à
    // PUT /{id} (self-service), cette route permet de changer le rôle et le
    // service — elle n'est donc affichée côté frontend que dans l'espace RH.
    @PreAuthorize("hasRole('RH')")
    @PutMapping("/{id}/admin")
    public ResponseEntity<?> mettreAJourParRH(@PathVariable Long id, @RequestBody Map<String, Object> body) {
        Employe employe = employeRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Employé non trouvé"));

        if (body.get("nom") != null) employe.setNom(body.get("nom").toString());
        if (body.get("prenom") != null) employe.setPrenom(body.get("prenom").toString());
        if (body.containsKey("nomAr")) {
            Object v = body.get("nomAr");
            employe.setNomAr(v == null || v.toString().isBlank() ? null : v.toString());
        }
        if (body.containsKey("prenomAr")) {
            Object v = body.get("prenomAr");
            employe.setPrenomAr(v == null || v.toString().isBlank() ? null : v.toString());
        }

        if (body.get("email") != null) {
            String nouvelEmail = body.get("email").toString();
            if (!nouvelEmail.equals(employe.getEmail())
                && employeRepository.existsByEmail(nouvelEmail)) {
                return ResponseEntity.badRequest().body(Map.of("message", "Cet email est déjà utilisé"));
            }
            employe.setEmail(nouvelEmail);
        }

        if (body.get("telephone") != null) employe.setTelephone(body.get("telephone").toString());
        if (body.get("fonction") != null) employe.setFonction(body.get("fonction").toString());
        if (body.get("grade") != null) employe.setGrade(body.get("grade").toString());

        if (body.get("role") != null) {
            employe.setRole(ma.stage.conges.enums.RoleUtilisateur.valueOf(body.get("role").toString()));
        }

        if (body.get("serviceId") != null) {
            var service = serviceRepository.findById(Long.valueOf(body.get("serviceId").toString()))
                .orElseThrow(() -> new RuntimeException("Service non trouvé"));
            employe.setService(service);
        }

        if (body.containsKey("officeId")) {
            if (body.get("officeId") == null) {
                employe.setOffice(null);
            } else {
                Office office = officeRepository.findById(Long.valueOf(body.get("officeId").toString()))
                    .orElseThrow(() -> new RuntimeException("Bureau non trouvé"));
                employe.setOffice(office);
            }
        }

        if (body.get("actif") != null) {
            employe.setActif(Boolean.parseBoolean(body.get("actif").toString()));
        }

        return ResponseEntity.ok(employeRepository.save(employe));
    }

    @PreAuthorize("hasAnyRole('CHEF_SERVICE','RH')")
    @PutMapping("/{id}/approuver")
    public ResponseEntity<?> approuver(@PathVariable Long id) {
        Employe employe = employeRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Employé non trouvé"));
        employe.setStatutCompte(StatutCompte.APPROUVE);
        return ResponseEntity.ok(employeRepository.save(employe));
    }

    @PreAuthorize("hasAnyRole('CHEF_SERVICE','RH')")
    @PutMapping("/{id}/refuser")
    public ResponseEntity<?> refuser(@PathVariable Long id) {
        Employe employe = employeRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Employé non trouvé"));
        employe.setStatutCompte(StatutCompte.REFUSE);
        return ResponseEntity.ok(employeRepository.save(employe));
    }
}
