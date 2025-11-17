import { useQuery } from '@tanstack/react-query'
import type {
  User,
  UserListResponse,
  UsersQueryParams,
  UserStats,
} from '../types'

const API_BASE_URL = 'http://localhost:50000'

export const fetchUsers = async (
  params: UsersQueryParams = {},
): Promise<UserListResponse> => {
  const searchParams = new URLSearchParams()

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      searchParams.append(key, value.toString())
    }
  })

  const response = await fetch(`${API_BASE_URL}/users?${searchParams}`)
  if (!response.ok) {
    if (response.status === 412) {
      throw new Error(`Precondition Failed: ${response.statusText}`)
    }
    throw new Error('Failed to fetch users')
  }
  return response.json()
}

export const fetchUserById = async (id: number): Promise<User> => {
  const response = await fetch(`${API_BASE_URL}/users/${id}`)
  if (!response.ok) {
    throw new Error('Failed to fetch user')
  }
  return response.json()
}

export const useUsers = (params: UsersQueryParams = {}) => {
  return useQuery({
    queryKey: ['users', params],
    queryFn: () => fetchUsers(params),
    staleTime: 5 * 60 * 1000, // 5 minutes
  })
}

export const useUser = (id: number) => {
  return useQuery({
    queryKey: ['user', id],
    queryFn: () => fetchUserById(id),
    enabled: !!id,
    staleTime: 5 * 60 * 1000,
  })
}

export const useUserStats = () => {
  return useQuery({
    queryKey: ['userStats'],
    queryFn: async (): Promise<UserStats> => {
      const [allUsers, activeUsers, inactiveUsers, pendingUsers] =
        await Promise.all([
          fetchUsers({ page: 1, pageSize: 1 }),
          fetchUsers({ page: 1, pageSize: 1, status: 'active' }),
          fetchUsers({ page: 1, pageSize: 1, status: 'inactive' }),
          fetchUsers({ page: 1, pageSize: 1, status: 'pending' }),
        ])

      return {
        total: allUsers.pagination.total,
        active: activeUsers.pagination.total,
        inactive: inactiveUsers.pagination.total,
        pending: pendingUsers.pagination.total,
      }
    },
    staleTime: 5 * 60 * 1000,
  })
}

export const useRecentUsers = () => {
  return useQuery({
    queryKey: ['recentUsers'],
    queryFn: () =>
      fetchUsers({
        page: 1,
        pageSize: 5,
        sortBy: 'createdAt',
        direction: 'DESC',
        status: 'active',
      }),
    staleTime: 5 * 60 * 1000,
  })
}
