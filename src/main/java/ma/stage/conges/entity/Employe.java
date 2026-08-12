package ma.stage.conges.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import ma.stage.conges.enums.RoleUtilisateur;
import ma.stage.conges.enums.StatutCompte;

@Entity
@Table(name = "employe")
public class Employe {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true, nullable = false)
    private String matricule;

    @Column(nullable = false)
    private String nom;

    @Column(nullable = false)
    private String prenom;

    // Nom/prénom en écriture arabe, saisis manuellement par le RH (facultatif).
    // Utilisés uniquement pour la génération des documents officiels destinés
    // à l'employé (voir documentGenerator.js) : une transcription automatique
    // français -> arabe d'un nom propre n'est pas fiable, donc pas de
    // "traduction" magique ici — juste un champ optionnel rempli par le RH.
    // Si vide, les documents retombent sur nom/prenom (écriture latine).
    private String nomAr;
    private String prenomAr;

    private String cin;
    private String fonction;
    @ManyToOne
    @JoinColumn(name = "office_id")
    private Office office;
    private String grade;
    private String telephone;

    @Column(unique = true, nullable = false)
    private String email;

    @JsonIgnore
    @Column(nullable = false)
    private String password;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private RoleUtilisateur role;

    @ManyToOne
    @JoinColumn(name = "service_id")
    private Service service;

    private boolean actif = true;

    // Une inscription (self-register) crée le compte en EN_ATTENTE : la personne
    // ne peut pas se connecter tant que le chef de service de son service ne l'a
    // pas explicitement approuvée.
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private StatutCompte statutCompte = StatutCompte.EN_ATTENTE;

    public Employe() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getMatricule() { return matricule; }
    public void setMatricule(String matricule) { this.matricule = matricule; }
    public String getNom() { return nom; }
    public void setNom(String nom) { this.nom = nom; }
    public String getPrenom() { return prenom; }
    public void setPrenom(String prenom) { this.prenom = prenom; }
    public String getNomAr() { return nomAr; }
    public void setNomAr(String nomAr) { this.nomAr = nomAr; }
    public String getPrenomAr() { return prenomAr; }
    public void setPrenomAr(String prenomAr) { this.prenomAr = prenomAr; }
    public String getCin() { return cin; }
    public void setCin(String cin) { this.cin = cin; }
    public String getFonction() { return fonction; }
    public void setFonction(String fonction) { this.fonction = fonction; }
    public Office getOffice() { return office; }
    public void setOffice(Office office) { this.office = office; }
    public String getGrade() { return grade; }
    public void setGrade(String grade) { this.grade = grade; }
    public String getTelephone() { return telephone; }
    public void setTelephone(String telephone) { this.telephone = telephone; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public String getPassword() { return password; }
    public void setPassword(String password) { this.password = password; }
    public RoleUtilisateur getRole() { return role; }
    public void setRole(RoleUtilisateur role) { this.role = role; }
    public Service getService() { return service; }
    public void setService(Service service) { this.service = service; }
    public boolean isActif() { return actif; }
    public void setActif(boolean actif) { this.actif = actif; }
    public StatutCompte getStatutCompte() { return statutCompte; }
    public void setStatutCompte(StatutCompte statutCompte) { this.statutCompte = statutCompte; }
}