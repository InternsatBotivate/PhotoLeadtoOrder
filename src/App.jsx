import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './contexts/AuthContext';
import Login from './pages/Login';

import Dashboard from './pages/admin/Dashboard';
import Lead from './pages/admin/Lead';
import Requirement from './pages/admin/Requirement';
import Sample from './pages/admin/Sample';
import Quotation from './pages/admin/Quotation';
import Negotiation from './pages/admin/Negotiation';
import FinalDecision from './pages/admin/FinalDecision';
import OrderPlace from './pages/admin/OrderPlace';
import SearchPhotographers from './pages/admin/SearchPhotographers';
import Payment from './pages/admin/Payment';
import UploadImage from './pages/admin/UploadImage';
import Editing from './pages/admin/Editing';
import QualityCheck from './pages/admin/QualityCheck';
import FinalDelivery from './pages/admin/FinalDelivery';


import AdminLayout from './layouts/AdminLayout';

// Helper to get first accessible page based on user's page access
const getFirstAccessiblePage = (user) => {
  if (!user) return '/login';
  return '/admin/dashboard';
};

function App() {
  const { user } = useAuth();

  return (
    <Routes>
      {/* LOGIN */}
      <Route
        path="/login"
        element={user ? <Navigate to={getFirstAccessiblePage(user)} /> : <Login />}
      />

      {/* ADMIN ROUTES */}
      <Route path="/admin" element={<AdminLayout />}>
        <Route index element={<Navigate to={getFirstAccessiblePage(user)} replace />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="lead" element={<Lead />} />
        <Route path="requirement" element={<Requirement />} />
        <Route path="sample" element={<Sample />} />
        <Route path="quotation" element={<Quotation />} />
        <Route path="negotiation" element={<Negotiation />} />
        <Route path="final-decision" element={<FinalDecision />} />
        <Route path="order-place" element={<OrderPlace />} />
        <Route path="search-photographers" element={<SearchPhotographers />} />
        <Route path="payment" element={<Payment />} />
        <Route path="upload-image" element={<UploadImage />} />
        <Route path="editing" element={<Editing />} />
        <Route path="quality-check" element={<QualityCheck />} />
        <Route path="final-delivery" element={<FinalDelivery />} />

      </Route>

      {/* ROOT */}
      <Route
        path="/"
        element={
          user
            ? <Navigate to={getFirstAccessiblePage(user)} />
            : <Navigate to="/login" />
        }
      />
    </Routes>
  );
}

export default App;
