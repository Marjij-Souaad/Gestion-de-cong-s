package ma.stage.conges.repository;

import ma.stage.conges.entity.Demande;
import ma.stage.conges.enums.StatutDemande;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface DemandeRepository extends JpaRepository<Demande, Long> {
    
    List<Demande> findByEmployeId(Long employeId);
    
    List<Demande> findByEmployeIdAndStatut(Long employeId, StatutDemande statut);
    
    List<Demande> findByEmployeServiceId(Long serviceId);
    List<Demande> findByStatut(StatutDemande statut);
    long countByStatut(StatutDemande statut);
long countByEmployeServiceId(Long serviceId);
long countByEmployeServiceIdAndStatut(Long serviceId, StatutDemande statut);

    boolean existsByEmployeIdAndStatutInAndDateDebutLessThanEqualAndDateFinGreaterThanEqual(
        Long employeId,
        List<StatutDemande> statuts,
        LocalDate dateFin,
        LocalDate dateDebut
    );
}

