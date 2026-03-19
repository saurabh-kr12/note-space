import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { login } from "../api";
import { FcGoogle } from "react-icons/fc";
import { useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2'
const LoginForm = () => {
   const [rememberMe, setRememberMe] = useState(false);
   const navigate = useNavigate();
   const {
      register: formRegister,
      handleSubmit,
      formState: { errors, isSubmitting },
   } = useForm();

   const onSubmit = async (data) => {
      try {
         const response = await login({ ...data, rememberMe });
         Swal.fire({
            position: "top-end",
            icon: "success",
            showConfirmButton: false,
            timer: 3500,
            title: response.data.message,
         });

         // Save the token based on rememberMe
         if (rememberMe) {
            localStorage.setItem("token", response.data.token);
         } else {
            sessionStorage.setItem("token", response.data.token);
         }

         navigate('/dashboard'); // Redirect to dashboard
      } catch (error) {
         Swal.fire({
            title: 'Error!!',
            icon: "error",
            text: error.response?.data?.error || "Login failed",
         });
        
      }
   };

   const handleGoogleLogin = () => {
      const googleAuthUrl = "http://localhost:5000/auth/google";
      const popup = window.open(googleAuthUrl, "_blank", "width=500,height=600");

      // Listen for the message event to receive the token
      window.addEventListener("message", (event) => {
         // Check the origin to ensure it's secure
         if (event.origin !== "http://localhost:5000") return;

         const { token } = event.data;

         if (token) {
            // Save token based on rememberMe
            if (rememberMe) {
               localStorage.setItem("token", token);
            } else {
               sessionStorage.setItem("token", token);
            }

            // Navigate to dashboard
            navigate("/dashboard");
         }
      });
   };

   return (
      <div className="pb-14">
         <section className="bg-gray-50 dark:bg-gray-900 ">
            <div className="flex flex-col items-center justify-center px-6 py-8 mx-auto ">
               <div className="w-full bg-white rounded-lg shadow dark:border md:mt-0 sm:max-w-md xl:p-0 dark:bg-gray-800 dark:border-gray-700">
                  <div className="p-6 space-y-4 md:space-y-6 sm:p-8">
                     <h1 className="text-xl font-bold leading-tight tracking-tight text-gray-900 md:text-2xl dark:text-white">
                        Sign in to your account
                     </h1>
                     <div className='flex w-full text-sm gap-1 text-gray-400'>
                        <button onClick={handleGoogleLogin} className='flex gap-1 px-24 font-medium hover:bg-purple-700 rounded-md py-2 text-white w-full bg-gray-700'>
                           <span className=''>
                              <FcGoogle className='size-6' />
                           </span>
                           <span>Continue With Google</span>
                        </button>

                     </div>
                     <div className='flex items-center gap-3'>
                        <span className='bg-gray-600 h-[1px] w-full'></span>
                        <span>or</span>
                        <span className='bg-gray-600 h-[1px] w-full'></span>
                     </div>
                     <form className="space-y-4 md:space-y-6" action="" onSubmit={handleSubmit(onSubmit)}>
                        <div>
                           <label htmlFor="email" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Your email</label>
                           <input
                              type="email"
                              id="email"
                              className="bg-gray-50 border border-gray-300 text-gray-900 rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500"
                              placeholder="name@company.com"
                              {...formRegister("email",
                                 {
                                    required: "Please enter your email",
                                    pattern: {
                                       value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                                       message: "Invalid email format",
                                    },
                                 }
                              )}
                           />
                           {errors.email && <div className="text-red-500 text-sm">{errors.email.message}</div>}
                        </div>
                        <div>
                           <label htmlFor="password" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Password</label>
                           <input
                              type="password"
                              placeholder="••••••••"
                              className="bg-gray-50 border border-gray-300 text-gray-900 rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500"
                              {...formRegister("password",
                                 {
                                    required: "Please enter your password",
                                    minLength: {
                                       value: 6,
                                       message: "Password must be at least 6 characters",
                                    },
                                 }
                              )}
                           />
                           {errors.password && (<div className="text-red-500 text-sm">{errors.password.message}</div>)}
                        </div>
                        <div className="flex items-center justify-between">
                           <div className="flex items-start">
                              <div className="flex items-center h-5">
                                 <input
                                    id="remember"
                                    type="checkbox"
                                    checked={rememberMe}
                                    onChange={(e) => setRememberMe(e.target.checked)} // Handle state change
                                    className="w-4 h-4 border border-gray-300 rounded bg-gray-50 focus:ring-3 focus:ring-primary-300 dark:bg-gray-700 dark:border-gray-600 dark:focus:ring-primary-600 dark:ring-offset-gray-800"
                                 />
                              </div>
                              <div className="ml-3 text-sm">
                                 <label htmlFor="remember" className="text-gray-500 dark:text-gray-300">
                                    Remember me
                                 </label>
                              </div>
                           </div>
                           <a href="/forgot-pass" className="text-sm font-medium text-primary-600 hover:underline dark:text-primary-500">Forgot password?</a>
                        </div>
                        <button type="submit" disabled={isSubmitting} className="w-full text-white bg-primary-600 hover:bg-primary-700 focus:ring-4 focus:outline-none focus:ring-primary-300 font-medium rounded-lg text-sm px-5 py-2.5 text-center dark:bg-purple-600 dark:hover:bg-purple-700 dark:focus:ring-primary-800">
                           {isSubmitting ? "Signing in..." : "Sign in"}
                        </button>
                        <p className="text-sm font-light text-gray-500 dark:text-gray-400">
                           Don’t have an account yet?
                           <a href="/" className="font-medium text-primary-600 hover:underline dark:text-primary-500">
                              Sign up
                           </a>
                        </p>
                     </form>
                  </div>
               </div>
            </div>
         </section>
      </div>
   );
};

export default LoginForm;
