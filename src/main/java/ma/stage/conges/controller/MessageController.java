package ma.stage.conges.controller;

import lombok.RequiredArgsConstructor;
import ma.stage.conges.entity.Message;
import ma.stage.conges.service.MessageFileService;
import ma.stage.conges.service.MessageService;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/messages")
@RequiredArgsConstructor
public class MessageController {

    private final MessageService messageService;
    private final MessageFileService messageFileService;

    @PostMapping
    public ResponseEntity<Message> envoyer(@RequestBody Map<String, Object> request) {
        Long expediteurId = Long.valueOf(request.get("expediteurId").toString());
        Long destinataireId = Long.valueOf(request.get("destinataireId").toString());
        String contenu = request.get("contenu").toString();
        return ResponseEntity.ok(messageService.envoyer(expediteurId, destinataireId, contenu));
    }

    @PostMapping(value = "/piece-jointe", consumes = "multipart/form-data")
    public ResponseEntity<?> envoyerAvecPieceJointe(
            @RequestParam("expediteurId") Long expediteurId,
            @RequestParam("destinataireId") Long destinataireId,
            @RequestParam(value = "contenu", required = false) String contenu,
            @RequestParam("fichier") MultipartFile fichier) {
        try {
            Message message = messageService.envoyerAvecPieceJointe(expediteurId, destinataireId, contenu, fichier);
            return ResponseEntity.ok(message);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", "Erreur : " + e.getMessage()));
        }
    }

    // Téléchargement/affichage d'une pièce jointe de message
    @GetMapping("/pieces-jointes/{nomFichier}")
    public ResponseEntity<Resource> telechargerPieceJointe(@PathVariable String nomFichier) {
        try {
            Path fichier = messageFileService.resoudre(nomFichier);
            Resource resource = new UrlResource(fichier.toUri());
            if (!resource.exists() || !resource.isReadable()) {
                return ResponseEntity.notFound().build();
            }
            String contentType = Files.probeContentType(fichier);
            return ResponseEntity.ok()
                .contentType(contentType != null ? MediaType.parseMediaType(contentType) : MediaType.APPLICATION_OCTET_STREAM)
                .header(HttpHeaders.CONTENT_DISPOSITION, "inline; filename=\"" + nomFichier + "\"")
                .body(resource);
        } catch (IOException e) {
            return ResponseEntity.notFound().build();
        }
    }

    @GetMapping("/recus/{employeId}")
    public ResponseEntity<List<Message>> getMessagesRecus(@PathVariable Long employeId) {
        return ResponseEntity.ok(messageService.getMessagesRecus(employeId));
    }

    @GetMapping("/envoyes/{employeId}")
    public ResponseEntity<List<Message>> getMessagesEnvoyes(@PathVariable Long employeId) {
        return ResponseEntity.ok(messageService.getMessagesEnvoyes(employeId));
    }

    @GetMapping("/conversation/{employeId1}/{employeId2}")
    public ResponseEntity<List<Message>> getConversation(
            @PathVariable Long employeId1,
            @PathVariable Long employeId2) {
        return ResponseEntity.ok(messageService.getConversation(employeId1, employeId2));
    }

    @PutMapping("/{id}/lu")
    public ResponseEntity<Message> marquerLu(@PathVariable Long id) {
        return ResponseEntity.ok(messageService.marquerLu(id));
    }

    @GetMapping("/non-lus/{employeId}")
    public ResponseEntity<?> getNombreNonLus(@PathVariable Long employeId) {
        return ResponseEntity.ok(Map.of(
            "nonLus", messageService.getNombreNonLus(employeId)
        ));
    }
}
