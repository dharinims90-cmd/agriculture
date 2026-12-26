import React from 'react';
import { BrowserRouter, Navigate, Route, Routes, useParams } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import { AuthProvider } from './context/AuthContext';
import { LanguageProvider } from './context/LanguageContext';
import ProtectedRoute from './components/ProtectedRoute';
import AIAssistantWidget from './components/AIAssistantWidget';

import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import MarketplacePage from './pages/MarketplacePage';
import ProductDetailPage from './pages/ProductDetailPage';
import LiveBiddingPage from './pages/LiveBiddingPage';
import EquipmentMarketplacePage from './pages/EquipmentMarketplacePage';
import MarketIntelligencePage from './pages/MarketIntelligencePage';

import {
  FarmerAIPage,
  FarmerAddProductPage,
  FarmerBidsPage,
  FarmerDashboardHome,
  FarmerProductsPage,
  FarmerProfilePage,
  FarmerRewardsPage,
  FarmerTransactionsPage,
  NotificationsView,
  farmerNavItems,
} from './dashboards/FarmerDashboard';
import {
  BuyerBidsPage,
  BuyerDashboardHome,
  BuyerProfilePage,
  BuyerPurchasesPage,
  BuyerWalletPage,
  buyerNavItems,
} from './dashboards/BuyerDashboard';
import AdminDashboard from './dashboards/AdminDashboard';

function EditProductWrapper() {
  const { id } = useParams();
  return <FarmerAddProductPage editId={Number(id)} />;
}

export default function App() {
  return (
    <LanguageProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/marketplace" element={<MarketplacePage />} />
            <Route path="/products/:id" element={<ProductDetailPage />} />
            <Route path="/products/:id/bid" element={<LiveBiddingPage />} />
            <Route path="/equipment" element={<EquipmentMarketplacePage />} />
            <Route path="/market-intelligence" element={<MarketIntelligencePage />} />

            {/* Farmer Protected Routes */}
            <Route path="/farmer/dashboard" element={<ProtectedRoute allowedRoles={['FARMER']}><FarmerDashboardHome /></ProtectedRoute>} />
            <Route path="/farmer/products" element={<ProtectedRoute allowedRoles={['FARMER']}><FarmerProductsPage /></ProtectedRoute>} />
            <Route path="/farmer/add-product" element={<ProtectedRoute allowedRoles={['FARMER']}><FarmerAddProductPage /></ProtectedRoute>} />
            <Route path="/farmer/edit-product/:id" element={<ProtectedRoute allowedRoles={['FARMER']}><EditProductWrapper /></ProtectedRoute>} />
            <Route path="/farmer/bids" element={<ProtectedRoute allowedRoles={['FARMER']}><FarmerBidsPage /></ProtectedRoute>} />
            <Route path="/farmer/transactions" element={<ProtectedRoute allowedRoles={['FARMER']}><FarmerTransactionsPage /></ProtectedRoute>} />
            <Route path="/farmer/ai-assistant" element={<ProtectedRoute allowedRoles={['FARMER']}><FarmerAIPage /></ProtectedRoute>} />
            <Route path="/farmer/rewards" element={<ProtectedRoute allowedRoles={['FARMER']}><FarmerRewardsPage /></ProtectedRoute>} />
            <Route path="/farmer/notifications" element={<ProtectedRoute allowedRoles={['FARMER']}><NotificationsView navItems={farmerNavItems} /></ProtectedRoute>} />
            <Route path="/farmer/profile" element={<ProtectedRoute allowedRoles={['FARMER']}><FarmerProfilePage /></ProtectedRoute>} />

            {/* Buyer Protected Routes */}
            <Route path="/buyer/dashboard" element={<ProtectedRoute allowedRoles={['BUYER']}><BuyerDashboardHome /></ProtectedRoute>} />
            <Route path="/buyer/bids" element={<ProtectedRoute allowedRoles={['BUYER']}><BuyerBidsPage /></ProtectedRoute>} />
            <Route path="/buyer/purchases" element={<ProtectedRoute allowedRoles={['BUYER']}><BuyerPurchasesPage /></ProtectedRoute>} />
            <Route path="/buyer/wallet" element={<ProtectedRoute allowedRoles={['BUYER']}><BuyerWalletPage /></ProtectedRoute>} />
            <Route path="/buyer/notifications" element={<ProtectedRoute allowedRoles={['BUYER']}><NotificationsView navItems={buyerNavItems} /></ProtectedRoute>} />
            <Route path="/buyer/profile" element={<ProtectedRoute allowedRoles={['BUYER']}><BuyerProfilePage /></ProtectedRoute>} />

            {/* Admin Protected Routes */}
            <Route path="/admin/dashboard" element={<ProtectedRoute allowedRoles={['ADMIN']}><AdminDashboard /></ProtectedRoute>} />

            {/* Catch-all */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>

          <AIAssistantWidget />
          <ToastContainer position="top-right" autoClose={3500} theme="light" />
        </BrowserRouter>
      </AuthProvider>
    </LanguageProvider>
  );
}
