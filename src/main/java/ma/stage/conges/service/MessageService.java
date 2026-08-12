package ma.stage.conges.service;

import lombok.RequiredArgsConstructor;
import ma.stage.conges.entity.Employe;
import ma.stage.conges.entity.Message;
import ma.stage.conges.repository.EmployeRepository;
import ma.stage.conges.repository.MessageRepository;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;

@Service
@RequiredArgsConstructor
public class MessageService {

    private final MessageRepository messageRepository;
    private final EmployeRepository employeRepository;
    private final MessageFileService messageFileService;

    // Envoyer un message
    public Message envoyer(Long expediteurId, Long destinataireId, String contenu) {
        Employe expediteur = employeRepository.findById(expediteurId)
            .orElseThrow(() -> new RuntimeException("Expéditeur non trouvé"));

        Employe destinataire = employeRepository.findById(destinataireId)
            .orElseThrow(() -> new RuntimeException("Destinataire non trouvé"));

        Message message = new Message();
        message.setExpediteur(expediteur);
        message.setDestinataire(destinataire);
        message.setContenu(contenu);
        message.setLu(false);

        return messageRepository.save(message);
    }

    // Envoyer un message avec une pièce jointe (contenu texte facultatif)
    public Message envoyerAvecPieceJointe(Long expediteurId, Long destinataireId, String contenu,
                                           MultipartFile fichier) throws IOException {
        Employe expediteur = employeRepository.findById(expediteurId)
            .orElseThrow(() -> new RuntimeException("Expéditeur non trouvé"));

        Employe destinataire = employeRepository.findById(destinataireId)
            .orElseThrow(() -> new RuntimeException("Destinataire non trouvé"));

        String nomFichier = messageFileService.sauvegarder(fichier);

        Message message = new Message();
        message.setExpediteur(expediteur);
        message.setDestinataire(destinataire);
        message.setContenu(contenu);
        message.setPieceJointeNom(fichier.getOriginalFilename());
        message.setPieceJointeChemin(nomFichier);
        message.setLu(false);

        return messageRepository.save(message);
    }

    // Voir les messages reçus
    public List<Message> getMessagesRecus(Long employeId) {
        return messageRepository.findByDestinataireIdOrderByDateEnvoiDesc(employeId);
    }

    // Voir les messages envoyés
    public List<Message> getMessagesEnvoyes(Long employeId) {
        return messageRepository.findByExpediteurIdOrderByDateEnvoiDesc(employeId);
    }

    // Voir la conversation entre deux employés
    public List<Message> getConversation(Long employeId1, Long employeId2) {
        return messageRepository
            .findByExpediteurIdAndDestinataireIdOrExpediteurIdAndDestinataireIdOrderByDateEnvoiAsc(
                employeId1, employeId2,
                employeId2, employeId1
            );
    }

    // Marquer un message comme lu
    public Message marquerLu(Long messageId) {
        Message message = messageRepository.findById(messageId)
            .orElseThrow(() -> new RuntimeException("Message non trouvé"));
        message.setLu(true);
        return messageRepository.save(message);
    }

    // Compter les messages non lus
    public long getNombreNonLus(Long employeId) {
        return messageRepository.countByDestinataireIdAndLuFalse(employeId);
    }
}