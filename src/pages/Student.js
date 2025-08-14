import React, { useEffect, useState } from 'react';
import api from '../utils/api';
import { useNavigate } from 'react-router-dom';

const Student = () => {
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'user' });
  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');
  const [editId, setEditId] = useState(null);

  const fetchStudents = async () => {
    try {
      const res = await api.get('/auth/users');
      setStudents(res.data.users);
    } catch (err) {
      console.error('Error fetching students:', err);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    try {
      const payload = {
        name: form.name,
        email: form.email,
        role: typeof form.role === 'string' ? form.role : 'user',
      };
      if (form.password) payload.password = form.password;

      if (editId) {
        await api.put(`/auth/users/${editId}`, payload);
      } else {
        await api.post('/auth/signup', { ...payload, password: form.password });
      }

      setForm({ name: '', email: '', password: '', role: 'user' });
      setEditId(null);
      fetchStudents();
    } catch (err) {
      setError(err.response?.data?.error || 'Submission failed');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this user?')) return;
    try {
      await api.delete(`/auth/users/${id}`);
      fetchStudents();
    } catch (err) {
      console.error('Delete error:', err);
    }
  };

  const handleEdit = (student) => {
    setForm({
      name: student.name,
      email: student.email,
      password: '',
      role: typeof student.role === 'string' ? student.role : 'user',
    });
    setEditId(student.id);
  };

  const filteredStudents = students.filter(s =>
    s.name.toLowerCase().includes(search.toLowerCase()) ||
    s.email.toLowerCase().includes(search.toLowerCase()) ||
    s.role.toLowerCase().includes(search.toLowerCase())
  );
  
  const navigate = useNavigate();

  return (    
    <div style={{ maxWidth: '900px', margin: 'auto', padding: '2rem' }}>
      <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem' }}>
        <button onClick={() => navigate('/')}>Home</button>
        <button onClick={() => navigate('/lessons')}>Lessons</button>
        <button onClick={() => navigate('/categories')}>Categories</button>
        <button onClick={() => navigate('/certificates')}>Certificates</button>
        <button onClick={() => navigate('/courses')}>Courses</button>
     </div>
      <h2>{editId ? 'Edit Student' : 'Add Student'}</h2>

      <form
        onSubmit={handleSubmit}
        style={{ marginBottom: '2rem', display: 'flex', gap: '1rem', flexWrap: 'wrap' }}
      >
        <input
          name="name"
          placeholder="Name"
          value={form.name}
          onChange={handleChange}
          required
        />
        <input
          name="email"
          type="email"
          placeholder="Email"
          value={form.email}
          onChange={handleChange}
          required
        />
        <input
          name="password"
          type="password"
          placeholder={editId ? 'Enter new password (optional)' : 'Password'}
          value={form.password}
          onChange={handleChange}
          required={!editId}
        />
        <select
          id="role"
          name="role"
          value={form.role}
          onChange={handleChange}
          required
        >
          <option value="" disabled>Select role</option>
          <option value="user">User</option>
          <option value="admin">Admin</option>
        </select>

        <button type="submit">{editId ? 'Update' : 'Add'}</button>

        {!editId && (
          <button
            type="button"
            onClick={() => {
              setForm({ name: '', email: '', password: '', role: 'user' });
              setError('');
            }}
          >
            Clear
          </button>
        )}

        {editId && (
          <button
            type="button"
            onClick={() => {
              setEditId(null);
              setForm({ name: '', email: '', password: '', role: 'user' });
            }}
          >
            Cancel
          </button>
        )}
      </form>

      {error && <p style={{ color: 'red' }}>{error}</p>}

      <input
        type="text"
        placeholder="Search by name, email or role"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        style={{ marginBottom: '1rem', width: '100%' }}
      />

      <table border="1" cellPadding="10" width="100%">
        <thead>
          <tr>
            <th>S.No.</th>
            <th>Name</th>
            <th>Email</th>
            <th>Role</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {filteredStudents.map((student, index) => (
            <tr key={student.id}>
              <td>{index + 1}</td>
              <td>{student.name}</td>
              <td>{student.email}</td>
              <td>{student.role}</td>
              <td>
                <button onClick={() => handleEdit(student)}>Edit</button>
                <button onClick={() => handleDelete(student.id)} style={{ marginLeft: '1rem' }}>
                  Delete
                </button>
                <button onClick={() => navigate(`/student/${student.id}`)} style={{ marginLeft: '0.5rem' }}>
                  View
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default Student;
