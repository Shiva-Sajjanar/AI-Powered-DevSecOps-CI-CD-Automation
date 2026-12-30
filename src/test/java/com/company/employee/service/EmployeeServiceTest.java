package com.company.employee.service;

import com.company.employee.model.Employee;
import com.company.employee.repository.EmployeeRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.test.util.ReflectionTestUtils;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class EmployeeServiceTest {

    @Mock
    private EmployeeRepository employeeRepository;

    @InjectMocks
    private EmployeeService employeeService;

    private Employee createEmployee() {
        Employee employee = new Employee();
        employee.setName("Rahul Sharma");
        employee.setEmail("rahul@example.com");
        employee.setDepartment("DevOps");
        employee.setSalary(new BigDecimal("65000.00"));
        return employee;
    }

    @Test
    void shouldCreateEmployee() {
        Employee employee = createEmployee();

        when(employeeRepository.existsByEmail(employee.getEmail()))
                .thenReturn(false);
        when(employeeRepository.save(employee)).thenReturn(employee);

        Employee result = employeeService.createEmployee(employee);

        assertEquals("Rahul Sharma", result.getName());
        verify(employeeRepository).save(employee);
    }

    @Test
    void shouldRejectDuplicateEmail() {
        Employee employee = createEmployee();

        when(employeeRepository.existsByEmail(employee.getEmail()))
                .thenReturn(true);

        assertThrows(IllegalArgumentException.class,
                () -> employeeService.createEmployee(employee));

        verify(employeeRepository, never()).save(any());
    }

    @Test
    void shouldReturnAllEmployees() {
        List<Employee> employees = List.of(createEmployee());

        when(employeeRepository.findAll()).thenReturn(employees);

        List<Employee> result = employeeService.getAllEmployees();

        assertEquals(1, result.size());
        assertEquals("Rahul Sharma", result.get(0).getName());
    }

    @Test
    void shouldReturnEmployeeById() {
        Employee employee = createEmployee();
        ReflectionTestUtils.setField(employee, "id", 1L);

        when(employeeRepository.findById(1L))
                .thenReturn(Optional.of(employee));

        Employee result = employeeService.getEmployeeById(1L);

        assertEquals(1L, result.getId());
        assertEquals("Rahul Sharma", result.getName());
    }

    @Test
    void shouldThrowExceptionWhenEmployeeNotFound() {
        when(employeeRepository.findById(99L))
                .thenReturn(Optional.empty());

        assertThrows(IllegalArgumentException.class,
                () -> employeeService.getEmployeeById(99L));
    }

    @Test
    void shouldUpdateEmployee() {
        Employee existing = createEmployee();
        ReflectionTestUtils.setField(existing, "id", 1L);

        Employee updated = createEmployee();
        updated.setName("Rahul Updated");
        updated.setSalary(new BigDecimal("75000.00"));

        when(employeeRepository.findById(1L))
                .thenReturn(Optional.of(existing));
        when(employeeRepository.findByEmail(updated.getEmail()))
                .thenReturn(Optional.empty());
        when(employeeRepository.save(existing)).thenReturn(existing);

        Employee result = employeeService.updateEmployee(1L, updated);

        assertEquals("Rahul Updated", result.getName());
        assertEquals(new BigDecimal("75000.00"), result.getSalary());
        verify(employeeRepository).save(existing);
    }

    @Test
    void shouldRejectEmailAlreadyUsedByAnotherEmployee() {
        Employee existing = createEmployee();
        ReflectionTestUtils.setField(existing, "id", 1L);

        Employee another = createEmployee();
        ReflectionTestUtils.setField(another, "id", 2L);

        when(employeeRepository.findById(1L))
                .thenReturn(Optional.of(existing));
        when(employeeRepository.findByEmail(another.getEmail()))
                .thenReturn(Optional.of(another));

        assertThrows(IllegalArgumentException.class,
                () -> employeeService.updateEmployee(1L, another));

        verify(employeeRepository, never()).save(any());
    }

    @Test
    void shouldDeleteEmployee() {
        Employee employee = createEmployee();
        ReflectionTestUtils.setField(employee, "id", 1L);

        when(employeeRepository.findById(1L))
                .thenReturn(Optional.of(employee));

        employeeService.deleteEmployee(1L);

        verify(employeeRepository).delete(employee);
    }
}
