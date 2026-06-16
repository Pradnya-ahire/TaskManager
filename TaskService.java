package com.example.taskmanager.service;

import com.example.taskmanager.model.Task;
import com.example.taskmanager.model.TaskStatus;
import com.example.taskmanager.model.User;
import com.example.taskmanager.repo.TaskRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
public class TaskService {

    private final TaskRepository taskRepository;

    public TaskService(TaskRepository taskRepository) {
        this.taskRepository = taskRepository;
    }

    public List<Task> listTasks(User owner) {
        return taskRepository.findByOwner(owner);
    }

    @Transactional
    public Task createTask(User owner, String title, String description, TaskStatus status, LocalDate dueDate) {
        Task t = new Task(title, description, status == null ? TaskStatus.TODO : status, dueDate, owner);
        return taskRepository.save(t);
    }

    @Transactional
    public Task updateTask(User owner, Long taskId, String title, String description, TaskStatus status, LocalDate dueDate) {
        Task t = taskRepository.findById(taskId)
            .orElseThrow(() -> new IllegalArgumentException("Task not found"));

        if (!t.getOwner().getId().equals(owner.getId())) {
            throw new IllegalArgumentException("Forbidden");
        }

        t.setTitle(title);
        t.setDescription(description);
        t.setStatus(status == null ? t.getStatus() : status);
        t.setDueDate(dueDate);

        return taskRepository.save(t);
    }

    @Transactional
    public void deleteTask(User owner, Long taskId) {
        Task t = taskRepository.findById(taskId)
            .orElseThrow(() -> new IllegalArgumentException("Task not found"));

        if (!t.getOwner().getId().equals(owner.getId())) {
            throw new IllegalArgumentException("Forbidden");
        }

        taskRepository.delete(t);
    }
}

