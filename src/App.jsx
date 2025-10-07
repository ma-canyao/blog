import React from 'react';
import { Routes, Route } from 'react-router-dom';
import HomePage from './pages/HomePage';
import Home from './pages/Home';
import BlogDetail from './pages/BlogDetail';
import Login from './pages/Login.tsx';
import ResetPassword from './pages/ResetPassword.tsx';
import UserProfile from './pages/UserProfile';
import AdminPosts from './pages/AdminPosts';
import AdminEditor from './pages/AdminEditor';
import AdminDashboard from './pages/AdminDashboard';
import AdminMusic from './pages/AdminMusic';
import AdminAlbums from './pages/AdminAlbums';
import AdminAlbumPhotos from './pages/AdminAlbumPhotos';
import AdminPermissions from './pages/AdminPermissions';
import AdminUsers from './pages/AdminUsers';
import AdminFriendLinks from './pages/AdminFriendLinks';
import FriendLinks from './pages/FriendLinks';
import AlbumHome from './pages/AlbumHome';
import Album from './pages/Album';
import ScrollToTop from './components/ScrollToTop';
import { MusicPlayerProvider } from './contexts/MusicPlayerContext.tsx';

function App() {
  return (
    <MusicPlayerProvider>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/blog" element={<Home />} />
        <Route path="/blog/:title" element={<BlogDetail />} />
        <Route path="/blog/user" element={<UserProfile />} />
        <Route path="/blog/admin/posts" element={<AdminPosts />} />
        <Route path="/blog/admin/editor" element={<AdminEditor />} />
        <Route path="/blog/admin/editor/:id" element={<AdminEditor />} />
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/admin/music" element={<AdminMusic />} />
        <Route path="/admin/albums" element={<AdminAlbums />} />
        <Route path="/admin/albums/:albumId/photos" element={<AdminAlbumPhotos />} />
        <Route path="/admin/permissions" element={<AdminPermissions />} />
        <Route path="/admin/users" element={<AdminUsers />} />
        <Route path="/admin/friend-links" element={<AdminFriendLinks />} />
        <Route path="/friend-links" element={<FriendLinks />} />
        <Route path="/album" element={<AlbumHome />} />
        <Route path="/album/:slug" element={<Album />} />
        <Route path="/login" element={<Login />} />
        <Route path="/reset-password" element={<ResetPassword />} />
      </Routes>
    </MusicPlayerProvider>
  );
}

export default App;
