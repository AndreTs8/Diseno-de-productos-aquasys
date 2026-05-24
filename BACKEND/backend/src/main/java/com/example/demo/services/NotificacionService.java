package com.example.demo.service;

import com.example.demo.model.Notificacion;
import com.example.demo.repository.NotificacionRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class NotificacionService {

    @Autowired
    private NotificacionRepository notificacionRepository;

    public List<Notificacion> obtenerTodas() {
        return notificacionRepository.findAll();
    }

    public List<Notificacion> obtenerPorUsuario(Long usuarioId) {
        return notificacionRepository.findByUsuarioIdOrderByFechaDesc(usuarioId);
    }

    public Notificacion crearNotificacion(Notificacion notificacion) {
        if (notificacion.getId() == null) {
            notificacion.setId("n_" + System.currentTimeMillis());
        }
        return notificacionRepository.save(notificacion);
    }

    public void marcarComoLeidas(Long usuarioId) {
        List<Notificacion> notificaciones = obtenerPorUsuario(usuarioId);
        for (Notificacion n : notificaciones) {
            n.setLeido(true);
        }
        notificacionRepository.saveAll(notificaciones);
    }
}