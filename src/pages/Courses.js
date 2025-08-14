import React, { useEffect, useState, useRef } from 'react';
import api from '../utils/api';
import { useNavigate } from 'react-router-dom';
import Select from 'react-select';
import CreatableSelect from 'react-select/creatable';

const Courses = () => {
  const [form, setForm] = useState({
    title: '',
    description: '',
    longDescription: '',
    instructor: '',
    imageFile: null,
    imageHint: '',
    category: null,
    tags: [],
    price: '',
  });

  const [courses, setCourses] = useState([]);
  const [allCategories, setAllCategories] = useState([]);
  const [editId, setEditId] = useState(null);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    fetchCourses();
    fetchCategories();
  }, []);

  const fetchCourses = async () => {
    try {
      setLoading(true);
      const res = await api.get('/courses');
      setCourses(res.data);
    } catch (err) {
      console.error('Error fetching courses:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const res = await api.get('/categories');
      const options = res.data.map(cat => ({
        value: cat.name,
        label: cat.name,
        id: cat.id,
      }));
      setAllCategories(options);
    } catch (err) {
      console.error('Error fetching categories:', err);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  const handleCategoryChange = (selectedOption) => {
    setForm(prev => ({ ...prev, category: selectedOption }));
  };

  const handleTagsChange = (selectedOptions) => {
    setForm(prev => ({ ...prev, tags: selectedOptions || [] }));
  };

  const validateForm = () => {
    if (
      !form.title ||
      !form.description ||
      !form.longDescription ||
      !form.instructor ||
      !form.imageHint ||
      !form.category ||
      form.tags.length === 0 ||
      (!editId && !form.imageFile) ||
      !form.price || isNaN(form.price) || parseFloat(form.price) < 0 
    ) {
      setError('Please fill all the fields including image and tags.');
      return false;
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!validateForm()) return;
    setLoading(true);

    try {
      const data = new FormData();
      data.append('title', form.title);
      data.append('description', form.description);
      data.append('longDescription', form.longDescription);
      data.append('instructor', form.instructor);
      data.append('imageHint', form.imageHint);
      data.append('tags', JSON.stringify(form.tags.map(tag => tag.value)));
      data.append('category_id', form.category?.id || '');
      data.append('price', form.price);

      if (form.imageFile) {
        data.append('image', form.imageFile);
      }

      if (editId) {
        await api.put(`/courses/${editId}`, data, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
      } else {
        await api.post('/courses', data, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
      }

      resetForm();
      fetchCourses();
    } catch (err) {
      setError(err.response?.data?.error || 'Submission failed');
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setForm({
      title: '',
      description: '',
      longDescription: '',
      instructor: '',
      imageFile: null,
      imageHint: '',
      category: null,
      tags: [],
      price: ''
    });
    if (fileInputRef.current) fileInputRef.current.value = '';
    setEditId(null);
    setError('');
  };

  const handleEdit = (course) => {
    setForm({
      title: course.title,
      description: course.description,
      longDescription: course.longDescription,
      instructor: course.instructor,
      imageFile: null,
      imageHint: course.imageHint,
      category: course.category?.name
        ? {
            label: course.category.name,
            value: course.category.name,
            id: course.category.id,
          }
        : null,
      tags: Array.isArray(course.tags)
        ? course.tags.map(tag => ({ label: tag, value: tag }))
        : [],
      price: course.price || '',
    });
    if (fileInputRef.current) fileInputRef.current.value = '';
    setEditId(course.id);
    setError('');
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this course?')) return;
    try {
      setLoading(true);
      await api.delete(`/courses/${id}`);
      fetchCourses();
    } catch (err) {
      console.error('Delete failed:', err);
    } finally {
      setLoading(false);
    }
  };

  const filteredCourses = courses.filter(c =>
    c.title.toLowerCase().includes(search.toLowerCase()) ||
    c.instructor.toLowerCase().includes(search.toLowerCase()) ||
    (c.category?.name?.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div style={{ maxWidth: '900px', margin: 'auto', padding: '2rem' }}>
      <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem' }}>
        <button onClick={() => navigate('/')}>Home</button>
        <button onClick={() => navigate('/lessons')}>Lessons</button>
        <button onClick={() => navigate('/categories')}>Categories</button>
        <button onClick={() => navigate('/certificates')}>Certificates</button>
        <button onClick={() => navigate('/student')}>Student</button>
      </div>

      <h2>{editId ? 'Edit Course' : 'Add Course'}</h2>

      <form
        onSubmit={handleSubmit}
        style={{ marginBottom: '2rem', display: 'flex', gap: '1rem', flexWrap: 'wrap' }}
      >
        <input name="title" placeholder="Title *" value={form.title} onChange={handleChange} required />
        <input name="description" placeholder="Short Description *" value={form.description} onChange={handleChange} required />
        <textarea name="longDescription" placeholder="Long Description *" value={form.longDescription} onChange={handleChange} required />
        <input name="instructor" placeholder="Instructor *" value={form.instructor} onChange={handleChange} required />
        <input
          type="file"
          accept="image/*"
          ref={fileInputRef}
          onChange={(e) => setForm(prev => ({ ...prev, imageFile: e.target.files[0] }))}
          {...(!editId ? { required: true } : {})}
        />
        <input name="imageHint" placeholder="Image Hint *" value={form.imageHint} onChange={handleChange} required />

        <div style={{ width: '100%' }}>
          <label>Category *</label>
          <Select
            options={allCategories}
            value={form.category}
            onChange={handleCategoryChange}
            placeholder="Select category..."
            required
          />
        </div>

        <div style={{ width: '100%' }}>
          <label>Tags *</label>
          <CreatableSelect
            isMulti
            placeholder="Enter tags..."
            value={form.tags}
            onChange={handleTagsChange}
          />
        </div>

        <input
          name="price"
          type="number"
          min="0"
          step="0.01"
          placeholder="Course Price *"
          value={form.price}
          onChange={handleChange}
          required
        />

        <button type="submit" disabled={loading}>
          {loading ? (editId ? 'Updating...' : 'Adding...') : editId ? 'Update' : 'Add'}
        </button>

        {!editId && (
          <button type="button" onClick={resetForm} disabled={loading}>
            Clear
          </button>
        )}
        {editId && (
          <button type="button" onClick={resetForm} disabled={loading}>
            Cancel
          </button>
        )}
      </form>

      {error && <p style={{ color: 'red' }}>{error}</p>}
      {loading && <p style={{ color: 'blue' }}>Loading...</p>}

      <input
        type="text"
        placeholder="Search by title, instructor or category"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        style={{ marginBottom: '1rem', width: '100%' }}
      />

      <table border="1" cellPadding="10" width="100%">
        <thead>
          <tr>
            <th>S.No.</th>
            <th>Title</th>
            <th>Instructor</th>
            <th>Category</th>
            <th>Tags</th>
            <th>Price</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {filteredCourses.map((course, index) => (
            <tr key={course.id}>
              <td>{index + 1}</td>
              <td>{course.title}</td>
              <td>{course.instructor}</td>
              <td>{course.category?.name || ''}</td>
              <td>{Array.isArray(course.tags) ? course.tags.join(', ') : ''}</td>
              <td>₹{course.price}</td>
              <td>
                <button onClick={() => handleEdit(course)} disabled={loading}>Edit</button>
                <button onClick={() => handleDelete(course.id)} disabled={loading} style={{ marginLeft: '0.5rem' }}>
                  Delete
                </button>
                <button
                  onClick={() => alert(JSON.stringify(course, null, 2))}
                  style={{ marginLeft: '0.5rem' }}
                  disabled={loading}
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

export default Courses;
