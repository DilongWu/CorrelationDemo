import { useState } from 'react'
import CorrelationView from './components/CorrelationView.tsx'
import demoData from '../demoresult.json'
import type { CorrelationResult } from './types'
import { Layout, Typography, Table, Tag, Card, Statistic, Row, Col } from 'antd'
import { CheckCircleOutlined, CloseCircleOutlined } from '@ant-design/icons'

const { Header, Content, Footer } = Layout;
const { Title } = Typography;

function App() {
  const data = demoData as unknown as CorrelationResult[];
  const [feedback, setFeedback] = useState<Record<string, boolean>>({});

  const handleFeedback = (id: string, isRelated: boolean) => {
    setFeedback(prev => ({ ...prev, [id]: isRelated }));
  };

  const calculateAccuracy = () => {
    const total = Object.keys(feedback).length;
    if (total === 0) return { accuracy: 0, total: 0, related: 0, notRelated: 0 };
    
    const related = Object.values(feedback).filter(v => v).length;
    const notRelated = total - related;
    return {
      accuracy: (related / total) * 100,
      total,
      related,
      notRelated
    };
  };

  const stats = calculateAccuracy();

  const columns = [
    {
      title: 'Title',
      dataIndex: ['regression', 'title'],
      key: 'title',
      render: (text: string) => <b>{text}</b>,
    },
    {
      title: 'Service',
      dataIndex: ['regression', 'service'],
      key: 'service',
    },
    {
      title: 'Environment',
      dataIndex: ['regression', 'environment'],
      key: 'environment',
    },
    {
      title: 'Region',
      dataIndex: ['regression', 'region'],
      key: 'region',
    },
    {
      title: 'Metric',
      dataIndex: ['regression', 'metricType'],
      key: 'metric',
    },
    {
      title: 'Severity',
      dataIndex: ['regression', 'severity'],
      key: 'severity',
      render: (val: number) => (
        <Tag color={val <= 2 ? 'red' : 'orange'}>Sev {val}</Tag>
      ),
    },
    {
      title: 'Status',
      dataIndex: ['regression', 'status'],
      key: 'status',
      render: (val: string) => (
        <Tag color={val === 'Mitigated' ? 'green' : 'blue'}>{val}</Tag>
      ),
    },
    {
      title: 'Timestamp',
      dataIndex: ['regression', 'timestamp'],
      key: 'timestamp',
      render: (val: string) => new Date(val).toLocaleString(),
    },
  ];

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Header style={{ display: 'flex', alignItems: 'center' }}>
        <Title level={3} style={{ color: 'white', margin: 0 }}>Regression Correlation Demo</Title>
      </Header>
      <Content style={{ padding: '24px 50px' }}>
        <div style={{ maxWidth: 1400, margin: '0 auto' }}>
          <Card style={{ marginBottom: 24 }}>
            <Row gutter={16}>
              <Col span={6}>
                <Statistic title="Total Marked" value={stats.total} />
              </Col>
              <Col span={6}>
                <Statistic 
                  title="Accuracy (Precision)" 
                  value={stats.accuracy} 
                  precision={1} 
                  suffix="%" 
                  valueStyle={{ color: stats.accuracy > 80 ? '#3f8600' : stats.accuracy > 50 ? '#faad14' : '#cf1322' }}
                />
              </Col>
              <Col span={6}>
                <Statistic 
                  title="Related (True Positive)" 
                  value={stats.related} 
                  prefix={<CheckCircleOutlined style={{ color: '#52c41a' }} />} 
                />
              </Col>
              <Col span={6}>
                <Statistic 
                  title="Not Related (False Positive)" 
                  value={stats.notRelated} 
                  prefix={<CloseCircleOutlined style={{ color: '#ff4d4f' }} />} 
                />
              </Col>
            </Row>
          </Card>

          <Table
            dataSource={data}
            columns={columns}
            rowKey={(record) => record.regression.id}
            expandable={{
              expandedRowRender: (record) => (
                <CorrelationView 
                  data={record} 
                  feedback={feedback}
                  onFeedback={handleFeedback}
                />
              ),
            }}
          />
        </div>
      </Content>
      <Footer style={{ textAlign: 'center' }}>
        Correlation Demo ©{new Date().getFullYear()}
      </Footer>
    </Layout>
  )
}

export default App
