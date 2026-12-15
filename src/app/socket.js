import { io } from 'socket.io-client'

let socket = null

// One authenticated socket per session (the JWT cookie is sent automatically)
export function getSocket() {
  if (!socket) {
    socket = io(import.meta.env.VITE_SOCKET_URL || undefined, { withCredentials: true, auth: (cb) => cb({ token: localStorage.getItem('token') }) })
  }
  return socket
}

export function closeSocket() {
  if (socket) {
    socket.close()
    socket = null
  }
}
