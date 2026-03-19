import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useNavigate, useLocation } from "react-router-dom";
import { saveNotes, updateNote, getSortedNotes } from "../api";
import Sidebar from "../components/Sidebar";
import axios from "axios";

const Dashboard = () => {
  const [userDetails, setUserDetails] = useState({ username: "", email: "" });
  const [notes, setNotes] = useState([]); // State to store user's notes
  const [editingNote, setEditingNote] = useState(null); // State to track the note being edited
  const navigate = useNavigate();
  const location = useLocation();

  const {
    register: formRegister,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm();

  // Fetch notes
  const fetchNotes = async () => {
    try {
      const token = localStorage.getItem("token") || sessionStorage.getItem("token");
      const response = await getSortedNotes(token);
      setNotes(response.data);
    } catch (error) {
      console.error("Error fetching notes:", error);
    }
  };

  // Fetch user details and notes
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

        // Fetch notes
        await fetchNotes();

        // Check if redirected with a note to edit
        if (location.state?.note) {
          setEditingNote(location.state.note);
          reset({
            title: location.state.note.title,
            description: location.state.note.description,
          });
        }

        // Clear location state to avoid retaining the note on refresh
        navigate(location.pathname, { replace: true });
      } catch (error) {
        console.error("Error fetching user details or notes:", error);
        if (error.response?.status === 401) {
          navigate("/login");
        }
      }
    };

    fetchUserDetails();
  }, [navigate, location.state, reset]);

  const onSubmit = async (data) => {
    try {
      const token = localStorage.getItem("token") || sessionStorage.getItem("token");

      if (editingNote) {
        // Update the note if in editing mode 
        await updateNote(editingNote._id, data, token);
        await fetchNotes()
        // Reset the editing state to allow creating new notes
        setEditingNote(null);
      } else {
        // Save a new note otherwise
        await saveNotes(data, token);
      }

      // Clear the form fields
      reset({
        title: "",
        description: "",
      });

      await fetchNotes(); // Refresh notes
    } catch (error) {
      console.error("Error saving note:", error);
    }
  };

  const watchFields = watch(["title", "description"]); // Watch form fields to enable Save button conditionally

  return (
    <div className="w-[90%] m-auto flex min-h-screen">
      <Sidebar />
      <div className="sep w-[1px] min-h-[674px] bg-slate-600"></div>
      <div className="create-notes w-[50%] my-4">
        <h1 className="text-4xl mx-3 text-green-200 font-bold">Hi {userDetails.username}</h1>
        <h2 className="text-3xl mx-3 text-green-200 font-semibold">Welcome to NoteSpace...</h2>
        <div className="sep mt-3 bg-gray-700 w-full h-[1px]"></div>
        <div className="flex flex-col mx-3">
          <div className="text-center mt-4 mb-2 text-2xl text-green-100 ">
            {editingNote ? "Edit Your Note" : "Create Your Notes Here"}
          </div>
          <form
            className="space-y-4 md:space-y-6"
            onSubmit={handleSubmit(onSubmit)}
          >
            <div>
              <label
                htmlFor="title"
                className="block mb-2 text-sm font-medium text-gray-900 dark:text-white"
              >
                Title
              </label>
              <input
                type="text"
                id="title"
                className="bg-gray-50 border border-gray-300 text-gray-900 rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500"
                placeholder="Enter title of the notes.."
                {...formRegister("title", { required: "Title is required!" })}
              />
              {errors.title && (
                <span className="text-red-500">{errors.title.message}</span>
              )}
            </div>
            <div>
              <label
                htmlFor="description"
                className="block mb-2 text-sm font-medium text-gray-900 dark:text-white"
              >
                Description
              </label>
              <textarea
                placeholder="Enter description of your notes..."
                className="bg-gray-700 resize-none p-1 w-full h-28 rounded-lg"
                {...formRegister("description", {
                  required: "Description is required!",
                })}
              ></textarea>
              {errors.description && (
                <span className="text-red-500">{errors.description.message}</span>
              )}
            </div>
            <button
              type="submit"
              disabled={
                editingNote &&
                watchFields["title"] === editingNote.title &&
                watchFields["description"] === editingNote.description
              }
              className="w-full text-white bg-primary-600 hover:bg-primary-700 focus:ring-4 focus:outline-none focus:ring-primary-300 font-medium rounded-lg text-sm px-5 py-2.5 text-center dark:bg-purple-600 dark:hover:bg-purple-700 dark:focus:ring-primary-800"
            >
              {editingNote ? "Update Note" : "Save Note"}
            </button>
          </form>
        </div>
      </div>
      <div className="sep w-[1px] bg-slate-600"></div>
      <div className="my-notes w-[30%]">
        <div className="text-2xl p-3 font-semibold">Your recent notes</div>
        <div className="h-sep bg-gray-700 h-[1px] min-w-full"></div>
        {notes.length > 0 ? (
          notes.map((note, index) => (
            <div
              key={index}
              className="border border-gray-500 h-[110px] overflow-hidden over my-3 mx-2 rounded-lg px-2 py-1 bg-gray-800 text-white"
            >
              <div className="title">
                <span className="text-xl text-green-300 font-semibold">Title: </span>
                <span className="text-gray-300">{note.title || "No Title"}</span>
              </div>
              <div className="desc">
                <span className="text-xl text-green-300 font-semibold">Description: </span>
                <span className="text-gray-300">{note.description}</span>
              </div>
            </div>
          ))
        ) : (
          <div className="text-gray-400 mx-3 mt-4">No notes found. Start by creating a new note!</div>
        )}
      </div>
      <div className="sep w-[1px] bg-slate-600"></div>
    </div>
  );
};

export default Dashboard;
