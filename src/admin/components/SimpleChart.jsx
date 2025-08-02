import React from 'react';
import { Card, Typography, Row, Col, Progress } from 'antd';
import { RiseOutlined, FallOutlined } from '@ant-design/icons';

const { Text, Title } = Typography;

const SimpleChart = ({ data, title, type = 'bar' }) => {
  if (!data || data.length === 0) {
    return (
      <div style={{ textAlign: 'center', padding: '40px 0' }}>
        <Text type="secondary">Chưa có dữ liệu để hiển thị</Text>
      </div>
    );
  }

  const maxValue = Math.max(...data.map(item => item.value || 0));

  return (
    <div>
      <Title level={5} style={{ marginBottom: '16px' }}>{title}</Title>
      <div style={{ height: '200px', overflowY: 'auto' }}>
        {data.map((item, index) => (
          <div key={index} style={{ marginBottom: '12px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
              <Text style={{ fontSize: '12px' }}>{item.label}</Text>
                             <Text strong style={{ fontSize: '12px' }}>
                 {type === 'currency' ? `${(item.value || 0).toLocaleString('vi-VN')}₫` : (item.value || 0)}
               </Text>
            </div>
                         <Progress
               percent={Math.round(((item.value || 0) / maxValue) * 100)}
               size="small"
               strokeColor={{
                 '0%': '#108ee9',
                 '100%': '#87d068',
               }}
               showInfo={false}
             />
          </div>
        ))}
      </div>
    </div>
  );
};

export default SimpleChart; 