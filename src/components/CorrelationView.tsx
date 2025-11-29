import React from 'react';
import { Card, Descriptions, Table, Tag, Typography, Tabs, Tooltip, List, Button, Space } from 'antd';
import type { CorrelationResult, Candidate } from '../types';
import { RobotOutlined, LikeOutlined, DislikeOutlined, LikeFilled, DislikeFilled } from '@ant-design/icons';

const { Title } = Typography;

interface CorrelationViewProps {
  data: CorrelationResult;
  feedback: Record<string, boolean>;
  onFeedback: (id: string, isRelated: boolean) => void;
}

const CorrelationView: React.FC<CorrelationViewProps> = ({ data, feedback, onFeedback }) => {
  const { regression, candidates, aiSummary } = data;

  const getCandidateId = (candidate: Candidate) => {
    return candidate.event.incidentId?.toString() || candidate.event.hash || 'unknown';
  };

  const renderRegressionDetails = () => (
    <Descriptions bordered size="small" column={{ xxl: 4, xl: 3, lg: 3, md: 3, sm: 2, xs: 1 }}>
      <Descriptions.Item label="Service">{regression.service}</Descriptions.Item>
      <Descriptions.Item label="Environment">{regression.environment}</Descriptions.Item>
      <Descriptions.Item label="Region">{regression.region}</Descriptions.Item>
      <Descriptions.Item label="Datacenter">{regression.datacenter}</Descriptions.Item>
      <Descriptions.Item label="Metric Type">{regression.metricType}</Descriptions.Item>
      <Descriptions.Item label="Severity">
        <Tag color={regression.severity <= 2 ? 'red' : 'orange'}>
          Sev {regression.severity}
        </Tag>
      </Descriptions.Item>
      <Descriptions.Item label="Status">
        <Tag color={regression.status === 'Mitigated' ? 'green' : 'blue'}>
          {regression.status}
        </Tag>
      </Descriptions.Item>
      <Descriptions.Item label="Timestamp">{new Date(regression.timestamp).toLocaleString()}</Descriptions.Item>
      <Descriptions.Item label="Deviation">{(regression.deviationPct * 100).toFixed(2)}%</Descriptions.Item>
    </Descriptions>
  );

  const renderAiSummary = () => {
    if (!aiSummary) return null;
    return (
      <Card 
        size="small" 
        title={<><RobotOutlined /> AI Analysis</>} 
        style={{ marginBottom: 16, background: '#f6ffed', borderColor: '#b7eb8f' }}
      >
        <p><b>Analysis:</b> {aiSummary.analysis}</p>
        <div style={{ marginTop: 8 }}>
          <b>Supporting Signals:</b>
          <List
            size="small"
            dataSource={aiSummary.supportingSignals}
            renderItem={(item) => <List.Item style={{ padding: '4px 0' }}>• {item}</List.Item>}
          />
        </div>
        <div style={{ marginTop: 8, fontSize: '12px', color: '#888' }}>
          Confidence: {(aiSummary.confidence * 100).toFixed(0)}% | Model: {aiSummary.model}
        </div>
      </Card>
    );
  };

  const columns = [
    {
      title: 'Title',
      dataIndex: ['event', 'title'],
      key: 'title',
      render: (text: string, record: Candidate) => (
        <a href={record.event.sourceLink} target="_blank" rel="noopener noreferrer">
          {text || `Incident ${record.event.incidentId}`}
        </a>
      ),
    },
    {
      title: 'Confidence',
      dataIndex: 'confidence',
      key: 'confidence',
      render: (val: number) => (
        <Tooltip title={`Score: ${val.toFixed(4)}`}>
          <Tag color={val > 0.8 ? 'green' : val > 0.5 ? 'blue' : 'default'}>
            {(val * 100).toFixed(1)}%
          </Tag>
        </Tooltip>
      ),
      sorter: (a: Candidate, b: Candidate) => a.confidence - b.confidence,
      defaultSortOrder: 'descend' as const,
    },
    {
      title: 'Severity',
      dataIndex: ['event', 'severity'],
      key: 'severity',
      render: (val: number) => (
        <Tag color={val <= 2 ? 'red' : 'orange'}>Sev {val}</Tag>
      ),
      width: 100,
    },
    {
      title: 'Status',
      dataIndex: ['event', 'status'],
      key: 'status',
      width: 120,
    },
    {
      title: 'Time',
      dataIndex: ['event', 'timeOfEvent'],
      key: 'time',
      render: (val: string) => new Date(val).toLocaleString(),
      width: 200,
    },
    {
      title: 'Explanation',
      dataIndex: 'explanation',
      key: 'explanation',
      ellipsis: true,
      render: (text: string) => (
        <Tooltip title={text}>
          <span>{text}</span>
        </Tooltip>
      )
    },
    {
      title: 'Feedback',
      key: 'feedback',
      width: 100,
      render: (_: any, record: Candidate) => {
        const id = getCandidateId(record);
        const isRelated = feedback[id];
        return (
          <Space>
            <Button 
              type="text" 
              icon={isRelated === true ? <LikeFilled style={{ color: '#52c41a' }} /> : <LikeOutlined />} 
              onClick={() => onFeedback(id, true)}
            />
            <Button 
              type="text" 
              icon={isRelated === false ? <DislikeFilled style={{ color: '#ff4d4f' }} /> : <DislikeOutlined />} 
              onClick={() => onFeedback(id, false)}
            />
          </Space>
        );
      }
    }
  ];

  const renderCandidates = () => {
    const items = Object.keys(candidates).map(key => ({
      key,
      label: key.toUpperCase(),
      children: (
        <Table
          dataSource={candidates[key]}
          columns={columns}
          rowKey={(record) => record.event.incidentId?.toString() || record.event.hash || Math.random().toString()}
          pagination={{ pageSize: 5 }}
          expandable={{
            expandedRowRender: (record) => (
              <div style={{ margin: 0 }}>
                <p><b>Explanation:</b> {record.explanation}</p>
                <p><b>Factors:</b></p>
                <ul>
                  {Object.entries(record.factors).map(([k, v]) => {
                     if (typeof v === 'number') {
                         return <li key={k}>{k}: {v.toFixed(4)}</li>
                     }
                     return null;
                  })}
                </ul>
              </div>
            ),
          }}
        />
      ),
    }));

    return <Tabs items={items} />;
  };

  return (
    <div style={{ padding: 16, background: '#fff' }}>
      <Title level={5}>Regression Details</Title>
      {renderRegressionDetails()}
      
      <div style={{ marginTop: 24 }}>
        {renderAiSummary()}
      </div>

      <div style={{ marginTop: 24 }}>
        <Title level={5}>Correlated Candidates</Title>
        {renderCandidates()}
      </div>
    </div>
  );
};

export default CorrelationView;