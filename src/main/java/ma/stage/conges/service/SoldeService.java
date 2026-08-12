package ma.stage.conges.service;

import lombok.RequiredArgsConstructor;
import ma.stage.conges.entity.Demande;
import ma.stage.conges.entity.SoldeConge;
import ma.stage.conges.repository.SoldeCongeRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDate;

@Service
@RequiredArgsConstructor
public class SoldeService {

    private final SoldeCongeRepository soldeCongeRepository;

    public SoldeConge getSolde(Long employeId) {
        int annee = LocalDate.now().getYear();
        return soldeCongeRepository
            .findByEmployeIdAndAnnee(employeId, annee)
            .orElseThrow(() -> new RuntimeException("Solde non trouvé"));
    }

    // Historique des soldes de congés d'un employé, toutes années confondues
    public java.util.List<SoldeConge> getTousLesSoldes(Long employeId) {
        return soldeCongeRepository.findByEmployeIdOrderByAnneeDesc(employeId);
    }

    public boolean soldeDisponible(Long employeId, int nbJours) {
        SoldeConge solde = getSolde(employeId);
        return solde.getRestant() >= nbJours;
    }

    public void deduireSolde(Demande demande) {
        if (demande.getTypeConge().isDeduireSolde()) {
            SoldeConge solde = getSolde(demande.getEmploye().getId());
            solde.setConsomme(solde.getConsomme() + demande.getNbJours());
            soldeCongeRepository.save(solde);
        }
    }

    public void restaurerSolde(Demande demande) {
        if (demande.getTypeConge().isDeduireSolde()) {
            SoldeConge solde = getSolde(demande.getEmploye().getId());
            solde.setConsomme(solde.getConsomme() - demande.getNbJours());
            soldeCongeRepository.save(solde);
        }
    }
}
