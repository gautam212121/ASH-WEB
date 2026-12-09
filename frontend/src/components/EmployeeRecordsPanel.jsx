'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { apiClient } from '../lib/api';

const EMPTY_FORM = {
  name: '',
  email: '',
  phone: '',
  password: '',
  departmentId: '',
  subDepartmentId: '',
  designationId: '',
  salary: '',
  joiningDate: ''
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

export default function EmployeeRecordsPanel({ canCreate = false }) {
  const [employees, setEmployees] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [search, setSearch] = useState('');
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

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

  async function createEmployee(event) {
    event.preventDefault();
    setSaving(true);
    setError('');
    try {
      const result = await apiClient('/api/members', {
        method: 'POST',
        body: {
          ...form,
          roleName: '',
          department: selectedDepartment?.name || '',
          designation: designationOptions.find(item => item.id === form.designationId)?.name || ''
        }
      });
      setEmployees(previous => [...previous, result.data]);
      setForm(EMPTY_FORM);
      setShowCreateForm(false);
      await loadData();
    } catch (createError) {
      setError(createError.message || 'Unable to create the employee record.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="space-y-5">
      <header className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Employee Records</h2>
          <p className="mt-1 text-sm text-slate-500">
            Employee IDs, contact details, department, designation and salary.
          </p>
        </div>
        {canCreate && (
          <button
            type="button"
            onClick={() => {
              setError('');
              setShowCreateForm(true);
            }}
            className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-bold text-white hover:bg-emerald-700"
          >
            + Create Employee
          </button>
        )}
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
          <table className="w-full min-w-[1050px] text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Employee ID</th>
                <th className="px-4 py-3">Employee</th>
                <th className="px-4 py-3">Department</th>
                <th className="px-4 py-3">Designation / Role</th>
                <th className="px-4 py-3">Monthly Salary</th>
                <th className="px-4 py-3">Joining Date</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr><td colSpan={7} className="px-4 py-8 text-center text-slate-500">Loading employee records...</td></tr>
              ) : visibleEmployees.length === 0 ? (
                <tr><td colSpan={7} className="px-4 py-8 text-center text-slate-500">No employee records found.</td></tr>
              ) : visibleEmployees.map(employee => (
                <tr key={employee.id} className="text-slate-700">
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
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showCreateForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
          <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
            <div className="mb-5 flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-lg font-bold text-slate-900">Create Employee Record</h3>
                <p className="mt-1 text-xs text-slate-500">A unique Employee ID will be generated automatically.</p>
              </div>
              <button type="button" onClick={() => setShowCreateForm(false)} aria-label="Close" className="text-2xl text-slate-400 hover:text-slate-700">×</button>
            </div>
            <form onSubmit={createEmployee} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="text-xs font-semibold text-slate-700">
                Employee Name *
                <input required minLength={2} value={form.name} onChange={event => updateForm('name', event.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
              </label>
              <label className="text-xs font-semibold text-slate-700">
                Email *
                <input required type="email" value={form.email} onChange={event => updateForm('email', event.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
              </label>
              <label className="text-xs font-semibold text-slate-700">
                Phone
                <input type="tel" value={form.phone} onChange={event => updateForm('phone', event.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
              </label>
              <label className="text-xs font-semibold text-slate-700">
                Account Password *
                <input required type="password" minLength={8} value={form.password} onChange={event => updateForm('password', event.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
              </label>
              <label className="text-xs font-semibold text-slate-700">
                Department *
                <select required value={form.departmentId} onChange={event => setForm(previous => ({ ...previous, departmentId: event.target.value, subDepartmentId: '', designationId: '' }))} className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm">
                  <option value="">Select department</option>
                  {departments.map(department => <option key={department.id} value={department.id}>{department.name}</option>)}
                </select>
              </label>
              <label className="text-xs font-semibold text-slate-700">
                Sub-Department
                <select disabled={!selectedDepartment || selectedDepartment.subDepartments.length === 0} value={form.subDepartmentId} onChange={event => setForm(previous => ({ ...previous, subDepartmentId: event.target.value, designationId: '' }))} className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm disabled:bg-slate-100">
                  <option value="">Select sub-department (if applicable)</option>
                  {(selectedDepartment?.subDepartments || []).map(subDepartment => <option key={subDepartment.id} value={subDepartment.id}>{subDepartment.name}</option>)}
                </select>
              </label>
              <label className="text-xs font-semibold text-slate-700">
                Designation *
                <select required disabled={!form.departmentId || designationOptions.length === 0} value={form.designationId} onChange={event => updateForm('designationId', event.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm disabled:bg-slate-100">
                  <option value="">Select designation</option>
                  {designationOptions.map(designation => <option key={designation.id} value={designation.id}>{designation.name}</option>)}
                </select>
                {form.departmentId && designationOptions.length === 0 && (
                  <span className="mt-1 block font-normal text-amber-700">Select the relevant sub-department to see its designations.</span>
                )}
              </label>
              <label className="text-xs font-semibold text-slate-700">
                Monthly Salary (INR)
                <input type="number" min="0" step="0.01" value={form.salary} onChange={event => updateForm('salary', event.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
              </label>
              <label className="text-xs font-semibold text-slate-700">
                Joining Date
                <input type="date" value={form.joiningDate} onChange={event => updateForm('joiningDate', event.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
              </label>
              {selectedDepartment && form.designationId && (
                <p className="sm:col-span-2 rounded-lg bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-800">
                  Access role will be linked to: {selectedDepartment.name}
                  {selectedSubDepartment ? ` / ${selectedSubDepartment.name}` : ''}
                  {' / '}
                  {designationOptions.find(item => item.id === form.designationId)?.name}
                </p>
              )}
              <div className="sm:col-span-2 flex justify-end gap-2 border-t border-slate-100 pt-4">
                <button type="button" onClick={() => setShowCreateForm(false)} className="rounded-lg bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-700">Cancel</button>
                <button disabled={saving} type="submit" className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-bold text-white disabled:opacity-60">
                  {saving ? 'Creating...' : 'Create Employee'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
