import React, { useState } from "react";
import { useForm } from "react-hook-form";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { sendOTP } from "../api";
import Swal from 'sweetalert2'


const ForgotPassword = () => {
   const [step, setStep] = useState(1); // Step 1: Enter Email, Step 2: Enter OTP & Password
   const [email, setEmail] = useState(""); // To hold the email across steps
   const navigate = useNavigate()
   const {
      register,
      handleSubmit,
      watch,
      formState: { errors, isSubmitting },
      reset,
   } = useForm();

   const password = watch("newPassword")

   // Step 1: Send OTP to Email
   const sendOtp = async (data) => {
      try {
         await sendOTP(data);
         setEmail(data.email); // Save email for next step
         Swal.fire({
            title: 'OTP sent to your email',
            position: "top-end",
            icon: "success",
            showConfirmButton: false,
            timer: 3500,
         })
         
         setStep(2); // Move to Step 2
         reset();
      } catch (error) {
         Swal.fire({
            title: 'Error!!',
            text: error.response?.data?.error || "Error sending OTP",
            icon: 'error',           
         })   
      }
   };

   // Step 2: Verify OTP and Reset Password
   const resetPassword = async (data) => {
      try {
         await axios.post("http://localhost:5000/reset-password", {
            email,
            otp: data.otp,
            newPassword: data.newPassword,
         });
         Swal.fire({
            title: "Password reset successful! You can now login.",
            position: "top-end",
            icon: "success",
            showConfirmButton: false,
            timer: 3500,
         })
         
         reset(); // Clear the form
         setStep(1); // Reset to Step 1
         navigate("/login")
      } catch (error) {
         Swal.fire({
            title: 'Error!!',
            text: error.response?.data?.error || "Error resetting password",
            icon: 'error',           
         })
        
      }
   };

   return (
      <div className="min-h-screen">
         <div className="max-w-md mx-auto p-4 bg-gray-800 rounded-lg shadow my-10">
            <h1 className="text-xl font-bold mb-4">
               {step === 1 ? "Forgot Password" : "Reset Password"}
            </h1>
            {step === 1 ?
               (
                  // Step 1: Email Form
                  <form onSubmit={handleSubmit(sendOtp)} className="space-y-4">
                     <div>
                        <label htmlFor="email" className="block text-sm py-2 font-medium">
                           Email
                        </label>
                        <input
                           type="email"
                           id="email"
                           placeholder="enter your email"
                           className={`block w-full p-2 border bg-gray-800 rounded ${errors.email ? "border-red-500" : "border-gray-300"
                              }`}
                           {...register("email", {
                              required: "Email is required",
                              pattern: {
                                 value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                                 message: "Invalid email format",
                              },
                           })}
                        />
                        {errors.email && (
                           <p className="text-red-500 text-sm">{errors.email.message}</p>
                        )}
                     </div>
                     <button
                        type="submit"
                        className="w-full bg-blue-500 text-white py-2 rounded hover:bg-blue-600"
                        disabled={isSubmitting}
                     >
                        {isSubmitting ? "Sending OTP..." : "Send OTP"}
                     </button>
                  </form>
               )
               :
               (
                  // Step 2: OTP and Password Form
                  <form onSubmit={handleSubmit(resetPassword)} className="space-y-4">
                     <div>
                        <label htmlFor="otp" className="block text-sm font-medium">
                           OTP
                        </label>
                        <input
                           type="text"
                           id="otp"
                           className={`block w-full p-2 border bg-gray-800 rounded ${errors.otp ? "border-red-500" : "border-gray-300"
                              }`}
                           {...register("otp", {
                              required: "OTP is required",
                              minLength: { value: 6, message: "OTP must be 6 digits" },
                           })}
                        />
                        {errors.otp && (
                           <p className="text-red-500 text-sm">{errors.otp.message}</p>
                        )}
                     </div>
                     <div>
                        <label htmlFor="password" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">
                           New password
                        </label>
                        <input
                           type="password"
                           id="password"
                           placeholder="••••••••"
                           className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500"
                           {...register
                              ("newPassword",
                                 {
                                    required: { value: true, message: "It is required!!" },
                                    pattern: {
                                       value: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/,
                                       message: "Password must be at least 8 characters long, include uppercase, lowercase, number, and a special character",
                                    }
                                 }
                              )
                           }
                        />
                        {errors.password && <div className="text-red-500 text-sm">{errors.password.message}</div>}
                     </div>
                     <div>
                        <label htmlFor="confirm-password" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">
                           Confirm new password
                        </label>
                        <input
                           type="password"
                           id="confmpassword"
                           placeholder="••••••••"
                           className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500"
                           {...register
                              ("confmpassword",
                                 {
                                    required: "Please confirm your password",
                                    validate: (value) => value === password || "Passwords do not match",
                                 }
                              )
                           }
                        />
                        {errors.confmpassword && <div className="text-red-500 text-sm">{errors.confmpassword.message}</div>}
                     </div>
                     <button
                        type="submit"
                        className="w-full bg-green-500 text-white py-2 rounded hover:bg-green-600"
                        disabled={isSubmitting}
                     >
                        {isSubmitting ? "Resetting Password..." : "Reset Password"}
                     </button>
                  </form>
               )}
         </div>
      </div>
   );
};

export default ForgotPassword;
