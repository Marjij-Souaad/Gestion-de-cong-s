package ma.stage.conges.service;

import lombok.RequiredArgsConstructor;
import ma.stage.conges.entity.Employe;
import ma.stage.conges.entity.PasswordResetCode;
import ma.stage.conges.repository.EmployeRepository;
import ma.stage.conges.repository.PasswordResetCodeRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.security.SecureRandom;
import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
public class PasswordResetService {

    private final EmployeRepository employeRepository;
    private final PasswordResetCodeRepository resetCodeRepository;
    private final PasswordEncoder passwordEncoder;

    private static final int DUREE_VALIDITE_MINUTES = 15;

    private Employe trouverParIdentifiant(String identifiant) {
        if (identifiant != null && identifiant.contains("@")) {
            return employeRepository.findByEmail(identifiant)
                .orElseThrow(() -> new RuntimeException("Aucun compte associé à cet email"));
        }
        return employeRepository.findByTelephone(identifiant)
            .orElseThrow(() -> new RuntimeException("Aucun compte associé à ce téléphone"));
    }

    // Génère un code à 6 chiffres et le "envoie" (affiché dans la console du
    // backend pour l'instant — aucun serveur SMTP/SMS n'est configuré dans ce
    // projet ; brancher un vrai envoi d'email ou de SMS ici en production).
    public void demanderCode(String identifiant) {
        Employe employe = trouverParIdentifiant(identifiant);

        String code = String.format("%06d", new SecureRandom().nextInt(1_000_000));

        PasswordResetCode resetCode = new PasswordResetCode();
        resetCode.setEmploye(employe);
        resetCode.setCode(code);
        resetCode.setDateExpiration(LocalDateTime.now().plusMinutes(DUREE_VALIDITE_MINUTES));
        resetCode.setUtilise(false);
        resetCodeRepository.save(resetCode);

        System.out.println("📧 Code de réinitialisation pour " + employe.getEmail() + " : " + code
            + " (valable " + DUREE_VALIDITE_MINUTES + " minutes)");
    }

    public void verifierCode(String identifiant, String code) {
        Employe employe = trouverParIdentifiant(identifiant);
        PasswordResetCode resetCode = resetCodeRepository
            .findTopByEmployeIdAndCodeAndUtiliseFalseOrderByIdDesc(employe.getId(), code)
            .orElseThrow(() -> new RuntimeException("Code invalide"));

        if (resetCode.getDateExpiration().isBefore(LocalDateTime.now())) {
            throw new RuntimeException("Ce code a expiré, demandez-en un nouveau");
        }
    }

    public void reinitialiser(String identifiant, String code, String nouveauMotDePasse) {
        Employe employe = trouverParIdentifiant(identifiant);
        PasswordResetCode resetCode = resetCodeRepository
            .findTopByEmployeIdAndCodeAndUtiliseFalseOrderByIdDesc(employe.getId(), code)
            .orElseThrow(() -> new RuntimeException("Code invalide"));

        if (resetCode.getDateExpiration().isBefore(LocalDateTime.now())) {
            throw new RuntimeException("Ce code a expiré, demandez-en un nouveau");
        }

        employe.setPassword(passwordEncoder.encode(nouveauMotDePasse));
        employeRepository.save(employe);

        resetCode.setUtilise(true);
        resetCodeRepository.save(resetCode);
    }
}
