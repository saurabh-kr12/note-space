import React from "react";
import { useForm } from "react-hook-form";
import { register } from "../api";
import { useNavigate } from "react-router-dom";
import Swal from 'sweetalert2'

const RegisterForm = () => {
   // const [message, setMessage] = useState("");
   const navigate = useNavigate()
   const {
      register: formRegister,
      handleSubmit,
      watch,
      formState: { errors, isSubmitting },
   } = useForm();

   const password = watch("password")

   const onSubmit = async (data) => {
      try {
         console.log(data)
         const response = await register(data);
         Swal.fire({
            position: "top-end",
            icon: "success",
            title: response.data.message,
            showConfirmButton: false,
            timer: 3500
          });
         
         localStorage.setItem('token', response.data.token); // Store the token
         navigate('/dashboard')
      } catch (error) {
         const errorMessage = error.response?.data?.error || "Registration failed";
         Swal.fire({
            title: 'Error!!',
            icon: "error",
            text: errorMessage,        
          });

         // If the error is about an existing account, redirect to login
         if (error.response?.status === 400 && errorMessage.includes("User already has an account")) {
            navigate('/login');
         }
      }
   };

   return (
      <>
         <div className="pb-4">
            <div>
               <h1 className="text-4xl text-center pt-4 pb-1 font-serif">Ready to Capture Your Thoughts...?</h1>
               <section className="bg-gray-50 dark:bg-gray-900">
                  <div className="flex flex-col items-center justify-center px-6 mx-auto py-2">
                     <div className="w-full bg-white rounded-lg shadow dark:border md:mt-0 sm:max-w-md xl:p-0 dark:bg-gray-800 dark:border-gray-700">
                        <div className="p-6 space-y-2 md:space-y-2 sm:p-4">
                           <h1 className="text-xl font-bold leading-tight tracking-tight text-gray-900 md:text-2xl dark:text-white">
                              Create an account
                           </h1>
                           {isSubmitting && <div>Loading..</div>}
                           <form className="space-y-4 md:space-y-6" action="" onSubmit={handleSubmit(onSubmit)}>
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
                              <div>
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
                              <div>
                                 <label htmlFor="password" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Password</label>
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
                              <div>
                                 <label htmlFor="confirm-password" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Confirm password</label>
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
                              <div className="flex items-start">
                                 <div className="flex items-center h-5">
                                    <input
                                       id="terms"
                                       aria-describedby="terms"
                                       type="checkbox"
                                       className="w-4 h-4 border border-gray-300 rounded bg-gray-50 focus:ring-3 focus:ring-primary-300 dark:bg-gray-700 dark:border-gray-600 dark:focus:ring-primary-600 dark:ring-offset-gray-800"
                                       {...formRegister("terms", {
                                          required: "you must agree to the terms and conditions."
                                       })}
                                    />
                                    {errors.terms && <div className="text-red-500 text-sm">{errors.terms.message}</div>}
                                 </div>
                                 <div className="ml-3 text-sm">
                                    <label htmlFor="terms" className="font-light text-gray-500 dark:text-gray-300">
                                       I accept the
                                       <a className="font-medium text-primary-600 hover:underline dark:text-primary-500" href="/tnc">
                                          Terms and Conditions
                                       </a>
                                    </label>
                                 </div>
                              </div>
                              <button type="submit" className="w-full text-white bg-purple-600 hover:bg-purple-700 focus:ring-4 focus:outline-none focus:ring-primary-300 font-medium rounded-lg text-lg px-5 py-2.5 text-center dark:bg-primary-600 dark:hover:bg-primary-700 dark:focus:ring-primary-800">
                                 Create an account
                              </button>
                              <p className="text-sm font-light text-gray-500 dark:text-gray-400">
                                 Already have an account?
                                 <a href="/login" className="font-medium text-primary-600 hover:underline dark:text-primary-500">
                                    Login here
                                 </a>
                              </p>
                           </form>
                        </div>
                     </div>
                  </div>
               </section>
            </div>
         </div>
      </>
   );
};

export default RegisterForm;
