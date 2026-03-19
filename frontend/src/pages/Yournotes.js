import React, { useState, useEffect } from "react";
import Sidebar from "../components/Sidebar";
import { useNavigate } from "react-router-dom";
import { getNotes, deleteNote } from "../api";
import { MdDelete } from "react-icons/md";
import { FaReadme, FaEdit, FaSearch } from "react-icons/fa";

const Yournotes = () => {
   const [notes, setNotes] = useState([]); // State to store user's notes
   const [searchResults, setSearchResults] = useState([]); // State to store filtered notes
   const [query, setQuery] = useState(""); // State to track search input
   const [expandedRow, setExpandedRow] = useState(null); // Track which row is expanded
   const navigate = useNavigate();

   // Fetch user details and notes
   useEffect(() => {
      const fetchNotesDetails = async () => {
         try {
            const token = localStorage.getItem("token") || sessionStorage.getItem("token");
            if (!token) {
               navigate("/login");
               return;
            }
            // Fetch notes
            const notesResponse = await getNotes(token);
            setNotes(notesResponse.data);
            setSearchResults(notesResponse.data); // Initialize search results with all notes
         } catch (error) {
            console.error("Error fetching notes:", error);
            if (error.response?.status === 401) {
               navigate("/login");
            }
         }
      };

      fetchNotesDetails();
   }, [navigate]);

   // Highlight matching words in the note
   const highlightMatches = (text, query) => {
      if (!query) return text; // Return unmodified text if query is empty
      const regex = new RegExp(`(${query})`, "gi"); // Match case-insensitive query
      return text.replace(regex, `<span class="bg-purple-600 text-white rounded-sm">$1</span>`); // Highlight matches
   };

   // Handle Search in real-time
   const handleSearch = (e) => {
      const searchQuery = e.target.value.toLowerCase();
      setQuery(searchQuery);

      if (!searchQuery.trim()) {
         setSearchResults(notes); // Reset search results when query is empty
         return;
      }

      // Filter notes by title, description, or formatted date
      const filteredNotes = notes.filter((note) => {
         // Format createdAt to match query
         const noteDate = new Date(note.createdAt).toLocaleDateString().toLowerCase();
         return (
            note.title.toLowerCase().includes(searchQuery) ||
            note.description.toLowerCase().includes(searchQuery) ||
            noteDate.includes(searchQuery) // Check if the query matches the formatted date
         );
      });

      setSearchResults(filteredNotes);
   };

   // Handle Read button toggle
   const toggleRead = (index) => {
      setExpandedRow(expandedRow === index ? null : index); // Toggle between expanded and collapsed
   };

   // Handle Delete functionality
   const handleDelete = async (noteId) => {
      try {
         const token = localStorage.getItem("token") || sessionStorage.getItem("token");
         const response = await deleteNote(noteId, token);
         console.log(response.data.message); // "Note deleted successfully!"

         // Update state/UI after deletion
         setNotes((prevNotes) => prevNotes.filter((note) => note._id !== noteId));
         setSearchResults((prevResults) => prevResults.filter((note) => note._id !== noteId));
      } catch (error) {
         console.error("Error deleting note:", error.response?.data?.error || error.message);
      }
   };
   
   // Edit a note
   const handleEdit = (note) => {
      navigate("/dashboard", { state: { note } }); // Pass the selected note to the dashboard
   };

   return (
      <div className="w-[90%] m-auto flex">
         <Sidebar />
         <div className="sep w-[1px] min-h-screen bg-slate-600"></div>
         <div className="tables w-[70%] mx-auto">
            <div className="search-header flex py-3 items-center justify-between">
               <h1 className="text-3xl font-bold text-green-300">Your Previous Notes</h1>
               <div className="search-container w-64 flex items-center relative">
                  <input
                     type="text"
                     className="bg-gray-700 text-gray-400 rounded-full w-64 h-10 px-2"
                     placeholder="Search notes..."
                     value={query}
                     onChange={handleSearch}
                  />
                  <FaSearch className="size-5 hover:fill-white fill-slate-400 relative left-[-30px]" />
               </div>
            </div>
            <div className="relative overflow-x-auto shadow-md sm:rounded-lg mt-2">
               <table className="w-full text-left rtl:text-right text-gray-500 dark:text-gray-400">
                  <thead className="text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
                     <tr>
                        <th scope="col" className="px-6 py-3 w-[20%]">Title</th>
                        <th scope="col" className="px-6 py-3 w-[50%]">Description</th>
                        <th scope="col" className="px-6 py-3 w-[10%]">Date</th>
                        <th scope="col" className="px-6 py-3 w-[20%]">Action</th>
                     </tr>
                  </thead>
                  <tbody>
                     {searchResults.length > 0 ? (
                        searchResults.map((note, index) => (
                           <tr
                              key={note._id}
                              className={`bg-white border-b dark:bg-gray-800 dark:border-gray-700 ${expandedRow === index ? '' : 'max-h-10 overflow-hidden'}`}
                           >
                              <th
                                 scope="row"
                                 className="px-6 py-4 font-medium text-gray-900 whitespace-nowrap dark:text-white truncate"
                                 dangerouslySetInnerHTML={{ __html: highlightMatches(note.title, query) }} // Highlight matches in title
                              ></th>
                              <td
                                 className={`px-6 py-4 ${expandedRow === index
                                    ? 'overflow-visible'
                                    : 'line-clamp-2 max-h-16 overflow-hidden'
                                    }`}
                                 dangerouslySetInnerHTML={{ __html: highlightMatches(note.description, query) }} // Highlight matches in description
                              ></td>
                              <td
                                 className="px-6 py-4"
                                 dangerouslySetInnerHTML={{
                                    __html: highlightMatches(new Date(note.createdAt).toLocaleDateString(), query),
                                 }}
                              >                        
                              </td>
                              <td className="px-6 py-4 text-center">
                                 <div className="flex justify-center items-center gap-4">
                                    <button onClick={() => toggleRead(index)}>
                                       <FaReadme className="size-6 hover:fill-white" />
                                    </button>
                                    <button onClick={()=> handleEdit(note)}>
                                       <FaEdit className="size-6 ml-2 hover:fill-white" />
                                    </button>
                                    <button onClick={() => handleDelete(note._id)}>
                                       <MdDelete className="size-6 hover:fill-white" />
                                    </button>
                                 </div>
                              </td>
                           </tr>
                        ))
                     ) : (
                        <tr>
                           <td colSpan="4" className="text-gray-400 mx-3 mt-4">
                              No notes found. Start by creating a new note!
                           </td>
                        </tr>
                     )}
                  </tbody>
               </table>
            </div>
         </div>
      </div>
   );
};

export default Yournotes;

