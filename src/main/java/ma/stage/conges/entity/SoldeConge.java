package ma.stage.conges.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;

@Entity
@Table(name = "solde_conge",
       uniqueConstraints = @UniqueConstraint(columnNames = {"employe_id", "annee"}))
public class SoldeConge {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "employe_id", nullable = false)
    private Employe employe;

    @Column(nullable = false)
    private int annee;

    @Column(nullable = false)
    private int soldeTotal = 22;

    @Column(nullable = false)
    private int consomme = 0;

    public SoldeConge() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Employe getEmploye() { return employe; }
    public void setEmploye(Employe employe) { this.employe = employe; }
    public int getAnnee() { return annee; }
    public void setAnnee(int annee) { this.annee = annee; }
    public int getSoldeTotal() { return soldeTotal; }
    public void setSoldeTotal(int soldeTotal) { this.soldeTotal = soldeTotal; }
    public int getConsomme() { return consomme; }
    public void setConsomme(int consomme) { this.consomme = consomme; }
    public int getRestant() { return soldeTotal - consomme; }
}