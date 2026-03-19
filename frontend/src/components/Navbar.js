import React from 'react'
import { CgNotes } from "react-icons/cg";

const Navbar = () => {
   return (
      
         <header className="bg-slate-800 p-3 font-bold text-2xl flex justify-between px-10">
            <div className="flex gap-1">
               <span className="my-1"><CgNotes /></span>
               <div>
                  <span className="text-green-500">Note</span>
                  <span>Space</span>
               </div>
            </div>
            <div>
               <ul className="flex text-lg font-semibold gap-4">
                  <li className="cursor-pointer hover:underline">About</li>
                  <li className="cursor-pointer hover:underline">Contact Us</li>
               </ul>
            </div>
         </header>
      
   )
}

export default Navbar
