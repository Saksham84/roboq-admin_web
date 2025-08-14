import React, { useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import AuthContext from '../context/AuthContext';
import api from '../utils/api';

const AdminDashboard = () => {
  const { user, login } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await api.post('/auth/logout');
      await login(); // reset auth context
      navigate('/login');
    } catch (err) {
      console.error('Logout failed:', err);
    }
  };

  const handleAddStudent = () => {
    navigate('/student');
  };

  const handleCourses = () => {
    navigate('/courses');
  };

    const handleCertificate = () => {
    navigate('/certificates');
  };

      const handleOrders = () => {
    navigate('/orders');
  };

  return (
    <div style={styles.container}>
      <h2>Welcome, {user?.name || 'Admin'}</h2>

      <div style={styles.buttonContainer}>
        <button onClick={handleAddStudent} style={styles.button}>
          Student
        </button>
        <button onClick={handleCourses} style={styles.button}>
          Courses
        </button>
        <button onClick={handleCertificate} style={styles.button}>
          Certificate
        </button>
        <button onClick={handleOrders} style={styles.button}>
          Orders
        </button>
        <button
          onClick={handleLogout}
          style={{ ...styles.button, backgroundColor: '#e74c3c' }}
        >
          🚪 Logout
        </button>
      </div>
    </div>
  );
};

const styles = {
  container: {
    textAlign: 'center',
    marginTop: '3rem',
  },
  buttonContainer: {
    marginTop: '2rem',
    display: 'flex',
    justifyContent: 'center',
    gap: '1rem',
  },
  button: {
    padding: '10px 20px',
    fontSize: '16px',
    cursor: 'pointer',
    backgroundColor: '#3498db',
    color: 'white',
    border: 'none',
    borderRadius: '5px',
  },
};

export default AdminDashboard;
