import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";

import MainLayout from "./layouts/MainLayouts";
import Dashboard from "./pages/dashboard";
import UserManagement from "./pages/usermanagement";
import ContentManagement from "./pages/contentmanagement";
import SubscriptionManagement from "./pages/subscriptionmanagement";
import ReportedComments from "./pages/reportedcomments";
import MonetizationManagement from "./pages/monetizationmanagement";
import PostsManagement from "./pages/postsmanagement";
import SignIn from "./pages/signin";

import { SearchProvider } from "./context/SearchContext";
import "./App.css";
import { ToastContainer } from "react-toastify";
import { AuthProvider } from "./context/AuthContext";

function App() {
  return (
    <AuthProvider>
      <>
        <SearchProvider>
          <Routes>
            {/* Public Route */}
            <Route path="/" element={<SignIn />} />

            {/* Layout Routes */}
            <Route element={<MainLayout />}>
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/users-management" element={<UserManagement />} />
              <Route path="/content-management" element={<ContentManagement />} />
              <Route path="/subscription-management" element={<SubscriptionManagement />} />
              <Route path="/reported-comments" element={<ReportedComments />} />
              <Route path="/monetization-management" element={<MonetizationManagement />} />
              <Route path="/posts-management" element={<PostsManagement />} />
            </Route>
          </Routes>
        </SearchProvider>
        <ToastContainer
          position="top-right"
          autoClose={3000}
          pauseOnHover
          closeOnClick
        />
      </>
    </AuthProvider>
  );
}

export default App;
