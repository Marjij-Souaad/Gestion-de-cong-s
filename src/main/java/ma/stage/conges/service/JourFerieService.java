package ma.stage.conges.service;

import lombok.RequiredArgsConstructor;
import ma.stage.conges.entity.JourFerie;
import ma.stage.conges.enums.TypeJourFerie;
import ma.stage.conges.repository.JourFerieRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class JourFerieService {

    private final JourFerieRepository jourFerieRepository;

    // Lister tous les jours fériés
    public List<JourFerie> listerTous() {
        return jourFerieRepository.findAll();
    }

    // Ajouter un jour férié (dateFin facultative, pour les fêtes de plusieurs jours)
    public JourFerie ajouter(LocalDate date, LocalDate dateFin, String libelle,
                              TypeJourFerie type, boolean recurrent) {
        if (jourFerieRepository.existsByDate(date)) {
            throw new RuntimeException("Ce jour férié existe déjà");
        }
        JourFerie jourFerie = new JourFerie();
        jourFerie.setDate(date);
        jourFerie.setDateFin(dateFin);
        jourFerie.setLibelle(libelle);
        jourFerie.setType(type != null ? type : TypeJourFerie.NATIONAL);
        jourFerie.setRecurrent(recurrent);
        jourFerie.setActif(true);
        return jourFerieRepository.save(jourFerie);
    }

    // Générer automatiquement les jours fériés récurrents (nationaux, à date fixe)
    // pour une nouvelle année. Les fêtes religieuses (recurrent = false) ne sont
    // JAMAIS générées automatiquement : le RH doit les saisir manuellement chaque
    // année après l'annonce officielle, car leur date dépend de l'observation lunaire.
    public List<JourFerie> genererPourAnnee(int annee) {
        List<JourFerie> recurrents = jourFerieRepository.findAll()
            .stream()
            .filter(JourFerie::isRecurrent)
            .toList();

        List<JourFerie> nouveaux = new ArrayList<>();

        for (JourFerie jf : recurrents) {
            LocalDate nouvelleDate = jf.getDate().withYear(annee);

            if (!jourFerieRepository.existsByDate(nouvelleDate)) {
                JourFerie nouveau = new JourFerie();
                nouveau.setDate(nouvelleDate);
                nouveau.setDateFin(null);
                nouveau.setLibelle(jf.getLibelle());
                nouveau.setType(jf.getType());
                nouveau.setRecurrent(true);
                nouveau.setActif(true);
                nouveaux.add(jourFerieRepository.save(nouveau));
            }
        }
        return nouveaux;
    }

    // Supprimer un jour férié
    public void supprimer(Long id) {
        jourFerieRepository.deleteById(id);
    }

    // Désactiver un jour férié (utile pour corriger une date religieuse
    // provisoire sans perdre l'historique) sans le supprimer
    public JourFerie desactiver(Long id) {
        JourFerie jf = jourFerieRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Jour férié non trouvé"));
        jf.setActif(false);
        return jourFerieRepository.save(jf);
    }

    // Met à jour la date d'une fête religieuse une fois l'annonce officielle publiée
    public JourFerie mettreAJourDate(Long id, LocalDate nouvelleDate, LocalDate nouvelleDateFin) {
        JourFerie jf = jourFerieRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Jour férié non trouvé"));
        jf.setDate(nouvelleDate);
        jf.setDateFin(nouvelleDateFin);
        return jourFerieRepository.save(jf);
    }

    // Lister les jours fériés actifs qui chevauchent une période donnée
    // (prend en compte les fêtes de plusieurs jours via dateFinEffective)
    public List<JourFerie> listerEntreDates(LocalDate debut, LocalDate fin) {
        return jourFerieRepository.findAll().stream()
            .filter(JourFerie::isActif)
            .filter(jf -> !jf.getDate().isAfter(fin) && !jf.getDateFinEffective().isBefore(debut))
            .toList();
    }
}
