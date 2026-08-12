package ma.stage.conges.repository;

import ma.stage.conges.entity.SoldeConge;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface SoldeCongeRepository extends JpaRepository<SoldeConge, Long> {

    Optional<SoldeConge> findByEmployeIdAndAnnee(Long employeId, int annee);
    List<SoldeConge> findByEmployeIdOrderByAnneeDesc(Long employeId);
}
