package ma.stage.conges.repository;

import ma.stage.conges.entity.Historique;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface HistoriqueRepository extends JpaRepository<Historique, Long> {
    List<Historique> findByDemandeIdOrderByDateActionAsc(Long demandeId);
}