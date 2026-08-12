package ma.stage.conges.repository;

import ma.stage.conges.entity.Service;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface DepServiceRepository extends JpaRepository<Service, Long> {
    boolean existsByNom(String nom);
}