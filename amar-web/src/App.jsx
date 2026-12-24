
import {BrowserRouter, Routes, Route, Navigate, Outlet, useParams, useLocation} from "react-router-dom";
import {jwtDecode} from "jwt-decode";
import {useEffect } from "react"

import Navbar from "./components/navbar/navbar";
import Home from "./components/pages/home";
import RiskAssesment from "./components/pages/riskAssesment";
import Insurances from "./components/pages/Insurances";
import Additional from "./components/pages/additional";
import Footer from "./components/navbar/footer";


import Admin from "./components/pages/admin/admin";
import AddRisk from "./components/pages/admin/addRisk";
import AddInsurance from "./components/pages/admin/addInsurance";
import AllRiskAssessment from "./components/pages/admin/allRiskAssessments";
import AdminNavbar from "./components/navbar/adminNavbar";
import UpdateAssessment from "./components/pages/admin/updateAssessment";
import Login from "./components/pages/admin/login";
import Register from "./components/pages/admin/register";
import Verify from "./components/pages/admin/verify";
import EditInsurances from "./components/pages/admin/editInsurances";
import Products from "./components/pages/admin/products";
import ManageUsers from "./components/pages/admin/manageUser";
import ForgotPassword from "./components/pages/admin/forgotPassword";
import ForgotPasswordVerify from "./components/pages/admin/forgotPasswordVerify";
import ResetPassword from "./components/pages/admin/resetPassword";
import PriceOffer from "./components/pages/admin/priceOffer";
import AllPriceOffer from "./components/pages/admin/allPriceOffer";  
import AdditionalService from "./components/pages/admin/additionalService"; 
import EditPriceOffer from "./components/pages/admin/editPriceOffer";
import NotFound from "./components/pages/notFound";
// import Partners from "./components/pages/admin/partners";

const ScrollToTop = () => {
 const { pathname } = useLocation();
 useEffect(() => {
   window.scrollTo(0, 0);
 }, [pathname]);
}

// ======================================
// ADMIN ROUTE PROTECTION
// ======================================

const ProtectedAdminRoute = () => {
    const token = localStorage.getItem("token");
    const decoded = jwtDecode(token);
    if( !token) {
      return <Navigate to="/admin/login" replace />;
    }

    try{
      if( decoded.role !== "superadmin") {
        return <Navigate to="/admin" replace />;
      }
    }
    catch(error) {
      localStorage.removeItem("token");
      return <Navigate to="/admin/login" replace />;
    }
    return <Outlet />;
  } 

function ProtectedRoute() {

  useEffect(() => {
    const token = localStorage.getItem("token");

    const logout = () => {
      localStorage.removeItem("token");
      window.location.href = "/admin/login";
      window.alert("Таны нэвтрэх эрх дууссан байна. Дахин нэвтэрнэ үү.");
    };

    // Token байхгүй бол шууд logout
    if (!token) {
      logout();
      return;
    }

    try {
      const decodedToken = jwtDecode(token);

      const ms = decodedToken.exp * 1000 - Date.now();

      // Token хугацаа дууссан бол
      if (ms <= 0) {
        logout();
        return;
      }

      // Token дуусах үед автоматаар logout
      const timeout = setTimeout(logout, ms);

      return () => clearTimeout(timeout);

    } catch (error) {
      logout();
    }
  }, []);
  
  let user = null;

  try {
    user = jwtDecode(localStorage.getItem("token"));
    
  } catch {
    user = null;
  }

  const token = localStorage.getItem("token");

  // Login хийгээгүй бол login хуудас руу
  if (!token || !user) {
    return <Navigate to="/admin/login" replace />;
  }

  return <Outlet />;
}
// ======================================
// CUSTOMER LAYOUT
// Login шаардлагагүй
// ======================================
function CustomerLayout() {
  return (
    <>
      <Navbar />
      <Outlet />
      <Footer />
    </>
  );
}

// ======================================
// ADMIN LAYOUT
// Зөвхөн ProtectedRoute-ийн дотор ажиллана
// ======================================
function AdminLayout() {
  return (
    <>
      <AdminNavbar />
      <Outlet />
    </>
  );
}

// ======================================
// APP ROUTES
// ======================================
function AppContent() {
  const { id } = useParams();

  return (
    <Routes>
      {/* ADMIN LOGIN - PUBLIC */}
      <Route path="/admin/login" element={<Login />}/>
      <Route path="/admin/register" element={<Register />} />
      <Route path="/admin/forgot-password" element={<ForgotPassword />} />
      <Route path="/admin/reset-password" element={<ResetPassword />} />
      <Route path="/admin/forgot-password-verify" element={<ForgotPasswordVerify />} />
      <Route path='/verify' element={<Verify />} />


      {/* ADMIN PAGES - PROTECTED */}
      <Route element={<ProtectedRoute />}>
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<Admin />} />
          <Route path="insurances" element={<Insurances />}/>
          <Route path="add-risk" element={<AddRisk />}/>
          <Route path="all-risk-assessment" element={<AllRiskAssessment />}/>
          <Route path="price-offers" element={<PriceOffer />}/>
          <Route path="edit-price-offer/:id" element={<EditPriceOffer />}/>
          <Route path="all-price-offers" element={<AllPriceOffer />}/>
          <Route path="update-assessment/:id" element={<UpdateAssessment />}/>
          {/* <Route path="partners" element={<Partners />} /> */}

          <Route element={<ProtectedAdminRoute />}>
            <Route path ="manage-users" element={<ManageUsers />} />
            <Route path="products" element={<Products />}/>
            <Route path="edit-insurances/:id" element={<EditInsurances />}/>
            <Route path="add-insurance" element={<AddInsurance />}/>
            <Route path="additional-services" element={<AdditionalService />} />
          </Route>

          <Route path="*" element={<Navigate to="/admin" replace />}/>
        </Route>
      </Route>

      {/* ------------------------------ */}
      {/* CUSTOMER PAGES - PUBLIC */}
      {/* ------------------------------ */}
     <Route path="/:id" element={<CustomerLayout />}>
      <Route index element={<Navigate to="insurance-offer" replace />} />
      <Route path="insurance-offer" element={<Home />} />
      <Route path="riskAssesment" element={<RiskAssesment />} />
      <Route path="insurances" element={<Insurances />} />
      <Route path="additional" element={<Additional />} />
      <Route path="*" element={<NotFound />} />
    </Route>

    <Route path="/" element={<Navigate to={`/${id}/insurances`} replace />} />
    <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <AppContent />
    </BrowserRouter>
    
  );
}

export default App;
