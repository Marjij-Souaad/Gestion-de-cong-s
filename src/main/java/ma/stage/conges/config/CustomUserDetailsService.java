package ma.stage.conges.config;

import lombok.RequiredArgsConstructor;
import ma.stage.conges.entity.Employe;
import ma.stage.conges.repository.EmployeRepository;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class CustomUserDetailsService implements UserDetailsService {

    private final EmployeRepository employeRepository;

    @Override
    public UserDetails loadUserByUsername(String identifier)
            throws UsernameNotFoundException {

        Optional<Employe> employe = employeRepository.findByEmail(identifier);

        if (employe.isEmpty()) {
            employe = employeRepository.findByTelephone(identifier);
        }

        Employe emp = employe.orElseThrow(() ->
            new UsernameNotFoundException("Employé non trouvé : " + identifier));

        return new User(
            emp.getEmail(),
            emp.getPassword(),
            List.of(new SimpleGrantedAuthority("ROLE_" + emp.getRole().name()))
        );
    }
}