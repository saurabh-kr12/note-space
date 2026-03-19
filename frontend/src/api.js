import axios from "axios";

const API = axios.create({ baseURL: "http://localhost:5000" });

export const register = (data) => API.post("/register", data);
export const login = (data) => API.post("/login", data);
export const saveNotes = (data, token) =>
   API.post("/savenotes", data, {
      headers: {
         Authorization: `Bearer ${token}`,
      },
   });

export const getNotes = (token) =>
   API.get("/getnotes", {
      headers: {
         Authorization: `Bearer ${token}`,
      },
   });

export const getSortedNotes = (token) =>
   API.get("/fetchsortednotes", {
      headers: {
         Authorization: `Bearer ${token}`,
      },
   });

export const deleteNote = (noteId, token) =>
   API.delete(`/deletenote/${noteId}`, {
      headers: {
         Authorization: `Bearer ${token}`,
      },
   });

export const searchNotes = (query, token) =>
   API.get(`/searchnotes?query=${query}`, {
      headers: {
         Authorization: `Bearer ${token}`,
      },
   });

export const updateNote = async (noteId, noteData, token) => {
   API.put(`/editnote/${noteId}`, noteData, {
      headers: {
         Authorization: `Bearer ${token}`,
      }
   });
};

export const sendOTP = async (data) => {
   API.post("/forgot-password", { email: data.email })
}

