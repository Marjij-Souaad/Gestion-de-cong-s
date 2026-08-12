package ma.stage.conges.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "type_conge")
public class TypeConge {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true, nullable = false)
    private String code;

    @Column(nullable = false)
    private String libelle;

    private boolean justificatifObligatoire = false;
    private boolean deduireSolde = true;
    private Integer dureeMax;
    private boolean actif = true;

    public TypeConge() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getCode() { return code; }
    public void setCode(String code) { this.code = code; }
    public String getLibelle() { return libelle; }
    public void setLibelle(String libelle) { this.libelle = libelle; }
    public boolean isJustificatifObligatoire() { return justificatifObligatoire; }
    public void setJustificatifObligatoire(boolean justificatifObligatoire) { this.justificatifObligatoire = justificatifObligatoire; }
    public boolean isDeduireSolde() { return deduireSolde; }
    public void setDeduireSolde(boolean deduireSolde) { this.deduireSolde = deduireSolde; }
    public Integer getDureeMax() { return dureeMax; }
    public void setDureeMax(Integer dureeMax) { this.dureeMax = dureeMax; }
    public boolean isActif() { return actif; }
    public void setActif(boolean actif) { this.actif = actif; }
}