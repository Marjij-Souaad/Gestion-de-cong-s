package ma.stage.conges.entity;

import jakarta.persistence.*;
import ma.stage.conges.enums.TypeJourFerie;

import java.time.LocalDate;

@Entity
@Table(name = "jour_ferie")
public class JourFerie {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private LocalDate date;

    // Pour les fêtes sur plusieurs jours (ex : Aïd Al-Adha = 2 jours).
    // Si nulle, on considère que la fête ne dure qu'un seul jour (= date).
    private LocalDate dateFin;

    @Column(nullable = false)
    private String libelle;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private TypeJourFerie type = TypeJourFerie.NATIONAL;

    // true = fête à date fixe, recréée automatiquement chaque année (ex : 1er janvier)
    // false = fête religieuse, dont la date exacte doit être saisie manuellement
    // chaque année par le RH après l'annonce officielle (ex : Aïd Al-Fitr)
    private boolean recurrent = false;

    private boolean actif = true;

    public JourFerie() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public LocalDate getDate() { return date; }
    public void setDate(LocalDate date) { this.date = date; }
    public LocalDate getDateFin() { return dateFin; }
    public void setDateFin(LocalDate dateFin) { this.dateFin = dateFin; }
    public String getLibelle() { return libelle; }
    public void setLibelle(String libelle) { this.libelle = libelle; }
    public TypeJourFerie getType() { return type; }
    public void setType(TypeJourFerie type) { this.type = type; }
    public boolean isRecurrent() { return recurrent; }
    public void setRecurrent(boolean recurrent) { this.recurrent = recurrent; }
    public boolean isActif() { return actif; }
    public void setActif(boolean actif) { this.actif = actif; }

    // Renvoie la date de fin effective (= date de début si la fête ne dure qu'un jour)
    @Transient
    public LocalDate getDateFinEffective() {
        return dateFin != null ? dateFin : date;
    }
}
