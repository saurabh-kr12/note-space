import React, { useEffect, useState } from 'react'
import Sidebar from '../components/Sidebar'
import { useForm } from 'react-hook-form'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import { FaAngleLeft } from 'react-icons/fa'
import Swal from 'sweetalert2'

const Profile = () => {
   const [userDetails, setUserDetails] = useState({ username: "", email: "" }); // State for user details
   const [updateMode, setUpdateMode] = useState(true)
   const [hasPassword, setHasPassword] = useState(true); // Track if user already has a password

   const navigate = useNavigate()
   const {
      register: formRegister,
      handleSubmit,
      setValue,
      formState: { errors},
   } = useForm();

   // Fetch user details 
   useEffect(() => {
      const fetchUserDetails = async () => {
         try {
            const token = localStorage.getItem("token") || sessionStorage.getItem("token");
            if (!token) {
               navigate("/login");
               return;
            }
            // Fetch user details
            const userResponse = await axios.get("http://localhost:5000/api/user", {
               headers: { Authorization: `Bearer ${token}` },
            });
            setUserDetails(userResponse.data);
            // Prefill form fields
            setValue("username", userResponse.data.username);
            setValue("email", userResponse.data.email);

            const response = await axios.get("http://localhost:5000/api/user/profile", {
               headers: { Authorization: `Bearer ${token}` },
            });

            setHasPassword(!!response.data.password); // Check if user has a password
         } catch (error) {
            console.error("Error fetching user details:", error);
            if (error.response?.status === 401) {
               navigate("/login");
            }
         }
      };
      fetchUserDetails();
   }, [navigate, setValue]);

   // Handle form submission
   const onSubmit = async (data) => {
      try {
         const token = localStorage.getItem("token");
         if (!token) {
            navigate("/login");
            return;
         }

         const response = await axios.put(
            "http://localhost:5000/api/user/update",
            {
               username: data.username,
               email: data.email,
               password: data.password, // Password validation
            },
            {
               headers: { Authorization: `Bearer ${token}` },
            }
         );
         Swal.fire({
            position: "top-end",
            icon: "success",
            title: response.data.message,
            showConfirmButton: false,
            timer: 3500
         })
         
         setUserDetails(response.data.user); // Update UI with new user details
         setUpdateMode(true); // Switch back to "View Profile" mode
      } catch (error) {
         console.error("Error updating profile:", error);
         Swal.fire({
            title: 'Error!!',
            text: error.response?.data.error || "Error updating profile",
            icon: 'error',          
         })        
      }
   };

   return (
      <div className='w-[90%] m-auto flex min-h-screen'>
         <Sidebar />
         <div className="sep w-[1px] h-[674px] bg-slate-600"></div>
         <section className="w-[60%] mx-auto">
            <div className='bg-gray-800 m-4 p-4 rounded-md w-[50%]'>
               <h2 className='text-3xl font-bold px-4 text-green-300 py-2'>
                  {updateMode ? "Profile" :
                     (
                        <div className='flex justify-between'>
                           Update Profile
                           <button onClick={() => setUpdateMode(!updateMode)} className='text-white flex justify-center items-center font-medium px-2 py-[1px] rounded-md text-sm bg-gray-700 hover:bg-purple-700'>
                              <FaAngleLeft className='size-4' />
                              Your profile
                           </button>
                        </div>
                     )
                  }
               </h2>
               {updateMode ?
                  (
                     <>
                        <div className="flex gap-4 my-2 px-4 items-center">
                           <div className="text-xl  font-semibold w-24">Email</div>
                           <div className="text-sm text-gray-300">{userDetails.email}</div>
                        </div>
                        <div className="flex gap-4 my-2 px-4 items-center">
                           <div className="text-xl font-semibold w-24">Username</div>
                           <div className="text-sm text-gray-300">{userDetails.username}</div>
                        </div>
                        <div className="flex my-3 justify-end">
                           <button onClick={() => setUpdateMode(!updateMode)} className='bg-purple-700 hover:bg-purple-800 py-2 px-3 text-md font-semibold rounded-sm'>Update</button>
                        </div>
                     </>
                  )
                  :
                  (
                     <>
                        <form onSubmit={handleSubmit(onSubmit)}>
                           <div className='px-4'>
                              <div>
                                 <label htmlFor="username" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Your username</label>
                                 <input
                                    type="text"
                                    id="username"
                                    className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500"
                                    placeholder="username"
                                    {...formRegister("username",
                                       {
                                          required: { value: true, message: "username is required!!" },
                                       }
                                    )}
                                 />
                                 {errors.username && <div className="text-red-500 text-sm">{errors.username.message}</div>}
                              </div>
                              <div className='mt-2'>
                                 <label htmlFor="email" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Your email</label>
                                 <input
                                    type="email"
                                    id="email"
                                    className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500"
                                    placeholder="name@company.com"
                                    {...formRegister("email",
                                       {
                                          required: { value: true, message: "It is required!!" },
                                       }
                                    )}
                                 />
                                 {errors.email && <div className="text-red-500 text-sm">{errors.email.message}</div>}
                              </div>
                              <div className='mt-2'>
                                 <label htmlFor="password" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Your Password</label>
                                 <input
                                    type="password"
                                    id="password"
                                    placeholder="••••••••"
                                    className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500"
                                    // {...formRegister("password")}
                                    {...formRegister
                                       ("password",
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
                              <button type="submit" disabled={!hasPassword} className="w-full my-4 text-white bg-purple-600 hover:bg-purple-700 focus:ring-4 focus:outline-none focus:ring-primary-300 font-medium rounded-lg text-lg px-5 py-2.5 text-center dark:bg-primary-600 dark:hover:bg-primary-700 dark:focus:ring-primary-800">
                                 Save
                              </button>
                           </div>
                        </form>
                     </>
                  )}
            </div>
         </section>
      </div>
   )
}

export default Profile
