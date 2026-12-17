import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import { Home } from "./pages/Home";
import { Login } from "./pages/Login";
import { AdminDashboard } from "./pages/Admin";
import { Favorites } from "./pages/Favorites";
import { Toaster } from "react-hot-toast";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";

function PrivateRoute({ children }) {
  const token = localStorage.getItem("token");
  const isAuth = token && token !== "undefined" && token !== "null"; 
  return isAuth ? children : <Navigate to="/login" replace/>;
}

function AdminRoute({children}){
  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("user")||"null");
  if(!token || token === "undefined") return <Navigate to="/home" replace/>;
  if(user?.role !== "admin") return <Navigate to="/home" replace />;
  return children;
}

function App() {
  return (
    <Router>
      <Toaster />
      <Routes>
        <Route path="/" 
         element={<Navigate to={localStorage.getItem("token") ? "/home" : "/login"} replace/>}
        ></Route>
        <Route path="/login" element={<Login />}></Route>
        <Route
          path="/home"
          element={
            <PrivateRoute>
              <Home />
            </PrivateRoute>
          }
        ></Route>
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password/:token" element={<ResetPassword />} />
        <Route path="/admin" element={
          <PrivateRoute>
            <AdminDashboard />
          </PrivateRoute>
          } />
        <Route path="/favorites" element={
          <PrivateRoute>
            <Favorites />
          </PrivateRoute>
          } />
      </Routes>
    </Router>
  );
}
export default App;
