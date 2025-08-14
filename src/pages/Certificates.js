import React, { useEffect, useState, useRef } from 'react';
import api from '../utils/api';
import { useNavigate } from 'react-router-dom';

const Certificates = () => {
  const [form, setForm] = useState({
    studentId: '',
    courseTitle: '',
    dateIssued: '',
    courseCertificate: null,
  });

  const [certificates, setCertificates] = useState([]);
  const [students, setStudents] = useState([]);
  const [editId, setEditId] = useState(null);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    fetchCertificates();
    fetchStudents();
  }, []);

  const fetchCertificates = async () => {
    try {
      const res = await api.get('/certificates');
      setCertificates(res.data);
    } catch (err) {
      console.error('Error fetching certificates:', err);
    }
  };

  const fetchStudents = async () => {
    try {
      const res = await api.get('/auth/users');
      const filtered = res.data.users.filter((user) => user.role === 'user');
      setStudents(filtered);
    } catch (err) {
      console.error('Error fetching students:', err);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    setForm((prev) => ({ ...prev, courseCertificate: file }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (
      !form.studentId ||
      !form.courseTitle ||
      !form.dateIssued ||
      (!form.courseCertificate && !editId)
    ) {
      return setError('All fields including student and certificate image are required.');
    }

    try {
      setLoading(true);
      const data = new FormData();
      data.append('studentId', form.studentId);
      data.append('courseTitle', form.courseTitle);
      data.append('dateIssued', form.dateIssued);
      if (form.courseCertificate) {
        data.append('courseCertificate', form.courseCertificate);
      }

      if (editId) {
        await api.put(`/certificates/${editId}`, data, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
      } else {
        await api.post('/certificates', data, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
      }

      setForm({ studentId: '', courseTitle: '', dateIssued: '', courseCertificate: null });
      if (fileInputRef.current) fileInputRef.current.value = '';
      setEditId(null);
      fetchCertificates();
    } catch (err) {
      setError(err.response?.data?.error || 'Submission failed');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (certificate) => {
    setForm({
      studentId: certificate.studentId || '',
      courseTitle: certificate.courseTitle,
      dateIssued: certificate.dateIssued,
      courseCertificate: null,
    });
    if (fileInputRef.current) fileInputRef.current.value = '';
    setEditId(certificate.id);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this certificate?')) return;
    try {
      await api.delete(`/certificates/${id}`);
      fetchCertificates();
    } catch (err) {
      console.error('Delete failed:', err);
    }
  };

  const filtered = certificates.filter((c) =>
    c.courseTitle.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div style={{ maxWidth: '900px', margin: 'auto', padding: '2rem' }}>
      <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem' }}>
        <button onClick={() => navigate('/')}>Home</button>
        <button onClick={() => navigate('/lessons')}>Lessons</button>
        <button onClick={() => navigate('/categories')}>Categories</button>
        <button onClick={() => navigate('/courses')}>Courses</button>
        <button onClick={() => navigate('/student')}>Student</button>
      </div>

      <h2>{editId ? 'Edit Certificate' : 'Add Certificate'}</h2>

      <form
        onSubmit={handleSubmit}
        style={{ marginBottom: '2rem', display: 'flex', gap: '1rem', flexWrap: 'wrap' }}
      >
        <select
          name="studentId"
          value={form.studentId}
          onChange={handleChange}
          required
          style={{ flex: '1 1 100%' }}
        >
          <option value="">Select Student</option>
          {students.map((student) => (
            <option key={student.id} value={student.id}>
              {student.name}
            </option>
          ))}
        </select>

        <input
          name="courseTitle"
          placeholder="Course Title"
          value={form.courseTitle}
          onChange={handleChange}
          required
        />
        <input
          name="dateIssued"
          type="date"
          placeholder="Date Issued"
          value={form.dateIssued}
          onChange={handleChange}
          required
        />
        <input
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          ref={fileInputRef}
          required={!editId}
        />

        <button type="submit" disabled={loading}>
          {loading ? (editId ? 'Updating...' : 'Adding...') : editId ? 'Update' : 'Add'}
        </button>

        {(editId || form.courseTitle || form.dateIssued || form.courseCertificate || form.studentId) && (
          <button
            type="button"
            onClick={() => {
              setEditId(null);
              setForm({ studentId: '', courseTitle: '', dateIssued: '', courseCertificate: null });
              if (fileInputRef.current) fileInputRef.current.value = '';
            }}
          >
            Cancel
          </button>
        )}
      </form>

      {error && <p style={{ color: 'red' }}>{error}</p>}

      <input
        type="text"
        placeholder="Search by course title"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        style={{ marginBottom: '1rem', width: '100%' }}
      />

      <table border="1" cellPadding="10" width="100%">
        <thead>
          <tr>
            <th>S.No.</th>
            <th>Student</th>
            <th>Course Title</th>
            <th>Date Issued</th>
            <th>Certificate Image</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {filtered.map((certificate, index) => (
            <tr key={certificate.id}>
              <td>{index + 1}</td>
              <td>{certificate.studentName || 'N/A'}</td>
              <td>{certificate.courseTitle}</td>
              <td>{certificate.dateIssued}</td>
              <td>
                {certificate.courseCertificate ? (
                  <img src={certificate.courseCertificate} alt="Certificate" width="100" />
                ) : (
                  'N/A'
                )}
              </td>
              <td>
                <button onClick={() => handleEdit(certificate)}>Edit</button>
                <button
                  onClick={() => handleDelete(certificate.id)}
                  style={{ marginLeft: '0.5rem' }}
                >
                  Delete
                </button>
                <button
                  onClick={() => alert(JSON.stringify(certificate, null, 2))}
                  style={{ marginLeft: '0.5rem' }}
                >
                  More
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default Certificates;
