import './App.css';
import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Login from './pages/AdminLogin';
import Dashboard from './pages/AdminDashboard';
import Student from './pages/Student';
import Courses from './pages/Courses';
import Categories from './pages/Categories';
import Lessons from './pages/Lessons';
import Certificates from './pages/Certificates';
import StudentDetail from './pages/StudentDetail';
import AdminRoute from './components/AdminRoute';
import Orders from './pages/Orders';
import { AuthProvider } from './context/AuthContext';

function App() {
  return (
    <AuthProvider>
      <Router basename="/admin">
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/" element={ <AdminRoute> <Dashboard /> </AdminRoute> }/>
          <Route path="/student" element={ <AdminRoute> <Student /> </AdminRoute> }/>
          <Route path="/courses" element={ <AdminRoute> <Courses /> </AdminRoute> }/>
          <Route path="/categories" element={ <AdminRoute> <Categories /> </AdminRoute> }/>
          <Route path="/lessons" element={ <AdminRoute> <Lessons /> </AdminRoute> }/>
          <Route path="/certificates" element={ <AdminRoute> <Certificates /> </AdminRoute> }/>
          <Route path="/student/:id" element={ <AdminRoute> <StudentDetail /> </AdminRoute> }/>
          <Route path="/orders" element={ <AdminRoute> <Orders /> </AdminRoute> }/>
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
