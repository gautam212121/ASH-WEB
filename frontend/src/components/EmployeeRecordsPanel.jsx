'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { apiClient } from '../lib/api';

const EMPTY_FORM = {
  employeeCode: '',
  name: '',
  email: '',
  phone: '',
  password: '',
  departmentId: '',
  subDepartmentId: '',
  designationId: '',
  salary: '',
  joiningDate: '',
  isActive: true
};

function formatCurrency(value) {
  if (value === null || value === undefined || value === '') return '—';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2
  }).format(value);
}

async function fetchEmployeePageData() {
  const [employeeResult, hierarchyResult] = await Promise.all([
    apiClient('/api/employees'),
    apiClient('/api/department-master/tree')
  ]);
  return {
    employees: employeeResult.data || [],
    departments: hierarchyResult.data?.departments || []
  };
}

export default function EmployeeRecordsPanel({
  canCreate = false,
  canEdit = false,
  canDelete = false,
  onNotify,
  onReloadAll
}) {
  const [employees, setEmployees] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState('');
  const [error, setError] = useState('');
  const [modalError, setModalError] = useState('');

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchEmployeePageData();
      setEmployees(data.employees);
      setDepartments(data.departments);
    } catch (loadError) {
      setError(loadError.message || 'Unable to load employee records.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetchEmployeePageData()
      .then(data => {
        if (!active) return;
        setEmployees(data.employees);
        setDepartments(data.departments);
      })
      .catch(loadError => {
        if (active) setError(loadError.message || 'Unable to load employee records.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, []);

  const selectedDepartment = departments.find(department => department.id === form.departmentId);
  const selectedSubDepartment = selectedDepartment?.subDepartments.find(
    subDepartment => subDepartment.id === form.subDepartmentId
  );
  const designationOptions = selectedSubDepartment
    ? selectedSubDepartment.designations
    : (selectedDepartment?.directDesignations || []);

  const visibleEmployees = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return employees;
    return employees.filter(employee =>
      [
        employee.employeeCode,
        employee.name,
        employee.email,
        employee.phone,
        employee.department,
        employee.subDepartment,
        employee.designation,
        employee.role
      ].some(value => String(value || '').toLowerCase().includes(query))
    );
  }, [employees, search]);

  function updateForm(field, value) {
    setForm(previous => ({ ...previous, [field]: value }));
  }

  function openCreateModal() {
    setEditingEmployee(null);
    setForm(EMPTY_FORM);
    setModalError('');
    setShowModal(true);
  }

  function openEditModal(employee) {
    setEditingEmployee(employee);
    setModalError('');
    setForm({
      employeeCode: employee.employeeCode || '',
      name: employee.name || '',
      email: employee.email || '',
      phone: employee.phone || '',
      password: '',
      departmentId: employee.departmentId || '',
      subDepartmentId: employee.subDepartmentId || '',
      designationId: employee.designationId || '',
      salary: employee.salary ?? '',
      joiningDate: employee.joiningDate || '',
      isActive: employee.isActive !== false
    });
    setShowModal(true);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    setError('');
    setModalError('');
    try {
      const selectedDesignationName = designationOptions.find(item => item.id === form.designationId)?.name || '';
      if (editingEmployee) {
        const payload = {
          employeeCode: form.employeeCode.trim(),
          name: form.name.trim(),
          email: form.email.trim(),
          phone: form.phone.trim(),
          salary: form.salary === '' ? '' : Number(form.salary),
          joiningDate: form.joiningDate || '',
          ...(form.password ? { password: form.password } : {}),
          ...(!editingEmployee.isOwner ? { isActive: Boolean(form.isActive) } : {}),
          ...(!editingEmployee.isOwner && form.departmentId && form.designationId
            ? {
                departmentId: form.departmentId,
                subDepartmentId: form.subDepartmentId || null,
                designationId: form.designationId,
                department: selectedDepartment?.name || '',
                designation: selectedDesignationName
              }
            : {})
        };
        await apiClient(`/api/members/${editingEmployee.id}`, {
          method: 'PATCH',
          body: payload
        });
        onNotify?.(`Updated employee record "${form.name.trim()}"`);
      } else {
        const result = await apiClient('/api/members', {
          method: 'POST',
          body: {
            employeeCode: form.employeeCode.trim() || undefined,
            name: form.name.trim(),
            email: form.email.trim(),
            phone: form.phone.trim(),
            password: form.password,
            departmentId: form.departmentId,
            subDepartmentId: form.subDepartmentId || undefined,
            designationId: form.designationId,
            salary: form.salary === '' ? '' : Number(form.salary),
            joiningDate: form.joiningDate || '',
            roleName: '',
            department: selectedDepartment?.name || '',
            designation: selectedDesignationName
          }
        });
        if (result.data) {
          setEmployees(previous => [...previous, result.data]);
        }
        onNotify?.(`Created employee record "${form.name.trim()}"`);
      }
      setForm(EMPTY_FORM);
      setEditingEmployee(null);
      setShowModal(false);
      await loadData();
      await onReloadAll?.();
    } catch (submitError) {
      setModalError(submitError.message || 'Unable to save the employee record.');
    } finally {
      setSaving(false);
    }
  }

  async function handleToggleStatus(employee) {
    setBusyId(employee.id);
    setError('');
    try {
      const next = !employee.isActive;
      await apiClient(`/api/members/${employee.id}/status`, {
        method: 'PATCH',
        body: { isActive: next }
      });
      onNotify?.(`${employee.name} ${next ? 'activated' : 'deactivated'}`);
      await loadData();
      await onReloadAll?.();
    } catch (statusError) {
      setError(statusError.message || 'Unable to update employee status.');
    } finally {
      setBusyId('');
    }
  }

  async function handleDeleteEmployee(employee) {
    if (!window.confirm(`Delete employee "${employee.name}"?`)) return;
    setBusyId(employee.id);
    setError('');
    try {
      const res = await apiClient(`/api/members/${employee.id}`, { method: 'DELETE' });
      onNotify?.(res.message || `Deleted employee "${employee.name}"`);
      await loadData();
      await onReloadAll?.();
    } catch (deleteError) {
      setError(deleteError.message || 'Unable to delete employee record.');
    } finally {
      setBusyId('');
    }
  }

  const showActionsColumn = canEdit || canDelete;

  return (
    <section className="space-y-5">
      <header className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Employee Records</h2>
          <p className="mt-1 text-sm text-slate-500">
            Employee IDs, contact details, department, designation, salary, and full CRUD management.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={loadData}
            className="rounded-lg bg-slate-100 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-200"
          >
            {loading ? 'Loading...' : '↻ Refresh'}
          </button>
          {canCreate && (
            <button
              type="button"
              onClick={openCreateModal}
              className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-bold text-white hover:bg-emerald-700"
            >
              + Create Employee
            </button>
          )}
        </div>
      </header>

      {error && (
        <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </p>
      )}

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-4">
          <p className="text-sm font-semibold text-slate-700">{employees.length} employees</p>
          <input
            type="search"
            value={search}
            onChange={event => setSearch(event.target.value)}
            placeholder="Search employees..."
            aria-label="Search employee records"
            className="w-full max-w-xs rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
          />
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1150px] text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Employee ID</th>
                <th className="px-4 py-3">Employee</th>
                <th className="px-4 py-3">Department</th>
                <th className="px-4 py-3">Designation / Role</th>
                <th className="px-4 py-3">Monthly Salary</th>
                <th className="px-4 py-3">Joining Date</th>
                <th className="px-4 py-3">Status</th>
                {showActionsColumn && <th className="px-4 py-3 text-right">Actions</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr><td colSpan={showActionsColumn ? 8 : 7} className="px-4 py-8 text-center text-slate-500">Loading employee records...</td></tr>
              ) : visibleEmployees.length === 0 ? (
                <tr><td colSpan={showActionsColumn ? 8 : 7} className="px-4 py-8 text-center text-slate-500">No employee records found.</td></tr>
              ) : visibleEmployees.map(employee => (
                <tr key={employee.id} className="text-slate-700 hover:bg-slate-50/70">
                  <td className="whitespace-nowrap px-4 py-3 font-mono text-xs font-bold text-blue-700">
                    {employee.employeeCode || '—'}
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-semibold text-slate-900">{employee.name}</p>
                    <p className="text-xs text-slate-500">{employee.email}</p>
                    {employee.phone && <p className="text-xs text-slate-500">{employee.phone}</p>}
                  </td>
                  <td className="px-4 py-3">
                    <p>{employee.department || '—'}</p>
                    {employee.subDepartment && <p className="text-xs text-slate-500">{employee.subDepartment}</p>}
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-medium">{employee.designation || employee.role || '—'}</p>
                    {employee.role && employee.role !== employee.designation && (
                      <p className="text-xs text-slate-500">Access role: {employee.role}</p>
                    )}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3">{formatCurrency(employee.salary)}</td>
                  <td className="whitespace-nowrap px-4 py-3">{employee.joiningDate || '—'}</td>
                  <td className="px-4 py-3">
                    <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${employee.isActive ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
                      {employee.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  {showActionsColumn && (
                    <td className="whitespace-nowrap px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        {canEdit && (
                          <button
                            type="button"
                            disabled={busyId === employee.id}
                            onClick={() => openEditModal(employee)}
                            className="rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs font-bold text-slate-800 hover:bg-slate-200 disabled:opacity-50"
                          >
                            Edit
                          </button>
                        )}
                        {canEdit && !employee.isOwner && (
                          <button
                            type="button"
                            disabled={busyId === employee.id}
                            onClick={() => handleToggleStatus(employee)}
                            className="rounded-lg bg-amber-50 px-2.5 py-1.5 text-xs font-bold text-amber-800 hover:bg-amber-100 disabled:opacity-50"
                          >
                            {employee.isActive ? 'Pause' : 'Activate'}
                          </button>
                        )}
                        {canDelete && !employee.isOwner && (
                          <button
                            type="button"
                            disabled={busyId === employee.id}
                            onClick={() => handleDeleteEmployee(employee)}
                            className="rounded-lg px-2.5 py-1.5 text-xs font-bold text-rose-600 hover:bg-rose-50 disabled:opacity-50"
                          >
                            Delete
                          </button>
                        )}
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
          <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
            <div className="mb-5 flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  {editingEmployee ? `Edit Employee: ${editingEmployee.name}` : 'Create Employee Record'}
                </h3>
                <p className="mt-1 text-xs text-slate-500">
                  {editingEmployee
                    ? 'Update Employee ID, profile, department/designation, salary, joining date, or reset password.'
                    : 'Enter Employee ID or leave blank to generate one automatically.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setShowModal(false);
                  setEditingEmployee(null);
                  setModalError('');
                }}
                aria-label="Close"
                className="text-2xl text-slate-400 hover:text-slate-700"
              >
                ×
              </button>
            </div>

            {modalError && (
              <p role="alert" className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-xs font-semibold text-red-700">
                {modalError}
              </p>
            )}

            <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="text-xs font-semibold text-slate-700">
                Employee ID
                <input
                  value={form.employeeCode}
                  onChange={event => updateForm('employeeCode', event.target.value)}
                  placeholder={editingEmployee ? 'e.g. EMP-1001' : 'Auto-generated if left blank'}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm uppercase"
                />
              </label>
              <label className="text-xs font-semibold text-slate-700">
                Employee Name *
                <input
                  required
                  minLength={2}
                  value={form.name}
                  onChange={event => updateForm('name', event.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </label>
              <label className="text-xs font-semibold text-slate-700">
                Email *
                <input
                  required
                  type="email"
                  value={form.email}
                  onChange={event => updateForm('email', event.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </label>
              <label className="text-xs font-semibold text-slate-700">
                Phone
                <input
                  type="tel"
                  value={form.phone}
                  onChange={event => updateForm('phone', event.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </label>
              <label className="text-xs font-semibold text-slate-700">
                {editingEmployee ? 'New Password (optional)' : 'Account Password *'}
                <input
                  required={!editingEmployee}
                  type="password"
                  minLength={8}
                  value={form.password}
                  onChange={event => updateForm('password', event.target.value)}
                  placeholder={editingEmployee ? 'Leave blank to keep current password' : 'Minimum 8 characters'}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </label>

              {!editingEmployee?.isOwner && (
                <>
                  <label className="text-xs font-semibold text-slate-700">
                    Department {!editingEmployee ? '*' : ''}
                    <select
                      required={!editingEmployee}
                      value={form.departmentId}
                      onChange={event => setForm(previous => ({
                        ...previous,
                        departmentId: event.target.value,
                        subDepartmentId: '',
                        designationId: ''
                      }))}
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                    >
                      <option value="">
                        {editingEmployee && !form.departmentId
                          ? `Keep current (${editingEmployee.department || 'Unassigned'})`
                          : 'Select department'}
                      </option>
                      {departments.map(department => (
                        <option key={department.id} value={department.id}>{department.name}</option>
                      ))}
                    </select>
                  </label>
                  <label className="text-xs font-semibold text-slate-700">
                    Sub-Department
                    <select
                      disabled={!selectedDepartment || selectedDepartment.subDepartments.length === 0}
                      value={form.subDepartmentId}
                      onChange={event => setForm(previous => ({
                        ...previous,
                        subDepartmentId: event.target.value,
                        designationId: ''
                      }))}
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm disabled:bg-slate-100"
                    >
                      <option value="">Select sub-department (if applicable)</option>
                      {(selectedDepartment?.subDepartments || []).map(subDepartment => (
                        <option key={subDepartment.id} value={subDepartment.id}>{subDepartment.name}</option>
                      ))}
                    </select>
                  </label>
                  <label className="text-xs font-semibold text-slate-700">
                    Designation {!editingEmployee || Boolean(form.departmentId) ? '*' : ''}
                    <select
                      required={!editingEmployee || Boolean(form.departmentId)}
                      disabled={!form.departmentId || designationOptions.length === 0}
                      value={form.designationId}
                      onChange={event => updateForm('designationId', event.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm disabled:bg-slate-100"
                    >
                      <option value="">
                        {editingEmployee && !form.departmentId
                          ? `Keep current (${editingEmployee.designation || editingEmployee.role || 'Unassigned'})`
                          : 'Select designation'}
                      </option>
                      {designationOptions.map(designation => (
                        <option key={designation.id} value={designation.id}>{designation.name}</option>
                      ))}
                    </select>
                    {form.departmentId && designationOptions.length === 0 && (
                      <span className="mt-1 block font-normal text-amber-700">
                        Select the relevant sub-department to see its designations.
                      </span>
                    )}
                  </label>
                </>
              )}

              <label className="text-xs font-semibold text-slate-700">
                Monthly Salary (INR)
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.salary}
                  onChange={event => updateForm('salary', event.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </label>
              <label className="text-xs font-semibold text-slate-700">
                Joining Date
                <input
                  type="date"
                  value={form.joiningDate}
                  onChange={event => updateForm('joiningDate', event.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </label>

              {editingEmployee && !editingEmployee.isOwner && (
                <label className="text-xs font-semibold text-slate-700">
                  Account Status
                  <select
                    value={form.isActive ? 'active' : 'inactive'}
                    onChange={event => updateForm('isActive', event.target.value === 'active')}
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                  >
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                  </select>
                </label>
              )}

              {selectedDepartment && form.designationId && !editingEmployee?.isOwner && (
                <p className="sm:col-span-2 rounded-lg bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-800">
                  Access role will be linked to: {selectedDepartment.name}
                  {selectedSubDepartment ? ` / ${selectedSubDepartment.name}` : ''}
                  {' / '}
                  {designationOptions.find(item => item.id === form.designationId)?.name}
                </p>
              )}

              <div className="sm:col-span-2 flex justify-end gap-2 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowModal(false);
                    setEditingEmployee(null);
                    setModalError('');
                  }}
                  className="rounded-lg bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-700"
                >
                  Cancel
                </button>
                <button
                  disabled={saving}
                  type="submit"
                  className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-bold text-white disabled:opacity-60"
                >
                  {saving
                    ? (editingEmployee ? 'Saving...' : 'Creating...')
                    : (editingEmployee ? 'Save Changes' : 'Create Employee')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
