package ma.stage.conges.service;

import lombok.RequiredArgsConstructor;
import ma.stage.conges.entity.Demande;
import ma.stage.conges.entity.Employe;
import ma.stage.conges.entity.Notification;
import ma.stage.conges.enums.RoleUtilisateur;
import ma.stage.conges.repository.EmployeRepository;
import ma.stage.conges.repository.NotificationRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class NotificationService {

    private final NotificationRepository notificationRepository;
    private final EmployeRepository employeRepository;

    // Créer une notification
    public Notification creer(Employe employe, String titre, String message) {
        Notification notification = new Notification();
        notification.setEmploye(employe);
        notification.setTitre(titre);
        notification.setMessage(message);
        notification.setLu(false);
        return notificationRepository.save(notification);
    }

    // Notification quand une demande est soumise :
    // - confirmation à l'employé
    // - alerte au(x) chef(s) du service, qui doivent maintenant la traiter
    public void notifierDemandeCreee(Demande demande) {
        Employe employe = demande.getEmploye();

        creer(
            employe,
            "Demande soumise",
            "Votre demande de congé du " + demande.getDateDebut() +
            " au " + demande.getDateFin() + " a été soumise."
        );

        if (employe.getService() != null) {
            List<Employe> chefs = employeRepository.findByServiceIdAndRole(
                employe.getService().getId(), RoleUtilisateur.CHEF_SERVICE
            );
            for (Employe chef : chefs) {
                creer(
                    chef,
                    "Nouvelle demande à traiter",
                    employe.getPrenom() + " " + employe.getNom() + " a soumis une demande de congé du "
                    + demande.getDateDebut() + " au " + demande.getDateFin() + "."
                );
            }
        }
    }

    // Notification quand une demande est approuvée par le chef :
    // - information à l'employé
    // - alerte à tous les RH, qui doivent maintenant la valider définitivement
    public void notifierApprouveeChef(Demande demande) {
        Employe employe = demande.getEmploye();

        creer(
            employe,
            "Demande approuvée par le chef",
            "Votre demande de congé du " + demande.getDateDebut() +
            " au " + demande.getDateFin() + " a été approuvée par le chef de service."
        );

        List<Employe> rhs = employeRepository.findByRole(RoleUtilisateur.RH);
        for (Employe rh : rhs) {
            creer(
                rh,
                "Demande en attente de validation RH",
                "La demande de " + employe.getPrenom() + " " + employe.getNom()
                + " (approuvée par le chef) attend votre validation."
            );
        }
    }

    // Notification quand une demande est refusée (par le chef ou le RH)
    public void notifierRefusee(Demande demande) {
        creer(
            demande.getEmploye(),
            "Demande refusée",
            "Votre demande de congé du " + demande.getDateDebut() +
            " au " + demande.getDateFin() + " a été refusée."
        );
    }

    // Notification quand une demande est approuvée définitivement par le RH
    public void notifierApprouveeRH(Demande demande) {
        creer(
            demande.getEmploye(),
            "Demande approuvée",
            "Votre demande de congé du " + demande.getDateDebut() +
            " au " + demande.getDateFin() + " a été approuvée définitivement par le RH."
        );
    }

    // Voir toutes les notifications d'un employé
    public List<Notification> getNotifications(Long employeId) {
        return notificationRepository.findByEmployeIdOrderByDateCreationDesc(employeId);
    }

    // Voir les notifications non lues
    public List<Notification> getNotificationsNonLues(Long employeId) {
        return notificationRepository.findByEmployeIdAndLuFalseOrderByDateCreationDesc(employeId);
    }

    // Marquer une notification comme lue
    public Notification marquerLue(Long notificationId) {
        Notification notification = notificationRepository.findById(notificationId)
            .orElseThrow(() -> new RuntimeException("Notification non trouvée"));
        notification.setLu(true);
        return notificationRepository.save(notification);
    }

    // Compter les notifications non lues
    public long getNombreNonLues(Long employeId) {
        return notificationRepository.countByEmployeIdAndLuFalse(employeId);
    }
}
