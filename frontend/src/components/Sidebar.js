import React from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { FaUserLarge } from 'react-icons/fa6'

const Sidebar = () => {
   const navigate = useNavigate();

   const handleLogout = () => {
      // Clear the token from localStorage or sessionStorage
      localStorage.removeItem('token') || sessionStorage.removeItem("token"); // Assuming the token is stored as 'token'

      // Redirect to the login page
      navigate('/login');
   };

   return (
      
         <div className="my-4 explore w-[20%] flex flex-col text-xl pl-3 ">
            <div className='pl-3'>
               <FaUserLarge className='size-16' />
            </div>
            <Link to={"/dashboard"} className='py-2 font-semibold w-[80%] my-2 hover:bg-gray-800 hover:border rounded-full flex justify-start pl-3'>Dashboard</Link>
            <Link to={"/your-notes"} className='py-2 font-semibold w-[80%] my-2 hover:bg-gray-800 hover:border rounded-full flex justify-start pl-3'>Your Notes</Link>
            <Link to={"/your-profile"} className='py-2 font-semibold w-[80%] my-2 hover:bg-gray-800 hover:border rounded-full flex justify-start pl-3'>Your Profile</Link>
            <Link to={"/settings"} className='py-2 font-semibold w-[80%] my-2 hover:bg-gray-800 hover:border rounded-full flex justify-start pl-3'>Settings</Link>
            <button onClick={handleLogout} className='py-2 font-semibold w-[80%] my-2 hover:bg-gray-800 hover:border rounded-full flex justify-start pl-3'>
               Logout
            </button>
         </div>
      
   )

}
export default Sidebar;
