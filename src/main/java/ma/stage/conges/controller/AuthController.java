package ma.stage.conges.controller;

import lombok.RequiredArgsConstructor;
import ma.stage.conges.config.JwtUtil;
import ma.stage.conges.dto.RegisterRequest;
import ma.stage.conges.entity.Employe;
import ma.stage.conges.entity.Office;
import ma.stage.conges.entity.Service;
import ma.stage.conges.entity.SoldeConge;
import ma.stage.conges.enums.RoleUtilisateur;
import ma.stage.conges.enums.StatutCompte;
import ma.stage.conges.repository.DepServiceRepository;
import ma.stage.conges.repository.EmployeRepository;
import ma.stage.conges.repository.OfficeRepository;
import ma.stage.conges.repository.SoldeCongeRepository;
import ma.stage.conges.service.PasswordResetService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthenticationManager authenticationManager;
    private final JwtUtil jwtUtil;
    private final EmployeRepository employeRepository;
    private final DepServiceRepository serviceRepository;
    private final OfficeRepository officeRepository;
    private final SoldeCongeRepository soldeCongeRepository;
    private final PasswordEncoder passwordEncoder;
    private final PasswordResetService passwordResetService;

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> request) {
        String email = request.get("email");
        String telephone = request.get("telephone");
        String password = request.get("password");

        Employe employe = null;

        if (email != null && !email.trim().isEmpty()) {
            employe = employeRepository.findByEmail(email.trim()).orElse(null);
        }

        if (employe == null && telephone != null && !telephone.trim().isEmpty()) {
            employe = employeRepository.findByTelephone(telephone.trim()).orElse(null);
        }

        if (employe == null) {
            return ResponseEntity.status(404).body(Map.of(
                "message", "Employé non trouvé"
            ));
        }

        if (employe.getStatutCompte() == StatutCompte.EN_ATTENTE) {
            return ResponseEntity.status(403).body(Map.of(
                "message", "Votre compte est en attente de validation par votre chef de service."
            ));
        }

        if (employe.getStatutCompte() == StatutCompte.REFUSE) {
            return ResponseEntity.status(403).body(Map.of(
                "message", "Votre demande de compte a été refusée. Contactez votre chef de service."
            ));
        }

        authenticationManager.authenticate(
            new UsernamePasswordAuthenticationToken(employe.getEmail(), password)
        );

        String token = jwtUtil.generateToken(employe.getEmail(), employe.getRole().name());

        Map<String, Object> response = new HashMap<>();
        response.put("token", token);
        response.put("role", employe.getRole().name());
        response.put("nom", employe.getNom());
        response.put("prenom", employe.getPrenom());
        response.put("id", employe.getId());
        response.put("email", employe.getEmail());
        response.put("matricule", employe.getMatricule() != null ? employe.getMatricule() : "");
        response.put("grade", employe.getGrade() != null ? employe.getGrade() : "");
        response.put("telephone", employe.getTelephone() != null ? employe.getTelephone() : "");
        response.put("officeId", employe.getOffice() != null ? employe.getOffice().getId() : null);
        response.put("bureau", employe.getOffice() != null ? employe.getOffice().getNom() : "");
        response.put("serviceId", employe.getService() != null ? employe.getService().getId() : null);
        response.put("serviceNom", employe.getService() != null ? employe.getService().getNom() : "");
        return ResponseEntity.ok(response);
    }

    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody RegisterRequest request) {

        if (employeRepository.existsByEmail(request.getEmail())) {
            return ResponseEntity.badRequest().body(Map.of(
                "message", "Email déjà utilisé"
            ));
        }

        Service service = serviceRepository.findById(request.getServiceId())
            .orElseThrow(() -> new RuntimeException("Service non trouvé"));

        Employe employe = new Employe();
        employe.setNom(request.getNom());
        employe.setPrenom(request.getPrenom());
        employe.setMatricule(request.getMatricule());
        employe.setCin(request.getCin());
        employe.setTelephone(request.getTelephone());
        employe.setEmail(request.getEmail());
        employe.setPassword(passwordEncoder.encode(request.getPassword()));
        employe.setFonction(request.getFonction());
        if (request.getOfficeId() != null) {
            Office office = officeRepository.findById(request.getOfficeId())
                .orElseThrow(() -> new RuntimeException("Bureau non trouvé"));
            employe.setOffice(office);
        }
        employe.setRole(RoleUtilisateur.valueOf(request.getRole()));
        employe.setService(service);
        employe.setActif(true);
        employe.setStatutCompte(StatutCompte.EN_ATTENTE);

        Employe saved = employeRepository.save(employe);

        SoldeConge solde = new SoldeConge();
        solde.setEmploye(saved);
        solde.setAnnee(LocalDate.now().getYear());
        solde.setSoldeTotal(22);
        solde.setConsomme(0);
        soldeCongeRepository.save(solde);

        return ResponseEntity.ok(Map.of(
            "message", "Votre demande de compte a été envoyée. Vous pourrez vous connecter dès qu'elle sera validée par le chef de service.",
            "email", saved.getEmail(),
            "role", saved.getRole()
        ));
    }

    @PostMapping("/mot-de-passe-oublie")
    public ResponseEntity<?> demanderReinitialisation(@RequestBody Map<String, String> request) {
        String identifiant = request.get("email") != null ? request.get("email") : request.get("telephone");
        try {
            passwordResetService.demanderCode(identifiant);
            return ResponseEntity.ok(Map.of("message", "Un code de vérification a été envoyé."));
        } catch (RuntimeException e) {
            return ResponseEntity.status(404).body(Map.of("message", e.getMessage()));
        }
    }

    @PostMapping("/mot-de-passe-oublie/verifier")
    public ResponseEntity<?> verifierCodeReinitialisation(@RequestBody Map<String, String> request) {
        try {
            passwordResetService.verifierCode(request.get("identifiant"), request.get("code"));
            return ResponseEntity.ok(Map.of("message", "Code valide."));
        } catch (RuntimeException e) {
            return ResponseEntity.status(400).body(Map.of("message", e.getMessage()));
        }
    }

    @PostMapping("/mot-de-passe-oublie/reinitialiser")
    public ResponseEntity<?> reinitialiserMotDePasse(@RequestBody Map<String, String> request) {
        try {
            passwordResetService.reinitialiser(
                request.get("identifiant"),
                request.get("code"),
                request.get("nouveauMotDePasse")
            );
            return ResponseEntity.ok(Map.of("message", "Mot de passe réinitialisé avec succès."));
        } catch (RuntimeException e) {
            return ResponseEntity.status(400).body(Map.of("message", e.getMessage()));
        }
    }

    @GetMapping("/test")
    public ResponseEntity<?> test() {
        BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();
        String hash = encoder.encode("password123");
        return ResponseEntity.ok(Map.of("hash", hash));
    }
}