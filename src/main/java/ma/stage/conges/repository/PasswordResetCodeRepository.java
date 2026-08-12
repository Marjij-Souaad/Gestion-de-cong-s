package ma.stage.conges.repository;

import ma.stage.conges.entity.PasswordResetCode;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface PasswordResetCodeRepository extends JpaRepository<PasswordResetCode, Long> {
    Optional<PasswordResetCode> findTopByEmployeIdAndCodeAndUtiliseFalseOrderByIdDesc(Long employeId, String code);
}
