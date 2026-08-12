package ma.stage.conges.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.List;
import java.util.UUID;

@Service
public class FileUploadService {

    @Value("${app.upload.dir:uploads/justificatifs}")
    private String uploadDir;

    private final List<String> typesAutorises = List.of(
        "application/pdf",
        "image/jpeg",
        "image/png"
    );

    public String sauvegarder(MultipartFile fichier) throws IOException {
        // Vérifier le type
        if (!typesAutorises.contains(fichier.getContentType())) {
            throw new RuntimeException("Type de fichier non autorisé. PDF, JPG et PNG seulement.");
        }

        // Vérifier la taille (5MB max)
        if (fichier.getSize() > 5 * 1024 * 1024) {
            throw new RuntimeException("Fichier trop volumineux. Maximum 5MB.");
        }

        // Créer le dossier si nécessaire
        Path dossier = Paths.get(uploadDir);
        if (!Files.exists(dossier)) {
            Files.createDirectories(dossier);
        }

        // Générer un nom unique
        String extension = fichier.getOriginalFilename()
            .substring(fichier.getOriginalFilename().lastIndexOf("."));
        String nomFichier = UUID.randomUUID().toString() + extension;

        // Sauvegarder
        Path destination = dossier.resolve(nomFichier);
        Files.copy(fichier.getInputStream(), destination);

        return nomFichier;
    }

    public void supprimer(String nomFichier) throws IOException {
        Path fichier = Paths.get(uploadDir, nomFichier);
        Files.deleteIfExists(fichier);
    }
}
