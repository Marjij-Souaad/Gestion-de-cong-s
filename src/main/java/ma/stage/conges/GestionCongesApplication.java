package ma.stage.conges;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.autoconfigure.domain.EntityScan;
import org.springframework.data.jpa.repository.config.EnableJpaRepositories;

@SpringBootApplication
@EntityScan(basePackages = "ma.stage.conges.entity")
@EnableJpaRepositories(basePackages = "ma.stage.conges.repository")
public class GestionCongesApplication {
    public static void main(String[] args) {
        SpringApplication.run(GestionCongesApplication.class, args);
    }
}