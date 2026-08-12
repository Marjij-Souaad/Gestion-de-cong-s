package ma.stage.conges.controller;

import lombok.RequiredArgsConstructor;
import ma.stage.conges.entity.Message;
import ma.stage.conges.repository.EmployeRepository;
import ma.stage.conges.repository.MessageRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/**
 * Agrège les pièces jointes échangées dans la messagerie sous forme de
 * "documents" consultables/téléchargeables — utilisé par la page "Mes documents".
 */
@RestController
@RequestMapping("/api/documents")
@RequiredArgsConstructor
public class DocumentController {

    private final MessageRepository messageRepository;
    private final EmployeRepository employeRepository;

    @GetMapping("/employe/{employeId}")
    public ResponseEntity<List<Map<String, Object>>> parEmploye(@PathVariable Long employeId) {
        return ResponseEntity.ok(versDocuments(messageRepository.findDocumentsParEmploye(employeId)));
    }

    @GetMapping("/service/{serviceId}")
    public ResponseEntity<List<Map<String, Object>>> parService(@PathVariable Long serviceId) {
        List<Long> idsEmployesService = employeRepository.findByServiceId(serviceId)
            .stream().map(e -> e.getId()).toList();

        List<Message> messages = messageRepository.findByPieceJointeNomIsNotNullOrderByDateEnvoiDesc()
            .stream()
            .filter(m -> idsEmployesService.contains(m.getExpediteur().getId())
                      || idsEmployesService.contains(m.getDestinataire().getId()))
            .toList();

        return ResponseEntity.ok(versDocuments(messages));
    }

    @GetMapping
    public ResponseEntity<List<Map<String, Object>>> tous() {
        return ResponseEntity.ok(versDocuments(messageRepository.findByPieceJointeNomIsNotNullOrderByDateEnvoiDesc()));
    }

    private List<Map<String, Object>> versDocuments(List<Message> messages) {
        return messages.stream().map(m -> {
            Map<String, Object> doc = new LinkedHashMap<>();
            doc.put("id", m.getId());
            doc.put("nom", m.getPieceJointeNom());
            doc.put("url", ServletUriComponentsBuilder.fromCurrentContextPath()
                .path("/api/messages/pieces-jointes/" + m.getPieceJointeChemin())
                .toUriString());
            doc.put("dateEnvoi", m.getDateEnvoi());
            Map<String, Object> expediteur = new LinkedHashMap<>();
            expediteur.put("id", m.getExpediteur().getId());
            expediteur.put("nom", m.getExpediteur().getNom());
            expediteur.put("prenom", m.getExpediteur().getPrenom());
            doc.put("expediteur", expediteur);
            return doc;
        }).toList();
    }
}
