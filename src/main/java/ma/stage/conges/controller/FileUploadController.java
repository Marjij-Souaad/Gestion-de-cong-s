package ma.stage.conges.controller;

import lombok.RequiredArgsConstructor;
import ma.stage.conges.entity.Demande;
import ma.stage.conges.repository.DemandeRepository;
import ma.stage.conges.service.FileUploadService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.Map;

@RestController
@RequestMapping("/api/fichiers")
@RequiredArgsConstructor
public class FileUploadController {

    private final FileUploadService fileUploadService;
    private final DemandeRepository demandeRepository;

    @PostMapping("/upload/{demandeId}")
    public ResponseEntity<?> uploadJustificatif(
            @PathVariable Long demandeId,
            @RequestParam("fichier") MultipartFile fichier) {
        try {
            System.out.println("Upload reçu - fichier: " + fichier.getOriginalFilename());
            System.out.println("Type: " + fichier.getContentType());
            System.out.println("Taille: " + fichier.getSize());

            Demande demande = demandeRepository.findById(demandeId)
                .orElseThrow(() -> new RuntimeException("Demande non trouvée"));

            String nomFichier = fileUploadService.sauvegarder(fichier);
            demande.setJustificatif(nomFichier);
            demandeRepository.save(demande);

            return ResponseEntity.ok(Map.of(
                "message", "Justificatif uploadé avec succès",
                "fichier", nomFichier
            ));
        } catch (Exception e) {
            System.err.println("Erreur upload: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.badRequest().body(Map.of(
                "message", "Erreur : " + e.getMessage()
            ));
        }
    }

    @DeleteMapping("/supprimer/{demandeId}")
    public ResponseEntity<?> supprimerJustificatif(@PathVariable Long demandeId) {
        try {
            Demande demande = demandeRepository.findById(demandeId)
                .orElseThrow(() -> new RuntimeException("Demande non trouvée"));

            if (demande.getJustificatif() != null) {
                fileUploadService.supprimer(demande.getJustificatif());
                demande.setJustificatif(null);
                demandeRepository.save(demande);
            }

            return ResponseEntity.ok(Map.of(
                "message", "Justificatif supprimé avec succès"
            ));
        } catch (IOException e) {
            return ResponseEntity.badRequest().body(Map.of(
                "message", "Erreur lors de la suppression : " + e.getMessage()
            ));
        }
    }
}