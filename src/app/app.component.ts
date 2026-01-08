import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { EmployeeService } from './services/employee.service';
import { Employee } from './models/employee.model';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, HttpClientModule], 
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent implements OnInit {
  employees: Employee[] = [];
  filteredEmployees: Employee[] = [];
  empForm: FormGroup;
  showModal: boolean = false;
  isEditMode: boolean = false;
  selectedId: number | null = null;

  constructor(private fb: FormBuilder, private empService: EmployeeService) {
    // 1. Initialize Reactive Form
    this.empForm = this.fb.group({
      name: ['', Validators.required],
      role: ['', Validators.required],
      department: ['', Validators.required],
      salary: [0, [Validators.required, Validators.min(1)]]
    });
  }

  ngOnInit(): void {
    this.loadEmployees();
  }

  // 2. Load Data from Service
  loadEmployees() {
    this.empService.getEmployees().subscribe(res => {
      this.employees = res;
      this.filteredEmployees = res;
    });
  }

  // 3. Search Logic
  onSearch(event: any) {
    const searchTerm = event.target.value.toLowerCase();
    this.filteredEmployees = this.employees.filter(emp =>
      emp.name.toLowerCase().includes(searchTerm)
    );
  }

  // 4. Open Modal for Add
  openAddModal() {
    this.showModal = true;
    this.isEditMode = false;
    this.empForm.reset();
  }

  // 5. Open Modal for Edit (The "patchValue" trick)
  openEditModal(emp: Employee) {
    this.showModal = true;
    this.isEditMode = true;
    this.selectedId = emp.id!;
    this.empForm.patchValue(emp); // This fills the form automatically!
  }

  // 6. Submit Form (Handles both Add and Edit)
  onSubmit() {
    if (this.empForm.invalid) return;

    if (this.isEditMode && this.selectedId) {
      this.empService.updateEmployee(this.selectedId, this.empForm.value).subscribe(() => {
        this.loadEmployees();
        this.closeModal();
      });
    } else {
      this.empService.addEmployee(this.empForm.value).subscribe(() => {
        this.loadEmployees();
        this.closeModal();
      });
    }
  }

  // 7. Delete
  onDelete(id: number) {
    if(confirm('Are you sure?')) {
      this.empService.deleteEmployee(id).subscribe(() => {
        this.loadEmployees();
      });
    }
  }

  closeModal() {
    this.showModal = false;
  }
}