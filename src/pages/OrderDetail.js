import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Card, Typography, Table, Tag, Spin } from 'antd';
import axios from 'axios';

const { Title } = Typography;

const columns = [
  {
    title: 'Tên sản phẩm',
    dataIndex: 'productName',
    key: 'productName',
  },
  {
    title: 'Số lượng',
    dataIndex: 'quantity',
    key: 'quantity',
  },
  {
    title: 'Giá',
    dataIndex: 'price',
    key: 'price',
    render: (price) => `${price.toLocaleString('vi-VN')} VNĐ`,
  },
  {
    title: 'Thành tiền',
    key: 'total',
    render: (_, record) => `${(record.price * record.quantity).toLocaleString('vi-VN')} VNĐ`,
  },
];

function OrderDetail() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const res = await axios.get(`http://localhost:8080/api/donhang/${id}`);
        const orderData = res.data;
        // Nếu orderData không có danh sách sản phẩm, gọi tiếp API donhangchitiet
        let items = orderData.donHangChiTiets || [];
        if (!items.length) {
          const resDetail = await axios.get(`http://localhost:8080/api/donhangchitiet/${id}`);
          items = resDetail.data;
        }
        setOrder({ ...orderData, items });
      } catch (err) {
        setOrder(null);
      } finally {
        setLoading(false);
      }
    };
    fetchOrder();
  }, [id]);

  if (loading) return <Spin style={{ margin: 40 }} />;
  if (!order) return <div style={{ padding: 24 }}>Không tìm thấy đơn hàng.</div>;

  return (
    <div style={{ padding: 24 }}>
      <Card>
        <Title level={2}>Chi tiết đơn hàng #{order.id}</Title>
        <p><b>Ngày đặt:</b> {order.ngayDat ? new Date(order.ngayDat).toLocaleDateString('vi-VN') : ''}</p>
        <p><b>Trạng thái:</b> {(() => {
          switch (order.trangThai) {
            case 'pending': return <Tag color="orange">Đang xử lý</Tag>;
            case 'processing': return <Tag color="blue">Đang giao hàng</Tag>;
            case 'cancelled': return <Tag color="red">Đã hủy</Tag>;
            default: return <Tag color="green">Hoàn thành</Tag>;
          }
        })()}</p>
        <p><b>Tổng tiền:</b> {order.tongTien ? order.tongTien.toLocaleString('vi-VN') : 0} VNĐ</p>
        <Table
          columns={columns}
          dataSource={order.items}
          rowKey={(record) => record.id || record.productId}
          pagination={false}
          style={{ marginTop: 24 }}
        />
      </Card>
    </div>
  );
}

export default OrderDetail; 