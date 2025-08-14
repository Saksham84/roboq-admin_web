import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../utils/api';

const StudentDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [student, setStudent] = useState(null);
  const [enrollments, setEnrollments] = useState([]);
  const [courses, setCourses] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const userRes = await api.get(`/auth/users/${id}`);
        setStudent(userRes.data.user);

        const enrollRes = await api.get(`/auth/users/${id}/enrollments`);
        setEnrollments(enrollRes.data.courses || []);

        const allCoursesRes = await api.get(`/courses`);
        setCourses(allCoursesRes.data || []);

        setError('');
      } catch (err) {
        console.error(err);
        setError('Failed to load data');
      }
    };

    fetchData();
  }, [id]);

  const handleAddEnrollment = async () => {
    try {
      if (!selectedCourse) return;

      await api.post('/courses/enrollments', {
        user_id: parseInt(id),
        course_id: parseInt(selectedCourse),
      });

      setSelectedCourse('');
      setSuccess('Course enrolled successfully!');
      setError('');
      // Refresh data
      const enrollRes = await api.get(`/auth/users/${id}/enrollments`);
      setEnrollments(enrollRes.data.courses || []);
    } catch (err) {
      console.error(err);
      setSuccess('');
      setError('Failed to enroll in course');
    }
  };

  const handleRemoveEnrollment = async (courseId) => {
    try {
      await api.delete(`/courses/enrollments/${id}/${courseId}`);

      setSuccess('Course removed successfully!');
      setError('');
      // Refresh data
      const enrollRes = await api.get(`/auth/users/${id}/enrollments`);
      setEnrollments(enrollRes.data.courses || []);
    } catch (err) {
      console.error(err);
      setSuccess('');
      setError('Failed to remove course');
    }
  };

  if (error) return <p style={{ color: 'red' }}>{error}</p>;
  if (!student) return <p>Loading...</p>;

  return (
    <div style={{ maxWidth: '700px', margin: 'auto', padding: '2rem' }}>
      <button onClick={() => navigate('/student')} style={{ marginBottom: '1rem' }}>
        ⬅ Back to Students
      </button>

      <h2>User Details</h2>
      <img 
        src={student.avatarUrl?.startsWith("/assets")
            ? `${process.env.REACT_APP_BASE_URL}${student.avatarUrl}`
            : student.avatarUrl|| "https://placehold.co/128x128?text=User"
        } 
        alt="Avatar" width="128" height="128" />
      <ul>
        <li><strong>ID:</strong> {student.id}</li>
        <li><strong>Name:</strong> {student.name}</li>
        <li><strong>Email:</strong> {student.email}</li>
        <li><strong>Role:</strong> {student.role}</li>
        <li><strong>Created At:</strong> {new Date(student.created_at).toLocaleString()}</li>
      </ul>

      <h3 style={{ marginTop: '2rem' }}>Enrolled Courses</h3>

      <div style={{ marginBottom: '1rem' }}>
        <select value={selectedCourse} onChange={e => setSelectedCourse(e.target.value)}>
          <option value="">Select a course</option>
          {courses.map(course => (
            <option key={course.id} value={course.id}>
              {course.title}
            </option>
          ))}
        </select>
        <button 
          onClick={handleAddEnrollment} 
          style={{ marginLeft: '1rem' }} 
          disabled={!selectedCourse}
        >
          Add Course
        </button>
      </div>

      {success && <p style={{ color: 'green' }}>{success}</p>}
      {error && <p style={{ color: 'red' }}>{error}</p>}

      {enrollments.length === 0 ? (
        <p>This user is not enrolled in any courses.</p>
      ) : (
        <ul>
          {enrollments.map(course => (
            <li key={course.id}>
              <strong>{course.title}</strong> ({course.description})
              <button
                onClick={() => handleRemoveEnrollment(course.id)}
                style={{ marginLeft: '1rem', color: 'red' }}
              >
                Remove
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default StudentDetail;
