import { io } from "socket.io-client";

// Determines the URL dynamically: if in browser, use current hostname on port 3001; otherwise localhost
const URL = typeof window !== 'undefined'
    ? `${window.location.protocol}//${window.location.hostname}:3001`
    : "http://localhost:3001";

export const socket = io(URL);
