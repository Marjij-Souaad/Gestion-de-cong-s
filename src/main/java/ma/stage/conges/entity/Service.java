package ma.stage.conges.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import java.util.List;

@Entity
@Table(name = "service")
public class Service {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String nom;

    // Nom du service en arabe, facultatif — saisi par le RH, utilisé pour la
    // génération des documents officiels destinés à l'employé. Si vide, les
    // documents retombent sur `nom` (écriture latine/française).
    private String nomAr;

    @JsonIgnore
    @OneToMany(mappedBy = "service")
    private List<Employe> employes;

    @JsonIgnore
    @OneToMany(mappedBy = "service")
    private List<Office> offices;

    public Service() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getNom() { return nom; }
    public void setNom(String nom) { this.nom = nom; }
    public String getNomAr() { return nomAr; }
    public void setNomAr(String nomAr) { this.nomAr = nomAr; }
    public List<Employe> getEmployes() { return employes; }
    public void setEmployes(List<Employe> employes) { this.employes = employes; }
    public List<Office> getOffices() { return offices; }
    public void setOffices(List<Office> offices) { this.offices = offices; }
}
