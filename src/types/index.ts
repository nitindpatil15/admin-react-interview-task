export interface User {
  id: number
  firstName: string
  lastName: string
  email: string
  status: 'active' | 'inactive' | 'pending'
  createdAt: string
  updatedAt: string
  address: {
    street: string
    city: string
    zip: string
    country: string
  }
  account: {
    balance: number
    currency: string
  }
}

export interface UserListResponse {
  items: User[]
  pagination: {
    total: number
    page: number
    pageSize: number
  }
}

export interface UsersQueryParams {
  page?: number
  pageSize?: number
  sortBy?: 'createdAt' | 'updatedAt'
  direction?: 'ASC' | 'DESC'
  status?: 'active' | 'inactive' | 'pending'
  email?: string
  balanceFrom?: number
  balanceTo?: number
}

export interface UserStats {
  total: number
  active: number
  inactive: number
  pending: number
}
