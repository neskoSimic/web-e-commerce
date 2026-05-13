import { io, Socket } from 'socket.io-client'

let socket: Socket | null = null

export function connectSocket(token: string) {
  socket = io('http://localhost:3001', {
    auth: {
      token: `Bearer ${token}`,
    },
  })

  socket.on('connect', () => {
    console.log('🟢 Socket connected:', socket!.id)
  })

  socket.on('connect_error', (err) => {
    console.error('🔴 Socket error:', err.message)
  })

  return socket
}

export function getSocket() {
  return socket
}
