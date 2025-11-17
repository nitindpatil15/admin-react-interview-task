import { createFileRoute, useSearch, useNavigate } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { Table, Select, Card, Breadcrumb, Typography, Tag, Space } from 'antd'
import { useUsers } from '../../../integrations/api'
import type { User, UsersQueryParams } from '../../../types'
import type { TableProps } from 'antd'

const { Title } = Typography
const { Option } = Select

const UsersList: React.FunctionComponent = () => {
  const { t } = useTranslation()
  const search = useSearch({ from: '/users/list' }) as UsersQueryParams
  const navigate = useNavigate({ from: '/users/list' })

  const { data: usersData, isLoading, error } = useUsers(search)

  const handleStatusFilter = (value: string | undefined) => {
    navigate({
      search: (prev) => ({
        ...prev,
        status: value,
        page: 1, // Reset to first page when filtering
      }),
    })
  }

  const handleTableChange: TableProps<User>['onChange'] = (pagination, filters, sorter) => {
    const newSearch: UsersQueryParams = {
      ...search,
      page: pagination.current,
      pageSize: pagination.pageSize,
    }

    if (sorter && 'field' in sorter && sorter.field) {
      newSearch.sortBy = sorter.field as 'createdAt' | 'updatedAt'
      newSearch.direction = sorter.order === 'ascend' ? 'ASC' : 'DESC'
    }

    if (filters.status && filters.status.length > 0) {
      newSearch.status = filters.status[0] as 'active' | 'inactive' | 'pending'
    }

    navigate({
      search: newSearch,
    })
  }

  const columns = [
    {
      title: t('usersList.id'),
      dataIndex: 'id',
      key: 'id',
      sorter: true,
    },
    {
      title: t('usersList.firstName'),
      dataIndex: 'firstName',
      key: 'firstName',
      sorter: true,
    },
    {
      title: t('usersList.lastName'),
      dataIndex: 'lastName',
      key: 'lastName',
      sorter: true,
    },
    {
      title: t('usersList.email'),
      dataIndex: 'email',
      key: 'email',
      sorter: true,
    },
    {
      title: t('usersList.status'),
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => {
        const color = status === 'active' ? 'green' : status === 'inactive' ? 'orange' : 'red'
        return <Tag color={color}>{t(`usersList.${status}`)}</Tag>
      },
      filters: [
        { text: t('usersList.active'), value: 'active' },
        { text: t('usersList.inactive'), value: 'inactive' },
        { text: t('usersList.pending'), value: 'pending' },
      ],
    },
    {
      title: t('usersList.balance'),
      dataIndex: ['account', 'balance'],
      key: 'balance',
      render: (balance: number, record: User) => `${balance} ${record.account.currency}`,
      sorter: true,
    },
    {
      title: t('usersList.createdAt'),
      dataIndex: 'createdAt',
      key: 'createdAt',
      render: (date: string) => new Date(date).toLocaleDateString(),
      sorter: true,
    },
    {
      title: t('usersList.updatedAt'),
      dataIndex: 'updatedAt',
      key: 'updatedAt',
      render: (date: string) => new Date(date).toLocaleDateString(),
      sorter: true,
    },
    {
      title: t('usersList.actions'),
      key: 'actions',
      render: () => (
        <Space>
          {/* Future actions like edit, delete, view details */}
        </Space>
      ),
    },
  ]

  if (error) {
    return (
      <div className="tw:p-6">
        <Card>
          <Typography.Text type="danger">{t('usersList.error')}</Typography.Text>
        </Card>
      </div>
    )
  }

  return (
    <div className="tw:p-6">
      <Breadcrumb className="tw:mb-4">
        <Breadcrumb.Item>Users</Breadcrumb.Item>
        <Breadcrumb.Item>{t('usersList.title')}</Breadcrumb.Item>
      </Breadcrumb>

      <Title level={2} className="tw:mb-6">
        {t('usersList.title')}
      </Title>

      <Card className="tw:mb-4">
        <div className="tw:flex tw:items-center tw:gap-4">
          <span>{t('usersList.filterByStatus')}:</span>
          <Select
            placeholder={t('usersList.allStatuses')}
            style={{ width: 200 }}
            allowClear
            onChange={handleStatusFilter}
            defaultValue={search.status}
          >
            <Option value="active">{t('usersList.active')}</Option>
            <Option value="inactive">{t('usersList.inactive')}</Option>
            <Option value="pending">{t('usersList.pending')}</Option>
          </Select>
        </div>
      </Card>

      <Card>
        <Table
          columns={columns}
          dataSource={usersData?.items || []}
          loading={isLoading}
          rowKey="id"
          onChange={handleTableChange}
          pagination={{
            current: usersData?.pagination.page || 1,
            pageSize: usersData?.pagination.pageSize || 10,
            total: usersData?.pagination.total || 0,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total, range) =>
              `${range[0]}-${range[1]} of ${total} items`,
          }}
          locale={{
            emptyText: t('usersList.noUsers'),
          }}
        />
      </Card>
    </div>
  )
}

export const Route = createFileRoute('/users/list')({
  component: UsersList,
  validateSearch: (search: Record<string, unknown>): UsersQueryParams => ({
    page: typeof search.page === 'number' ? search.page : 1,
    pageSize: typeof search.pageSize === 'number' ? search.pageSize : 10,
    sortBy: typeof search.sortBy === 'string' ? search.sortBy as 'createdAt' | 'updatedAt' : undefined,
    direction: typeof search.direction === 'string' ? search.direction as 'ASC' | 'DESC' : undefined,
    status: typeof search.status === 'string' ? search.status as 'active' | 'inactive' | 'pending' : undefined,
    email: typeof search.email === 'string' ? search.email : undefined,
    balanceFrom: typeof search.balanceFrom === 'number' ? search.balanceFrom : undefined,
    balanceTo: typeof search.balanceTo === 'number' ? search.balanceTo : undefined,
  }),
})
