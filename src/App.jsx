import React from 'react';
import { Routes, Route } from 'react-router-dom';
import HomePage from './pages/HomePage';
import Home from './pages/Home';
import BlogDetail from './pages/BlogDetail';
import Login from './pages/Login.tsx';
import UserProfile from './pages/UserProfile';
import AdminPosts from './pages/AdminPosts';
import AdminEditor from './pages/AdminEditor';
import ScrollToTop from './components/ScrollToTop';

function App() {
  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/blog" element={<Home />} />
        <Route path="/blog/:title" element={<BlogDetail />} />
        <Route path="/blog/user" element={<UserProfile />} />
        <Route path="/blog/admin/posts" element={<AdminPosts />} />
        <Route path="/blog/admin/editor" element={<AdminEditor />} />
        <Route path="/blog/admin/editor/:id" element={<AdminEditor />} />
        <Route path="/login" element={<Login />} />
      </Routes>
    </>
  );
}

export default App;
