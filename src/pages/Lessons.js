import React, { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';

const Lessons = () => {
  const [form, setForm] = useState({
    title: '',
    duration: '',
    content: '',
    videoFile: null,
    course_id: '', // new field
  });

  const [lessons, setLessons] = useState([]);
  const [courses, setCourses] = useState([]);
  const [showCourseDropdown, setShowCourseDropdown] = useState(false);

  const [editId, setEditId] = useState(null);
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const fileInputRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    fetchLessons();
    fetchCourses();
  }, []);

  const fetchLessons = async () => {
    try {
      const res = await api.get('/lessons');
      setLessons(res.data);
    } catch (err) {
      console.error('Error fetching lessons:', err);
    }
  };

  const fetchCourses = async () => {
    try {
      const res = await api.get('/courses');
      setCourses(res.data);
    } catch (err) {
      console.error('Error fetching courses:', err);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e) => {
    setForm((prev) => ({ ...prev, videoFile: e.target.files[0] }));
  };

  const handleCourseSelect = (id) => {
    setForm((prev) => ({ ...prev, course_id: id }));
    setShowCourseDropdown(false);
  };

  const resetForm = () => {
    setForm({
      title: '',
      duration: '',
      content: '',
      videoFile: null,
      course_id: '',
    });
    if (fileInputRef.current) fileInputRef.current.value = '';
    setEditId(null);
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (!form.title || !form.duration || !form.content || (!form.videoFile && !editId) || !form.course_id) {
      setError('All fields including course and video are required.');
      setLoading(false);
      return;
    }

    try {
      const data = new FormData();
      data.append('title', form.title);
      data.append('duration', form.duration);
      data.append('content', form.content);
      data.append('course_id', form.course_id);
      if (form.videoFile) data.append('video', form.videoFile);

      if (editId) {
        await api.put(`/lessons/${editId}`, data, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
      } else {
        await api.post('/lessons', data, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
      }

      resetForm();
      fetchLessons();
    } catch (err) {
      setError(err.response?.data?.error || 'Submission failed');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (lesson) => {
    setForm({
      title: lesson.title,
      duration: lesson.duration,
      content: lesson.content,
      videoFile: null,
      course_id: lesson.course_id || '',
    });
    if (fileInputRef.current) fileInputRef.current.value = '';
    setEditId(lesson.id);
    setError('');
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this lesson?')) return;
    try {
      await api.delete(`/lessons/${id}`);
      fetchLessons();
    } catch (err) {
      console.error('Delete failed:', err);
    }
  };

  const filteredLessons = lessons.filter((lesson) =>
    lesson.title.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div style={{ maxWidth: '900px', margin: 'auto', padding: '2rem' }}>
      <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem' }}>
        <button onClick={() => navigate('/')}>Home</button>
        <button onClick={() => navigate('/courses')}>Courses</button>
        <button onClick={() => navigate('/categories')}>Categories</button>
        <button onClick={() => navigate('/certificates')}>Certificates</button>
        <button onClick={() => navigate('/student')}>Student</button>
      </div>

      <h2>{editId ? 'Edit Lesson' : 'Add Lesson'}</h2>

      {loading && (
        <div style={{ marginBottom: '1rem', textAlign: 'center' }}>
          <div className="spinner" />
          <p style={{ color: 'blue' }}>Uploading... Please wait.</p>
        </div>
      )}

      <form onSubmit={handleSubmit} style={{ marginBottom: '2rem', display: 'flex', flexWrap: 'wrap', gap: '1rem' }}>
        <input name="title" placeholder="Title" value={form.title} onChange={handleChange} required />
        <input name="duration" placeholder="Duration (e.g. 10 min)" value={form.duration} onChange={handleChange} required />
        <textarea name="content" placeholder="Lesson content" value={form.content} onChange={handleChange} required />

        {/* Course Dropdown */}
        <div style={{ position: 'relative', width: '100%' }}>
          <div style={{ display: 'flex' }}>
            <input
              type="text"
              placeholder="Select Course"
              value={courses.find((c) => c.id === form.course_id)?.title || ''}
              readOnly
              style={{ flex: 1 }}
              onClick={() => setShowCourseDropdown((prev) => !prev)}
              required
            />
            <button type="button" onClick={() => setShowCourseDropdown((prev) => !prev)}>▼</button>
          </div>
          {showCourseDropdown && (
            <ul style={{
              position: 'absolute',
              top: '100%',
              left: 0,
              right: 0,
              backgroundColor: 'white',
              border: '1px solid #ccc',
              zIndex: 10,
              maxHeight: '150px',
              overflowY: 'auto',
              listStyle: 'none',
              padding: '0.5rem',
              margin: 0,
            }}>
              {courses.map((course) => (
                <li
                  key={course.id}
                  style={{ padding: '0.25rem 0', cursor: 'pointer' }}
                  onClick={() => handleCourseSelect(course.id)}
                >
                  {course.title}
                </li>
              ))}
            </ul>
          )}
        </div>

        <input type="file" accept="video/*" ref={fileInputRef} onChange={handleFileChange} required={!editId} />

        <button type="submit" disabled={loading}>{editId ? 'Update' : 'Add'}</button>
        <button type="button" onClick={resetForm} disabled={loading}>{editId ? 'Cancel' : 'Clear'}</button>
      </form>

      {error && <p style={{ color: 'red' }}>{error}</p>}

      <input
        type="text"
        placeholder="Search lessons"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        style={{ marginBottom: '1rem', width: '100%' }}
      />

      <table border="1" cellPadding="10" width="100%">
        <thead>
          <tr>
            <th>S.No.</th>
            <th>Title</th>
            <th>Duration</th>
            <th>Course</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {filteredLessons.map((lesson, index) => (
            <tr key={lesson.id}>
              <td>{index + 1}</td>
              <td>{lesson.title}</td>
              <td>{lesson.duration}</td>
              <td>{courses.find((c) => c.id === lesson.course_id)?.title || 'N/A'}</td>
              <td>
                <button onClick={() => handleEdit(lesson)}>Edit</button>
                <button onClick={() => handleDelete(lesson.id)} style={{ marginLeft: '0.5rem' }}>Delete</button>
                {lesson.videoUrl && (
                  <a href={lesson.videoUrl} target="_blank" rel="noopener noreferrer" style={{ marginLeft: '0.5rem' }}>
                    Watch
                  </a>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Spinner CSS */}
      <style>{`
        .spinner {
          margin: 0 auto;
          border: 4px solid #ccc;
          border-top: 4px solid #007bff;
          border-radius: 50%;
          width: 30px;
          height: 30px;
          animation: spin 0.8s linear infinite;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

export default Lessons;
