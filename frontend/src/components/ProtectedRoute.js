import React from "react";
import { Navigate } from "react-router-dom";
import { jwtDecode } from "jwt-decode";

const ProtectedRoute = ({ children }) => {
   const token = localStorage.getItem("token") || sessionStorage.getItem("token");

   if (!token) {
      return <Navigate to="/login" replace />;
   }

   try {
      const decoded = jwtDecode(token); // Decode the token
      const isTokenExpired = decoded.exp * 1000 < Date.now(); // Check if token is expired

      if (isTokenExpired) {
         localStorage.removeItem("token") || sessionStorage.removeItem("token");
         return <Navigate to="/login" replace />;
      }
      return children; // Render the protected content
   } catch (error) {
      console.error("Invalid token", error);
      localStorage.removeItem("token") || sessionStorage.removeItem("token");
      return <Navigate to="/login" replace />;
   }
};

export default ProtectedRoute;
