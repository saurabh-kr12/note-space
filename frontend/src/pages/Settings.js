import React, { useState, useEffect } from 'react'
import Sidebar from '../components/Sidebar'
import { FaAngleDown, FaAngleRight } from "react-icons/fa";
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import Swal from 'sweetalert2'

const Settings = () => {
   const [updatepass, setUpdatepass] = useState(false)
   const [deleteAccount, setDeleteAccount] = useState(false)
   const [setPassword, setSetPassword] = useState(false);
   const [setPassArrow, setSetPassArrow] = useState(false)
   const [hasPassword, setHasPassword] = useState(true); // Track if user already has a password

   const navigate = useNavigate()
   const {
      register: formRegister,
      handleSubmit,
      watch,
      reset,
      formState: { errors },
   } = useForm();

   const password = watch("newPassword")

   // Fetch user data on component mount
   useEffect(() => {
      const fetchUserData = async () => {
         try {
            const token = localStorage.getItem("token") || sessionStorage.getItem("token");
            if (!token) {
               navigate("/login");
               return;
            }

            const response = await axios.get("http://localhost:5000/api/user/profile", {
               headers: { Authorization: `Bearer ${token}` },
            });

            setHasPassword(!!response.data.password); // Check if user has a password            
            setSetPassword(!response.data.password); // Show "Set Your Password" box if no password exists
         } catch (error) {
            console.error("Error fetching user data:", error);
            navigate("/login");
         }
      };

      fetchUserData();
   }, [navigate]);

   // Handle "Set Your Password" submission
   const onSetPassword = async (data) => {
      try {
         const token = localStorage.getItem("token") || sessionStorage.getItem("token");
         if (!token) {
            navigate("/login");
            return;
         }
         
         const response = await axios.put(
            "http://localhost:5000/api/user/setPassword",
            {
               password: data.newPassword,
            },
            {
               headers: { Authorization: `Bearer ${token}` },
            }
         );
         Swal.fire({
            title: response.data.message,
            position: "top-end",
            icon: "success",
            showConfirmButton: false,
            timer: 3500,            
         })
         
         setHasPassword(true); // Update state to reflect the password has been set
         setSetPassword(false); // Hide "Set Your Password" box
      } catch (error) {
         console.error("Error setting password:", error);
         Swal.fire({
            title: 'Error!!',
            text: error.response?.data.error || "Error setting password",
            icon: 'error',
            
         })
        
      }
   };

   // Handle Update password submission
   const onSubmitPassword = async (data) => {
      try {
         const token = localStorage.getItem("token") || sessionStorage.getItem("token");
         if (!token) {
            navigate("/login");
            return;
         }
         console.log(data)
         const response = await axios.put(
            "http://localhost:5000/api/user/updatePassword",
            {
               currentPassword: data.currentPassword,
               newPassword: data.newPassword,
            },
            {
               headers: { Authorization: `Bearer ${token}` },
            }
         );
         
         Swal.fire({
            title: response.data.message,
            position: "top-end",
            icon: "success",
            showConfirmButton: false,
            timer: 3500,
          })
         
         reset({
            currentPassword: "",
            newPassword: "",
            confmpassword: ""
         })
      } catch (error) {
         console.error("Error updating Password:", error);
         Swal.fire({
            title: 'Error!!',
            text: error.response?.data.error || "Error updating profile",
            icon: 'error'          
          })
         
      }
   };

   // Handle Delete Account Submission
   const onDeleteAccount = async (data) => {
      const confirmDelete = window.confirm(
         "Are you sure you want to delete your account? This action cannot be undone."
      );

      if (!confirmDelete) return;

      try {
         const token = localStorage.getItem("token") || sessionStorage.getItem("token");
         if (!token) {
            navigate("/login");
            return;
         }

         const response = await axios.delete("http://localhost:5000/api/user/delete", {
            headers: { Authorization: `Bearer ${token}` },
            data: { currentPassword: data.currentPassword },
         });
         
         Swal.fire({
            title: response.data.message,
            position: "top-end",
            icon: "success",
            showConfirmButton: false,
            timer: 3500,           
         })
         
         // Clear user token and redirect to login page
         localStorage.removeItem("token");
         sessionStorage.removeItem("token");
         navigate("/login");
      } catch (error) {
         console.error("Error deleting account:", error);
         Swal.fire({
            title: 'Error!!',
            text: error.response?.data.error || "Failed to delete account.",
            icon: 'error',           
         })
      }
   };

   return (
      <div className='w-[90%] m-auto flex min-h-screen'>
         {/* <div className=''> */}
         <Sidebar />
         {/* </div> */}
         <div className="sep w-[1px] h-[674px] bg-slate-600"></div>
         <div className="profile mx-32 my-4 rounded-md  bg-gray-800 w-[35%] h-max">
            <h2 className='font-bold text-3xl text-green-200 p-4 '>Settings</h2>
            {setPassword && (
               <div className='my-2 w-[95%] mx-auto border border-gray-500 rounded-lg px-3 py-2'>
                  <div>
                     {setPassArrow ?
                        (<button onClick={() => setSetPassArrow(!setPassArrow)} className='text w-full flex justify-between font-semibold'>
                           <div className='text-lg'>Set Your Password</div>
                           <div><FaAngleRight className='size-5' /></div>
                        </button>) :
                        (<button onClick={() => setSetPassArrow(!setPassArrow)} className='text w-full flex justify-between font-semibold'>
                           <div className='text-lg'>Set Your Password</div>
                           <div><FaAngleDown className='size-5' /></div>
                        </button>)}
                  </div>
                  {setPassArrow && <form onSubmit={handleSubmit(onSetPassword)}>
                     <div className='my-2'>
                        <div className='mt-2'>
                           <label htmlFor="password" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">New password</label>
                           <input
                              type="password"
                              id="newPassword"
                              placeholder="••••••••"
                              className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500"
                              {...formRegister("newPassword", {
                                 required: { value: true, message: "It is required!!" },
                                 pattern: {
                                    value: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/,
                                    message: "Password must be at least 8 characters long, include uppercase, lowercase, number, and a special character",
                                 },
                              })}
                           />
                           {errors.newPassword && <div className="text-red-500 text-sm">{errors.newPassword.message}</div>}
                        </div>
                        <div className='mt-2'>
                           <label htmlFor="confirm-password" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Confirm new password</label>
                           <input
                              type="password"
                              id="confmpassword"
                              placeholder="••••••••"
                              className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500"
                              {...formRegister("confmpassword", {
                                 required: "Please confirm your password",
                                 validate: (value) => value === password || "Passwords do not match",
                              })}
                           />
                           {errors.confmpassword && <div className="text-red-500 text-sm">{errors.confmpassword.message}</div>}
                        </div>
                        <button type="submit" className="w-full text-sm text-white mt-3 bg-purple-600 hover:bg-purple-700 focus:ring-4 focus:outline-none focus:ring-primary-300 font-medium rounded-lg px-5 py-2.5 text-center dark:bg-primary-600 dark:hover:bg-primary-700 dark:focus:ring-primary-800">
                           Set Password
                        </button>
                     </div>
                  </form>}
               </div>
            )}

            <div className='my-2 w-[95%] mx-auto border border-gray-500 rounded-lg px-3 py-2'>
               <div>
                  {updatepass ?
                     (<button onClick={() => setUpdatepass(!updatepass)} className='text w-full flex justify-between font-semibold'>
                        <div className='text-lg'>Update Your Password</div>
                        <div><FaAngleRight className='size-5' /></div>
                     </button>) :
                     (<button onClick={() => setUpdatepass(!updatepass)} className='text w-full flex justify-between font-semibold'>
                        <div className='text-lg'>Update Your Password</div>
                        <div><FaAngleDown className='size-5' /></div>
                     </button>)}
               </div>
               {updatepass && <form onSubmit={handleSubmit(onSubmitPassword)}>
                  <div className='my-2'>
                     <div>
                        <label htmlFor="currentPassword" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Current password</label>
                        <input
                           type="password"
                           id="currentPassword"
                           className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500"
                           placeholder="enter your password"
                           {...formRegister("currentPassword",
                              {
                                 required: { value: true, message: "It is required!!" },
                              }
                           )}
                        />
                        {errors.currentPassword && <div className="text-red-500 text-sm">{errors.currentPassword.message}</div>}
                     </div>
                     <div className='mt-2'>
                        <label htmlFor="password" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">New password</label>
                        <input
                           type="password"
                           id="newPassword"
                           placeholder="••••••••"
                           className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500"
                           // {...formRegister("password")}
                           {...formRegister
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
                     <div className='mt-2'>
                        <label htmlFor="confirm-password" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Confirm new password</label>
                        <input
                           type="password"
                           id="confmpassword"
                           placeholder="••••••••"
                           className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500"
                           {...formRegister("confmpassword", {
                              required: "Please confirm your password",
                              validate: (value) => value === password || "Passwords do not match",
                           })}
                        />
                        {errors.confmpassword && <div className="text-red-500 text-sm">{errors.confmpassword.message}</div>}
                     </div>
                     <button type="submit" disabled={!hasPassword} className="w-full text-sm text-white mt-3 bg-purple-600 hover:bg-purple-700 focus:ring-4 focus:outline-none focus:ring-primary-300 font-medium rounded-lg px-5 py-2.5 text-center dark:bg-primary-600 dark:hover:bg-primary-700 dark:focus:ring-primary-800">
                        Update password
                     </button>
                  </div>
               </form>}
            </div>
            <div className='my-2 w-[95%] mx-auto border border-gray-500 rounded-lg px-3 py-2'>
               <div>
                  {deleteAccount ?
                     (<button onClick={() => setDeleteAccount(!deleteAccount)} className='text w-full flex justify-between font-semibold'>
                        <div className='text-lg'>Delete Your Account</div>
                        <div><FaAngleRight className='size-5' /></div>
                     </button>) :
                     (<button onClick={() => setDeleteAccount(!deleteAccount)} className='text w-full flex justify-between font-semibold'>
                        <div className='text-lg'>Delete Your Account</div>
                        <div><FaAngleDown className='size-5' /></div>
                     </button>)}
               </div>
               {deleteAccount && <form onSubmit={handleSubmit(onDeleteAccount)}>
                  <div className='my-2'>
                     <div>
                        <label htmlFor="currentPassword" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Current password</label>
                        <input
                           type="password"
                           id="currentPassword"
                           className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500"
                           placeholder="enter your password"
                           {...formRegister("currentPassword",
                              {
                                 required: { value: true, message: "It is required!!" },
                              }
                           )}
                        />
                        {errors.currentPassword && <div className="text-red-500 text-sm">{errors.currentPassword.message}</div>}
                     </div>
                     <button type="submit" disabled={!hasPassword} className="w-full text-sm text-white mt-3 bg-purple-600 hover:bg-purple-700 focus:ring-4 focus:outline-none focus:ring-primary-300 font-medium rounded-lg px-5 py-2.5 text-center dark:bg-primary-600 dark:hover:bg-primary-700 dark:focus:ring-primary-800">
                        Delete Account
                     </button>
                  </div>
               </form>
               }
            </div>
         </div>
      </div>
   )
}

export default Settings
