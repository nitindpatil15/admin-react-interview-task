import { createFileRoute, Link } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { Card, Row, Col, Statistic, List, Avatar, Typography, Breadcrumb } from 'antd'
import { UserOutlined, CheckCircleOutlined, ClockCircleOutlined, ExclamationCircleOutlined } from '@ant-design/icons'
import { useUserStats, useRecentUsers } from '../../integrations/api'

const { Title, Text } = Typography

const Dashboard: React.FunctionComponent = () => {
  const { t } = useTranslation()
  const { data: stats, isLoading: statsLoading } = useUserStats()
  const { data: recentUsers, isLoading: recentLoading } = useRecentUsers()

  const statsCards = [
    {
      title: t('dashboard.totalUsers'),
      value: stats?.total || 0,
      icon: <UserOutlined />,
      color: '#1890ff',
    },
    {
      title: t('dashboard.activeUsers'),
      value: stats?.active || 0,
      icon: <CheckCircleOutlined />,
      color: '#52c41a',
    },
    {
      title: t('dashboard.inactiveUsers'),
      value: stats?.inactive || 0,
      icon: <ExclamationCircleOutlined />,
      color: '#faad14',
    },
    {
      title: t('dashboard.pendingUsers'),
      value: stats?.pending || 0,
      icon: <ClockCircleOutlined />,
      color: '#f5222d',
    },
  ]

  return (
    <div className="tw:p-6">
      <Breadcrumb className="tw:mb-4">
        <Breadcrumb.Item>{t('dashboard.title')}</Breadcrumb.Item>
      </Breadcrumb>

      <Title level={2} className="tw:mb-6">
        {t('dashboard.title')}
      </Title>

      <Row gutter={[16, 16]} className="tw:mb-8">
        {statsCards.map((stat, index) => (
          <Col xs={24} sm={12} md={6} key={index}>
            <Card loading={statsLoading}>
              <Statistic
                title={stat.title}
                value={stat.value}
                prefix={<span style={{ color: stat.color }}>{stat.icon}</span>}
                valueStyle={{ color: stat.color }}
              />
            </Card>
          </Col>
        ))}
      </Row>

      <Card
        title={t('dashboard.recentUsers')}
        extra={<Link to="/users/list">{t('dashboard.viewAllUsers')}</Link>}
        loading={recentLoading}
      >
        {recentUsers?.items && recentUsers.items.length > 0 ? (
          <List
            dataSource={recentUsers.items}
            renderItem={(user) => (
              <List.Item>
                <List.Item.Meta
                  avatar={<Avatar icon={<UserOutlined />} />}
                  title={`${user.firstName} ${user.lastName}`}
                  description={
                    <div>
                      <Text>{user.email}</Text>
                      <br />
                      <Text type="secondary">
                        {new Date(user.createdAt).toLocaleDateString()}
                      </Text>
                    </div>
                  }
                />
              </List.Item>
            )}
          />
        ) : (
          <Text type="secondary">{t('dashboard.noRecentUsers')}</Text>
        )}
      </Card>
    </div>
  )
}

export const Route = createFileRoute('/')({
  component: Dashboard,
})
