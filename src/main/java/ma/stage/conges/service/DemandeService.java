package ma.stage.conges.service;

import lombok.RequiredArgsConstructor;
import ma.stage.conges.entity.Demande;
import ma.stage.conges.entity.Employe;
import ma.stage.conges.entity.JourFerie;
import ma.stage.conges.entity.TypeConge;
import ma.stage.conges.enums.StatutDemande;
import ma.stage.conges.repository.DemandeRepository;
import ma.stage.conges.repository.EmployeRepository;
import ma.stage.conges.repository.JourFerieRepository;
import ma.stage.conges.repository.TypeCongeRepository;
import org.springframework.stereotype.Service;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
public class DemandeService {

    private final DemandeRepository demandeRepository;
    private final EmployeRepository employeRepository;
    private final TypeCongeRepository typeCongeRepository;
    private final SoldeService soldeService;
    private final NotificationService notificationService;
    private final JourFerieRepository jourFerieRepository;
    private final HistoriqueService historiqueService;

    public int calculerJoursOuvres(LocalDate debut, LocalDate fin) {
        // Récupère les jours fériés actifs qui chevauchent la période demandée,
        // puis déplie chacun (fêtes d'un ou plusieurs jours, ex : Aïd = 2 jours)
        // en une liste de dates individuelles à exclure.
        List<JourFerie> joursFeries = jourFerieRepository.findAll().stream()
            .filter(JourFerie::isActif)
            .filter(jf -> !jf.getDate().isAfter(fin) && !jf.getDateFinEffective().isBefore(debut))
            .toList();

        List<LocalDate> datesFeries = joursFeries.stream()
            .flatMap(jf -> jf.getDate().datesUntil(jf.getDateFinEffective().plusDays(1)))
            .toList();

        return (int) debut.datesUntil(fin.plusDays(1))
            .filter(d -> d.getDayOfWeek() != DayOfWeek.SATURDAY
                      && d.getDayOfWeek() != DayOfWeek.SUNDAY
                      && !datesFeries.contains(d))
            .count();
    }

    public Demande creer(Long employeId, Long typeCongeId,
                         LocalDate debut, LocalDate fin,
                         String motif, Long remplacantId) {

        Employe employe = employeRepository.findById(employeId)
            .orElseThrow(() -> new RuntimeException("Employé non trouvé"));

        TypeConge typeConge = typeCongeRepository.findById(typeCongeId)
            .orElseThrow(() -> new RuntimeException("Type congé non trouvé"));

        Employe remplacant = null;
        if (remplacantId != null) {
            remplacant = employeRepository.findById(remplacantId)
                .orElseThrow(() -> new RuntimeException("Remplaçant non trouvé"));
        }

        int nbJours = calculerJoursOuvres(debut, fin);

        if (typeConge.isDeduireSolde()) {
            if (!soldeService.soldeDisponible(employeId, nbJours)) {
                throw new RuntimeException("Solde insuffisant");
            }
        }

        boolean chevauchement = demandeRepository
            .existsByEmployeIdAndStatutInAndDateDebutLessThanEqualAndDateFinGreaterThanEqual(
                employeId,
                List.of(StatutDemande.APPROUVEE,
                        StatutDemande.EN_ATTENTE_CHEF,
                        StatutDemande.EN_ATTENTE_RH),
                fin, debut
            );
        if (chevauchement) {
            throw new RuntimeException("Chevauchement avec une autre demande");
        }

        Demande demande = Demande.builder()
            .employe(employe)
            .typeConge(typeConge)
            .dateDebut(debut)
            .dateFin(fin)
            .nbJours(nbJours)
            .motif(motif)
            .remplacant(remplacant)
            .statut(StatutDemande.EN_ATTENTE_CHEF)
            .build();

        Demande saved = demandeRepository.save(demande);
        historiqueService.enregistrer(saved, employeId, "CREATION", "Demande créée");
        notificationService.notifierDemandeCreee(saved);
        return saved;
    }

    public Demande validerChef(Long demandeId, boolean approuve,
                               String commentaire, Long acteurId) {
        Demande demande = demandeRepository.findById(demandeId)
            .orElseThrow(() -> new RuntimeException("Demande non trouvée"));

        if (demande.getStatut() != StatutDemande.EN_ATTENTE_CHEF) {
            throw new RuntimeException("Statut invalide");
        }

        demande.setStatut(approuve ? StatutDemande.EN_ATTENTE_RH : StatutDemande.REFUSEE);
        Demande saved = demandeRepository.save(demande);
        historiqueService.enregistrer(saved, acteurId,
            approuve ? "APPROUVEE_CHEF" : "REFUSEE_CHEF", commentaire);
        if (approuve) {
            notificationService.notifierApprouveeChef(saved);
        } else {
            notificationService.notifierRefusee(saved);
        }
        return saved;
    }

    public Demande validerRH(Long demandeId, boolean approuve,
                             String commentaire, Long acteurId) {
        Demande demande = demandeRepository.findById(demandeId)
            .orElseThrow(() -> new RuntimeException("Demande non trouvée"));

        if (demande.getStatut() != StatutDemande.EN_ATTENTE_RH) {
            throw new RuntimeException("Statut invalide");
        }

        demande.setStatut(approuve ? StatutDemande.APPROUVEE : StatutDemande.REFUSEE);

        if (approuve) {
            soldeService.deduireSolde(demande);
        }

        Demande saved = demandeRepository.save(demande);
        historiqueService.enregistrer(saved, acteurId,
            approuve ? "APPROUVEE_RH" : "REFUSEE_RH", commentaire);
        if (approuve) {
            notificationService.notifierApprouveeRH(saved);
        } else {
            notificationService.notifierRefusee(saved);
        }
        return saved;
    }

    public Demande annuler(Long demandeId, Long employeId) {
        Demande demande = demandeRepository.findById(demandeId)
            .orElseThrow(() -> new RuntimeException("Demande non trouvée"));

        if (demande.getStatut() != StatutDemande.BROUILLON
            && demande.getStatut() != StatutDemande.EN_ATTENTE_CHEF) {
            throw new RuntimeException("Impossible d'annuler");
        }

        demande.setStatut(StatutDemande.ANNULEE);
        Demande saved = demandeRepository.save(demande);
        historiqueService.enregistrer(saved, employeId, "ANNULEE", "Demande annulée");
        return saved;
    }

    public List<Demande> listerParEmploye(Long employeId) {
        return demandeRepository.findByEmployeId(employeId);
    }

    public List<Demande> listerParService(Long serviceId) {
        return demandeRepository.findByEmployeServiceId(serviceId);
    }

    public List<Demande> listerToutes() {
        return demandeRepository.findAll();
    }

    public List<Demande> listerParStatut(StatutDemande statut) {
        return demandeRepository.findByStatut(statut);
    }
}