import React, { useEffect } from 'react';
import Home from './pages/home'
import { BrowserRouter, Routes, Route, Navigate } from "react-router";
import OceanSignup from "./pages/signup"
import Signin from './pages/signin'
import Layout from './component/Layout';
import Layout2 from './component/layout2';
import SearchPage from './pages/search';
import NewsAndUpdatePage from './pages/news&update';
import NewsDetail from './pages/NewsDetail';
import Alert from './pages/alert';
import "../src/language/lang";
import { check_auth } from "./Redux/slices/authslice";
import { useDispatch, useSelector } from "react-redux";
import ChangePassword from './pages/ChangePassword';
import SetPassword from './pages/SetPassword';
import Adminpage from './pages/Adminpage';
import AdminNews from './pages/AdminNews';
import AdminUsers from './pages/AdminUsers';
import WaveLoader from './component/WaveLoader';
import { Toaster } from 'react-hot-toast';
import SavedWorkspacesPage from './pages/SavedWorkspaces.jsx';
import ComparisonDashboard from './pages/ComparisonDashboard';
import ComparisonAnalytics from './pages/ComparisonAnalytics';
import FloatTracker from './pages/FloatTracker';







function App() {

  const dispatch = useDispatch();
  const { user, is_authenticated, loading } = useSelector((state) => state.auth)

  useEffect(() => {
    dispatch(check_auth())
  }, [dispatch])

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center text-slate-500 gap-4">

      <WaveLoader />;

    </div>;
  }


  return (
    <BrowserRouter>
      <Toaster position="top-center" reverseOrder={false} />
      <Routes>
        <Route path="/signup" element={is_authenticated ? <Navigate to="/" /> : <OceanSignup />} />
        <Route path="/signin" element={is_authenticated ? <Navigate to="/" /> : <Signin />} />
        <Route element={<Layout />}>
          <Route path="/" element={<Home />} />
          <Route path="/change-password" element={<ChangePassword />} />
          <Route path="/set-password" element={<SetPassword />} />
        </Route>
        <Route element={<Layout2 />}>
          <Route path="/search" element={<SearchPage />} />
          <Route path="/news&update" element={<NewsAndUpdatePage />} />
          <Route path="/news/:id" element={<NewsDetail />} />
          <Route path="/alerts" element={<Alert />} />
          <Route path="/admin" element={<Adminpage />} />
          <Route path="/admin/news" element={<AdminNews />} />
          <Route path="/admin/users" element={<AdminUsers />} />
          <Route path="/comparison" element={<ComparisonDashboard />} />
          <Route path="/compare/analytics" element={<ComparisonAnalytics />} />
          <Route path="/workspaces" element={<SavedWorkspacesPage />} />
          <Route path="/tracker" element={<FloatTracker />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App;
