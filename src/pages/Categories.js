import React, { useEffect, useState } from 'react';
import api from '../utils/api';
import { useNavigate } from 'react-router-dom';

const Categories = () => {
  const [form, setForm] = useState({ name: '', slug: '' });
  const [categories, setCategories] = useState([]);
  const [editSlug, setEditSlug] = useState(null);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');

  const navigate = useNavigate();

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const res = await api.get('/categories');
      setCategories(res.data);
    } catch (err) {
      console.error('Failed to fetch categories:', err);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const payload = {
      name: form.name,
      slug: form.slug || form.name.toLowerCase().replace(/\s+/g, '-'),
    };

    try {
      if (editSlug) {
        await api.put(`/categories/${editSlug}`, payload);
      } else {
        await api.post('/categories', payload);
      }
      setForm({ name: '', slug: '' });
      setEditSlug(null);
      fetchCategories();
    } catch (err) {
      setError(err.response?.data?.error || 'Submission failed');
    }
  };

  const handleEdit = (category) => {
    setForm({ name: category.name, slug: category.slug });
    setEditSlug(category.slug);
  };

  const handleDelete = async (slug) => {
    if (!window.confirm('Delete this category?')) return;
    try {
      await api.delete(`/categories/${slug}`);
      fetchCategories();
    } catch (err) {
      console.error('Delete failed:', err);
    }
  };

  const filteredCategories = categories.filter((cat) =>
    cat.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div style={{ maxWidth: '800px', margin: 'auto', padding: '2rem' }}>
      {/* Nav */}
      <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem' }}>
        <button onClick={() => navigate('/')}>Home</button>
        <button onClick={() => navigate('/lessons')}>Lessons</button>
        <button onClick={() => navigate('/courses')}>Courses</button>
        <button onClick={() => navigate('/certificates')}>Certificates</button>
        <button onClick={() => navigate('/student')}>Student</button>
      </div>

      <h2>{editSlug ? 'Edit Category' : 'Add Category'}</h2>

      <form onSubmit={handleSubmit} style={{ marginBottom: '2rem', display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
        <input
          name="name"
          placeholder="Category Name"
          value={form.name}
          onChange={handleChange}
          required
        />
        <input
          name="slug"
          placeholder="Slug (optional)"
          value={form.slug}
          onChange={handleChange}
        />
        <button type="submit">{editSlug ? 'Update' : 'Add'}</button>

        {(editSlug || form.name || form.slug) && (
          <button
            type="button"
            onClick={() => {
              setForm({ name: '', slug: '' });
              setEditSlug(null);
            }}
          >
            Cancel
          </button>
        )}
      </form>

      {error && <p style={{ color: 'red' }}>{error}</p>}

      <input
        type="text"
        placeholder="Search categories"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        style={{ marginBottom: '1rem', width: '100%' }}
      />

      <table border="1" cellPadding="10" width="100%">
        <thead>
          <tr>
            <th>S.No.</th>
            <th>Name</th>
            <th>Slug</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {filteredCategories.map((cat, index) => (
            <tr key={cat.slug}>
              <td>{index + 1}</td>
              <td>{cat.name}</td>
              <td>{cat.slug}</td>
              <td>
                <button onClick={() => handleEdit(cat)}>Edit</button>
                <button onClick={() => handleDelete(cat.slug)} style={{ marginLeft: '0.5rem' }}>
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default Categories;
