package ma.stage.conges.repository;

import ma.stage.conges.entity.JourFerie;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface JourFerieRepository extends JpaRepository<JourFerie, Long> {
    
    List<JourFerie> findByDateBetween(LocalDate debut, LocalDate fin);
    
    boolean existsByDate(LocalDate date);
}