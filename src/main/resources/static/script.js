const API_URL = '/api/employees';

let employees = [];

const employeeTable = document.getElementById('employeeTable');
const employeeForm = document.getElementById('employeeForm');
const modal = document.getElementById('employeeModal');
const message = document.getElementById('message');

async function loadEmployees() {
    employeeTable.innerHTML =
        '<tr><td colspan="5" class="empty">Loading employees...</td></tr>';

    try {
        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error('Unable to load employees');
        }

        employees = await response.json();

        renderEmployees();
        updateStatistics();

    } catch (error) {
        employeeTable.innerHTML =
            '<tr><td colspan="5" class="empty">Unable to load employees. Please check the backend.</td></tr>';

        showMessage(error.message, 'error');
    }
}

function renderEmployees() {
    const search = document.getElementById('searchInput')
        .value.toLowerCase();

    const filtered = employees.filter(employee =>
        employee.name.toLowerCase().includes(search) ||
        employee.email.toLowerCase().includes(search) ||
        employee.department.toLowerCase().includes(search)
    );

    employeeTable.replaceChildren();

    if (filtered.length === 0) {
        const row = employeeTable.insertRow();
        const cell = row.insertCell();

        cell.colSpan = 5;
        cell.className = 'empty';
        cell.textContent = 'No employees found.';

        return;
    }

    filtered.forEach(employee => {
        const row = employeeTable.insertRow();

        const nameCell = row.insertCell();
        const name = document.createElement('div');
        name.className = 'employee-name';
        name.textContent = employee.name;
        nameCell.appendChild(name);

        row.insertCell().textContent = employee.email;

        const departmentCell = row.insertCell();
        const badge = document.createElement('span');
        badge.className = 'department-badge';
        badge.textContent = employee.department;
        departmentCell.appendChild(badge);

        row.insertCell().textContent =
            '₹' + Number(employee.salary).toLocaleString('en-IN');

        const actionsCell = row.insertCell();

        const editButton = document.createElement('button');
        editButton.className = 'action-btn edit-btn';
        editButton.textContent = 'Edit';
        editButton.addEventListener('click', () =>
            openEditModal(employee.id)
        );

        const deleteButton = document.createElement('button');
        deleteButton.className = 'action-btn delete-btn';
        deleteButton.textContent = 'Delete';
        deleteButton.addEventListener('click', () =>
            deleteEmployee(employee.id)
        );

        actionsCell.append(editButton, deleteButton);
    });
}

function updateStatistics() {
    document.getElementById('totalEmployees').textContent =
        employees.length;

    const departments = new Set(
        employees.map(employee => employee.department)
    );

    document.getElementById('totalDepartments').textContent =
        departments.size;

    const totalSalary = employees.reduce(
        (sum, employee) => sum + Number(employee.salary), 0
    );

    const average = employees.length
        ? totalSalary / employees.length
        : 0;

    document.getElementById('averageSalary').textContent =
        '₹' + Math.round(average).toLocaleString('en-IN');
}

function openAddModal() {
    employeeForm.reset();

    document.getElementById('employeeId').value = '';
    document.getElementById('modalTitle').textContent = 'Add Employee';
    document.getElementById('saveBtn').textContent = 'Save Employee';

    modal.classList.add('show');
}

function openEditModal(id) {
    const employee = employees.find(item => item.id === id);

    if (!employee) return;

    document.getElementById('employeeId').value = employee.id;
    document.getElementById('name').value = employee.name;
    document.getElementById('email').value = employee.email;
    document.getElementById('department').value = employee.department;
    document.getElementById('salary').value = employee.salary;

    document.getElementById('modalTitle').textContent = 'Edit Employee';
    document.getElementById('saveBtn').textContent = 'Update Employee';

    modal.classList.add('show');
}

function closeModal() {
    modal.classList.remove('show');
}

employeeForm.addEventListener('submit', async function(event) {
    event.preventDefault();

    const id = document.getElementById('employeeId').value;

    const employee = {
        name: document.getElementById('name').value.trim(),
        email: document.getElementById('email').value.trim(),
        department: document.getElementById('department').value.trim(),
        salary: Number(document.getElementById('salary').value)
    };

    if (!employee.name || !employee.email ||
        !employee.department || employee.salary <= 0) {
        showMessage('Please enter valid employee details.', 'error');
        return;
    }

    const saveButton = document.getElementById('saveBtn');
    saveButton.disabled = true;
    saveButton.textContent = 'Saving...';

    try {
        const response = await fetch(
            id ? `${API_URL}/${id}` : API_URL,
            {
                method: id ? 'PUT' : 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(employee)
            }
        );

        if (!response.ok) {
            const errorBody = await response.json().catch(() => null);

            throw new Error(
                errorBody?.message ||
                errorBody?.error ||
                'Unable to save employee. Check the details.'
            );
        }

        closeModal();
        employeeForm.reset();

        showMessage(
            id ? 'Employee updated successfully!' :
                 'Employee added successfully!',
            'success'
        );

        await loadEmployees();

    } catch (error) {
        showMessage(error.message, 'error');

    } finally {
        saveButton.disabled = false;
        saveButton.textContent = id ? 'Update Employee' : 'Save Employee';
    }
});

async function deleteEmployee(id) {
    const employee = employees.find(item => item.id === id);

    if (!employee) return;

    if (!confirm(`Are you sure you want to delete ${employee.name}?`)) {
        return;
    }

    try {
        const response = await fetch(`${API_URL}/${id}`, {
            method: 'DELETE'
        });

        if (!response.ok) {
            throw new Error('Unable to delete employee');
        }

        showMessage('Employee deleted successfully!', 'success');

        await loadEmployees();

    } catch (error) {
        showMessage(error.message, 'error');
    }
}

function showMessage(text, type) {
    message.textContent = text;
    message.className = `message ${type}`;

    setTimeout(() => {
        message.textContent = '';
        message.className = 'message';
    }, 4000);
}

modal.addEventListener('click', function(event) {
    if (event.target === modal) {
        closeModal();
    }
});

loadEmployees();
