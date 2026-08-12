package ma.stage.conges.controller;

import lombok.RequiredArgsConstructor;
import ma.stage.conges.entity.Notification;
import ma.stage.conges.service.NotificationService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/notifications")
@RequiredArgsConstructor
public class NotificationController {

    private final NotificationService notificationService;

    @GetMapping("/{employeId}")
    public ResponseEntity<List<Notification>> getNotifications(@PathVariable Long employeId) {
        return ResponseEntity.ok(notificationService.getNotifications(employeId));
    }

    @GetMapping("/{employeId}/non-lues")
    public ResponseEntity<List<Notification>> getNotificationsNonLues(@PathVariable Long employeId) {
        return ResponseEntity.ok(notificationService.getNotificationsNonLues(employeId));
    }

    @PutMapping("/{id}/lu")
    public ResponseEntity<Notification> marquerLue(@PathVariable Long id) {
        return ResponseEntity.ok(notificationService.marquerLue(id));
    }

    @GetMapping("/{employeId}/count")
    public ResponseEntity<?> getNombreNonLues(@PathVariable Long employeId) {
        return ResponseEntity.ok(Map.of(
            "nonLues", notificationService.getNombreNonLues(employeId)
        ));
    }
}