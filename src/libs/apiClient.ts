import axios from "axios";

const apiClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL, // e.g. https://api.example.com
  headers: {
    "Content-Type": "application/json",
  },
  // The hosted API sleeps when idle and takes about a minute to wake.
  timeout: 90000,
});

export default apiClient;
