package com.example.taskmanager.api;

import com.example.taskmanager.model.Task;
import com.example.taskmanager.model.TaskStatus;
import com.example.taskmanager.model.User;
import com.example.taskmanager.repo.UserRepository;
import com.example.taskmanager.security.CurrentUser;
import com.example.taskmanager.service.TaskService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/tasks")
public class TaskController {

    private final TaskService taskService;
    private final UserRepository userRepository;
    private final CurrentUser currentUser;

    public TaskController(TaskService taskService, UserRepository userRepository, CurrentUser currentUser) {
        this.taskService = taskService;
        this.userRepository = userRepository;
        this.currentUser = currentUser;
    }

    private User owner() {
        String username = currentUser.username();
        if (username == null) throw new IllegalStateException("Not authenticated");
        return userRepository.findByUsername(username)
            .orElseThrow(() -> new IllegalArgumentException("User not found"));
    }

    @GetMapping
    public List<Task> list() {
        return taskService.listTasks(owner());
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Task create(@Valid @RequestBody UpsertTaskRequest req) {
        return taskService.createTask(owner(), req.title, req.description, req.status, req.dueDate);
    }

    @PutMapping("/{id}")
    public Task update(@PathVariable Long id, @Valid @RequestBody UpsertTaskRequest req) {
        return taskService.updateTask(owner(), id, req.title, req.description, req.status, req.dueDate);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        taskService.deleteTask(owner(), id);
    }

    public record UpsertTaskRequest(
        @NotBlank String title,
        String description,
        TaskStatus status,
        @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate dueDate
    ) {}
}

