package ma.stage.conges.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.persistence.*;
import org.hibernate.annotations.CreationTimestamp;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

import java.time.LocalDateTime;
import java.util.LinkedHashMap;
import java.util.Map;

@Entity
@Table(name = "message")
public class Message {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "expediteur_id", nullable = false)
    private Employe expediteur;

    @ManyToOne
    @JoinColumn(name = "destinataire_id", nullable = false)
    private Employe destinataire;

    @Column(columnDefinition = "TEXT")
    private String contenu;

    // Nom d'origine du fichier (ex: "photo.png"), tel qu'envoyé par l'utilisateur
    @JsonIgnore
    private String pieceJointeNom;

    // Nom unique du fichier réellement stocké sur le disque (évite les collisions)
    @JsonIgnore
    private String pieceJointeChemin;

    private boolean lu = false;

    @CreationTimestamp
    private LocalDateTime dateEnvoi;

    public Message() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Employe getExpediteur() { return expediteur; }
    public void setExpediteur(Employe expediteur) { this.expediteur = expediteur; }
    public Employe getDestinataire() { return destinataire; }
    public void setDestinataire(Employe destinataire) { this.destinataire = destinataire; }
    public String getContenu() { return contenu; }
    public void setContenu(String contenu) { this.contenu = contenu; }
    public String getPieceJointeNom() { return pieceJointeNom; }
    public void setPieceJointeNom(String pieceJointeNom) { this.pieceJointeNom = pieceJointeNom; }
    public String getPieceJointeChemin() { return pieceJointeChemin; }
    public void setPieceJointeChemin(String pieceJointeChemin) { this.pieceJointeChemin = pieceJointeChemin; }
    public boolean isLu() { return lu; }
    public void setLu(boolean lu) { this.lu = lu; }
    public LocalDateTime getDateEnvoi() { return dateEnvoi; }

    // Sérialisé en JSON sous forme d'objet { nom, url } — c'est ce que le frontend
    // attend (voir MessageAttachment.jsx). Vaut null s'il n'y a pas de pièce jointe.
    @JsonProperty("pieceJointe")
    public Map<String, String> getPieceJointeJson() {
        if (pieceJointeNom == null || pieceJointeChemin == null) return null;
        Map<String, String> pj = new LinkedHashMap<>();
        pj.put("nom", pieceJointeNom);
        pj.put("url", ServletUriComponentsBuilder.fromCurrentContextPath()
            .path("/api/messages/pieces-jointes/" + pieceJointeChemin)
            .toUriString());
        return pj;
    }
}
