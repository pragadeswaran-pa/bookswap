export type User = {
  _id: string
  name: string
  email: string
  city?: string
  pincode?: string
  profileImage?: string
  location?: { type: 'Point'; coordinates: [number, number] }
}

export type Book = {
  _id: string
  title: string
  author: string
  genre?: string
  condition: 'New' | 'Used'
  description?: string
  imageUrl?: string
  owner: User
  isAvailable: boolean
  createdAt: string
}

export type Trade = {
  _id: string
  requester: User
  owner: User
  requestedBook: Book
  offeredBook?: Book
  status: 'Pending' | 'Accepted' | 'Confirmed' | 'Completed' | 'Rejected' | 'Cancelled'
  logs: Array<{ from: string; to: string; by: string; at: string; note?: string }>
  createdAt: string
  completedAt?: string
}

export type Message = {
  _id: string
  trade: string
  from: User
  to: User
  text: string
  createdAt: string
  readAt?: string
}

export type Notification = {
  _id: string
  type: 'TRADE' | 'CHAT' | 'SYSTEM'
  title: string
  body?: string
  meta?: any
  readAt?: string
  createdAt: string
}

