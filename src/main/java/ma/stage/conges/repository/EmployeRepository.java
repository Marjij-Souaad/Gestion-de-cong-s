package ma.stage.conges.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import ma.stage.conges.entity.Employe;
import ma.stage.conges.enums.RoleUtilisateur;
import ma.stage.conges.enums.StatutCompte;

@Repository
public interface EmployeRepository extends JpaRepository<Employe, Long> {
    Optional<Employe> findByEmail(String email);
    
    Optional<Employe> findByMatricule(String matricule);
    Optional<Employe> findByTelephone(String telephone);
    boolean existsByEmail(String email);
    List<Employe> findByServiceId(Long serviceId);
    List<Employe> findByServiceIdAndStatutCompte(Long serviceId, StatutCompte statutCompte);
    List<Employe> findByServiceIdAndRole(Long serviceId, RoleUtilisateur role);
    List<Employe> findByRole(RoleUtilisateur role);
}

