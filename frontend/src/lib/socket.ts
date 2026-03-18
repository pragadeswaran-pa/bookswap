import { io, Socket } from 'socket.io-client'
import { env } from './env'
import { getAccessToken } from './storage'

let socket: Socket | null = null

export function getSocket(): Socket {
  if (socket) return socket
  socket = io(env.apiUrl, {
    transports: ['websocket'],
    auth: { token: getAccessToken() },
  })
  return socket
}

export function resetSocket() {
  if (socket) {
    socket.disconnect()
    socket = null
  }
}

