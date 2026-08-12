package ma.stage.conges.repository;

import ma.stage.conges.entity.Message;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface MessageRepository extends JpaRepository<Message, Long> {
    
    List<Message> findByDestinataireIdOrderByDateEnvoiDesc(Long destinataireId);
    
    List<Message> findByExpediteurIdOrderByDateEnvoiDesc(Long expediteurId);
    
    List<Message> findByExpediteurIdAndDestinataireIdOrExpediteurIdAndDestinataireIdOrderByDateEnvoiAsc(
        Long expediteurId1, Long destinataireId1,
        Long expediteurId2, Long destinataireId2
    );
    
    long countByDestinataireIdAndLuFalse(Long destinataireId);

    // Documents : messages ayant une pièce jointe, envoyés ou reçus par cet employé
    @org.springframework.data.jpa.repository.Query(
        "SELECT m FROM Message m WHERE m.pieceJointeNom IS NOT NULL " +
        "AND (m.expediteur.id = :employeId OR m.destinataire.id = :employeId) " +
        "ORDER BY m.dateEnvoi DESC"
    )
    List<Message> findDocumentsParEmploye(Long employeId);

    List<Message> findByPieceJointeNomIsNotNullOrderByDateEnvoiDesc();
}