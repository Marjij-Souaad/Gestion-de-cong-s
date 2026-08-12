package ma.stage.conges.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import ma.stage.conges.enums.StatutDemande;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Entity
@Table(name = "demande")
public class Demande {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "employe_id", nullable = false)
    private Employe employe;

    @ManyToOne
    @JoinColumn(name = "type_conge_id", nullable = false)
    private TypeConge typeConge;

    @Column(nullable = false)
    private LocalDate dateDebut;

    @Column(nullable = false)
    private LocalDate dateFin;

    @Column(nullable = false)
    private int nbJours;

    private String motif;
    private String justificatif;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private StatutDemande statut = StatutDemande.BROUILLON;

    @JsonIgnore
    @OneToMany(mappedBy = "demande", cascade = CascadeType.ALL)
    private List<Historique> historiques;

    @CreationTimestamp
    private LocalDateTime createdAt;

    @UpdateTimestamp
    private LocalDateTime updatedAt;
@ManyToOne
@JoinColumn(name = "remplacant_id")
private Employe remplacant;

public Employe getRemplacant() { return remplacant; }
public void setRemplacant(Employe remplacant) { this.remplacant = remplacant; }
    public Demande() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Employe getEmploye() { return employe; }
    public void setEmploye(Employe employe) { this.employe = employe; }
    public TypeConge getTypeConge() { return typeConge; }
    public void setTypeConge(TypeConge typeConge) { this.typeConge = typeConge; }
    public LocalDate getDateDebut() { return dateDebut; }
    public void setDateDebut(LocalDate dateDebut) { this.dateDebut = dateDebut; }
    public LocalDate getDateFin() { return dateFin; }
    public void setDateFin(LocalDate dateFin) { this.dateFin = dateFin; }
    public int getNbJours() { return nbJours; }
    public void setNbJours(int nbJours) { this.nbJours = nbJours; }
    public String getMotif() { return motif; }
    public void setMotif(String motif) { this.motif = motif; }
    public String getJustificatif() { return justificatif; }
    public void setJustificatif(String justificatif) { this.justificatif = justificatif; }
    public StatutDemande getStatut() { return statut; }
    public void setStatut(StatutDemande statut) { this.statut = statut; }
    public List<Historique> getHistoriques() { return historiques; }
    public void setHistoriques(List<Historique> historiques) { this.historiques = historiques; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }

    public static DemandeBuilder builder() { return new DemandeBuilder(); }

    public static class DemandeBuilder {
        private Employe employe;
        private TypeConge typeConge;
        private LocalDate dateDebut;
        private LocalDate dateFin;
        private int nbJours;
        private String motif;
        private String justificatif;
        private StatutDemande statut = StatutDemande.BROUILLON;
private Employe remplacant;

public DemandeBuilder remplacant(Employe remplacant) { this.remplacant = remplacant; return this; }
        public DemandeBuilder employe(Employe employe) { this.employe = employe; return this; }
        public DemandeBuilder typeConge(TypeConge typeConge) { this.typeConge = typeConge; return this; }
        public DemandeBuilder dateDebut(LocalDate dateDebut) { this.dateDebut = dateDebut; return this; }
        public DemandeBuilder dateFin(LocalDate dateFin) { this.dateFin = dateFin; return this; }
        public DemandeBuilder nbJours(int nbJours) { this.nbJours = nbJours; return this; }
        public DemandeBuilder motif(String motif) { this.motif = motif; return this; }
        public DemandeBuilder justificatif(String justificatif) { this.justificatif = justificatif; return this; }
        public DemandeBuilder statut(StatutDemande statut) { this.statut = statut; return this; }

        public Demande build() {
            Demande d = new Demande();
            d.employe = this.employe;
            d.typeConge = this.typeConge;
            d.dateDebut = this.dateDebut;
            d.dateFin = this.dateFin;
            d.nbJours = this.nbJours;
            d.motif = this.motif;
            d.justificatif = this.justificatif;
            d.statut = this.statut;
            d.remplacant = this.remplacant;
            return d;

        }
    }
}