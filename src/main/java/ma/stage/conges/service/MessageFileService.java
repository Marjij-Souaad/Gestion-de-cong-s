package ma.stage.conges.service;

import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.List;
import java.util.UUID;

@Service
public class MessageFileService {

    // Dossier relatif au répertoire de lancement du backend (indépendant de
    // app.upload.dir, pour éviter tout souci de chemin Windows codé en dur).
    private final String uploadDir = "uploads/messages";

    private final List<String> typesAutorises = List.of(
        "application/pdf",
        "image/jpeg",
        "image/png",
        "application/msword",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        "application/vnd.ms-excel",
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    );

    private static final long TAILLE_MAX = 10 * 1024 * 1024; // 10 Mo

    public String sauvegarder(MultipartFile fichier) throws IOException {
        if (!typesAutorises.contains(fichier.getContentType())) {
            throw new RuntimeException("Type de fichier non autorisé (PDF, image, Word ou Excel seulement).");
        }
        if (fichier.getSize() > TAILLE_MAX) {
            throw new RuntimeException("Fichier trop volumineux. Maximum 10 Mo.");
        }

        Path dossier = Paths.get(uploadDir);
        if (!Files.exists(dossier)) {
            Files.createDirectories(dossier);
        }

        String nomOriginal = fichier.getOriginalFilename();
        String extension = nomOriginal != null && nomOriginal.contains(".")
            ? nomOriginal.substring(nomOriginal.lastIndexOf("."))
            : "";
        String nomFichier = UUID.randomUUID() + extension;

        Path destination = dossier.resolve(nomFichier);
        Files.copy(fichier.getInputStream(), destination);

        return nomFichier;
    }

    public Path resoudre(String nomFichier) {
        return Paths.get(uploadDir).resolve(nomFichier).normalize();
    }
}
