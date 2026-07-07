package edu.fudan.ca.service;

import edu.fudan.ca.dto.ProgressRequest;
import edu.fudan.ca.dto.ProgressResponse;
import edu.fudan.ca.mapper.ProgressMapper;
import edu.fudan.ca.model.ProgressEntity;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ProgressService {
    private final ProgressMapper progressMapper;
    private final UserService userService;

    public ProgressService(ProgressMapper progressMapper, UserService userService) {
        this.progressMapper = progressMapper;
        this.userService = userService;
    }

    public List<ProgressResponse> findByUsername(String username) {
        return progressMapper.findByUsername(userService.normalize(username)).stream()
            .map(this::toResponse)
            .toList();
    }

    @Transactional
    public ProgressResponse save(ProgressRequest request) {
        String username = userService.normalize(request.username());
        userService.ensureUser(username);
        ProgressEntity entity = progressMapper.findOne(username, request.lessonId());
        if (entity == null) {
            entity = new ProgressEntity();
            entity.setUsername(username);
            entity.setLessonId(request.lessonId());
            entity.setCompleted(request.completed());
            progressMapper.insert(entity);
        } else {
            entity.setCompleted(request.completed());
            progressMapper.update(entity);
        }
        return toResponse(progressMapper.findOne(username, request.lessonId()));
    }

    private ProgressResponse toResponse(ProgressEntity entity) {
        return new ProgressResponse(entity.getId(), entity.getUsername(), entity.getLessonId(), entity.isCompleted(), entity.getUpdatedAt());
    }
}
