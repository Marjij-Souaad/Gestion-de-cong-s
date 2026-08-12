package ma.stage.conges.service;

import lombok.RequiredArgsConstructor;
import ma.stage.conges.entity.Demande;
import ma.stage.conges.entity.Employe;
import ma.stage.conges.entity.Historique;
import ma.stage.conges.repository.EmployeRepository;
import ma.stage.conges.repository.HistoriqueRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class HistoriqueService {

    private final HistoriqueRepository historiqueRepository;
    private final EmployeRepository employeRepository;

  public Historique enregistrer(Demande demande, Long acteurId, String action, String commentaire) {
    try {
        Employe acteur = employeRepository.findById(acteurId)
            .orElseThrow(() -> new RuntimeException("Acteur non trouvé : " + acteurId));

        Historique historique = new Historique();
        historique.setDemande(demande);
        historique.setActeur(acteur);
        historique.setAction(action);
        historique.setCommentaire(commentaire);
        Historique saved = historiqueRepository.save(historique);
        System.out.println("Historique sauvegardé : " + saved.getId());
        return saved;
    } catch (Exception e) {
        System.err.println("Erreur historique : " + e.getMessage());
        e.printStackTrace();
        return null;
    }
}

    public List<Historique> getHistoriqueDemande(Long demandeId) {
        return historiqueRepository.findByDemandeIdOrderByDateActionAsc(demandeId);
    }
}