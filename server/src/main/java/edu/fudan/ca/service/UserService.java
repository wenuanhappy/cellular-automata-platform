package edu.fudan.ca.service;

import edu.fudan.ca.mapper.UserMapper;
import org.springframework.stereotype.Service;

@Service
public class UserService {
    private final UserMapper userMapper;

    public UserService(UserMapper userMapper) {
        this.userMapper = userMapper;
    }

    public void ensureUser(String rawUsername) {
        String username = normalize(rawUsername);
        if (userMapper.countByUsername(username) == 0) {
            userMapper.insert(username);
        }
    }

    public String normalize(String rawUsername) {
        if (rawUsername == null || rawUsername.isBlank()) {
            return "demo";
        }
        return rawUsername.trim().substring(0, Math.min(64, rawUsername.trim().length()));
    }
}
