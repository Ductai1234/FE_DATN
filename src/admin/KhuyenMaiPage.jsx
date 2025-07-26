import React, { useEffect, useState } from "react";
import { Table, Button, Modal, Form, Input, Select, DatePicker, InputNumber, Checkbox, Row, Col, message } from "antd";
import axios from "axios";
import moment from "moment";
import Swal from 'sweetalert2';
import "../styles/AdminPanel.css";

const { Option } = Select;

const KhuyenMaiPage = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form] = Form.useForm();
  const [isApplyModalVisible, setIsApplyModalVisible] = useState(false);
  const [selectedKhuyenMaiId, setSelectedKhuyenMaiId] = useState(null);
  const [selectedSPCTIds, setSelectedSPCTIds] = useState([]);
  const [listSPCT, setListSPCT] = useState([]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await axios.get("http://localhost:8080/api/khuyenmai");
      setData(res.data);
    } catch (error) {
      console.error("Lỗi khi lấy danh sách khuyến mãi:", error);
      Swal.fire({
        icon: 'error',
        title: 'Không thể tải danh sách khuyến mãi',
        toast: true,
        position: 'top-end',
        showConfirmButton: false,
        timer: 1500,
        width: 250
      });
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleAdd = () => {
    setIsEditMode(false);
    setEditingId(null);
    setIsModalVisible(true);
    form.resetFields();
    form.setFieldsValue({ trangThai: 1 }); // Đặt lại trạng thái mặc định
  };

  const handleEdit = (record) => {
    setIsEditMode(true);
    setEditingId(record.id);
    setIsModalVisible(true);
    
    // Chuyển đổi ngày từ string sang moment object
    const ngayBatDau = record.ngayBatDau ? moment(record.ngayBatDau) : null;
    const ngayKetThuc = record.ngayKetThuc ? moment(record.ngayKetThuc) : null;
    
    form.setFieldsValue({
      tenKhuyenMai: record.tenKhuyenMai,
      giaTri: record.giaTri,
      ngayBatDau: ngayBatDau,
      ngayKetThuc: ngayKetThuc,
      trangThai: record.trangThai
    });
  };

  const handleCancel = () => {
    setIsModalVisible(false);
    setIsEditMode(false);
    setEditingId(null);
    form.resetFields();
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields(); // Bắt buộc validate toàn bộ form
      const khuyenMaiData = {
        tenKhuyenMai: values.tenKhuyenMai,
        giaTri: values.giaTri,
        ngayBatDau: values.ngayBatDau.format('YYYY-MM-DDTHH:mm:ss'),
        ngayKetThuc: values.ngayKetThuc.format('YYYY-MM-DDTHH:mm:ss')
      };
      if (isEditMode) {
        await axios.put(`http://localhost:8080/api/khuyenmai/update/${editingId}`, khuyenMaiData);
        Swal.fire({ icon: 'success', title: 'Cập nhật khuyến mãi thành công', toast: true, position: 'top-end', showConfirmButton: false, timer: 1500, width: 250 });
      } else {
        await axios.post("http://localhost:8080/api/khuyenmai/create", khuyenMaiData);
        Swal.fire({ icon: 'success', title: 'Thêm khuyến mãi thành công', toast: true, position: 'top-end', showConfirmButton: false, timer: 1500, width: 250 });
      }
      setIsModalVisible(false);
      setIsEditMode(false);
      setEditingId(null);
      form.resetFields();
      fetchData();
    } catch (error) {
      // Nếu validateFields lỗi thì không làm gì cả
      if (error && error.errorFields) return;
      Swal.fire({ icon: 'error', title: isEditMode ? 'Cập nhật khuyến mãi thất bại' : 'Thêm khuyến mãi thất bại', text: 'Vui lòng thử lại!', toast: true, position: 'top-end', showConfirmButton: false, timer: 1800, width: 250 });
    }
  };

  const handleOpenApplyModal = (record) => {
    setSelectedKhuyenMaiId(record.id);
    setIsApplyModalVisible(true);
    axios.get("http://localhost:8080/api/san-pham-chi-tiet/getAll")
      .then(res => {
        setListSPCT(res.data);
        // Tự động tích các sản phẩm đã áp dụng khuyến mãi này
        const selectedIds = res.data
          .filter(spct => spct.idKhuyenMai === record.id || (spct.khuyenMai && spct.khuyenMai.id === record.id))
          .map(spct => spct.id);
        setSelectedSPCTIds(selectedIds);
      })
      .catch(() => {
        setListSPCT([]);
        setSelectedSPCTIds([]);
      });
  };

  const handleApplyKhuyenMai = () => {
    if (!selectedKhuyenMaiId || selectedSPCTIds.length === 0) {
      Swal.fire({
        icon: 'warning',
        title: 'Vui lòng chọn sản phẩm chi tiết!',
        toast: true,
        position: 'top-end',
        showConfirmButton: false,
        timer: 1800,
        width: 250
      });
      return;
    }
    axios.post(`http://localhost:8080/api/khuyen-mai/ap-dung/${selectedKhuyenMaiId}`, selectedSPCTIds)
      .then(res => {
        Swal.fire({
          icon: 'success',
          title: 'Áp dụng khuyến mãi thành công!',
          text: `Đã áp dụng cho ${selectedSPCTIds.length} sản phẩm`,
          toast: true,
          position: 'top-end',
          showConfirmButton: false,
          timer: 2000,
          width: 300
        });
        
        // Reload lại danh sách sản phẩm chi tiết trong modal
        axios.get("http://localhost:8080/api/san-pham-chi-tiet/getAll")
          .then(res => {
            setListSPCT(res.data);
            // Cập nhật lại danh sách sản phẩm đã được chọn
            const selectedIds = res.data
              .filter(spct => spct.idKhuyenMai === selectedKhuyenMaiId || (spct.khuyenMai && spct.khuyenMai.id === selectedKhuyenMaiId))
              .map(spct => spct.id);
            setSelectedSPCTIds(selectedIds);
          })
          .catch(() => {
            setListSPCT([]);
            setSelectedSPCTIds([]);
          });
        
        // Reload lại danh sách khuyến mãi
        fetchData();
        
        // Đóng modal sau khi áp dụng thành công
        setTimeout(() => {
          setIsApplyModalVisible(false);
          setSelectedSPCTIds([]);
          setSelectedKhuyenMaiId(null);
          setListSPCT([]);
        }, 2000); // Đóng sau 2 giây để user thấy thông báo thành công
      })
      .catch(err => {
        Swal.fire({
          icon: 'error',
          title: 'Áp dụng thất bại!',
          toast: true,
          position: 'top-end',
          showConfirmButton: false,
          timer: 1800,
          width: 250
        });
      });
  };

  const columns = [
    { 
      title: 'STT', 
      key: 'stt',
      render: (text, record, index) => index + 1 
    },
    { title: 'Tên khuyến mãi', dataIndex: 'tenKhuyenMai', key: 'tenKhuyenMai' },
    { 
      title: 'Giá trị', 
      dataIndex: 'giaTri', 
      key: 'giaTri',
      render: (value) =>
        value !== undefined && value !== null
          ? value + '%'
          : '',
    },
    
    { title: 'Ngày bắt đầu', dataIndex: 'ngayBatDau', key: 'ngayBatDau', render: (value) => {
      if (!value) return '';
      const date = moment(value);
      return date.isValid() ? date.format('DD/MM/YYYY HH:mm:ss') : String(value).slice(0, 10).split('-').reverse().join('/');
    } },
    { title: 'Ngày kết thúc', dataIndex: 'ngayKetThuc', key: 'ngayKetThuc', render: (value) => {
      if (!value) return '';
      const date = moment(value);
      return date.isValid() ? date.format('DD/MM/YYYY HH:mm:ss') : String(value).slice(0, 10).split('-').reverse().join('/');
    } },
    { 
      title: 'Trạng thái', 
      dataIndex: 'trangThai', 
      key: 'trangThai',
      render: (value) =>
        value === 1 ? (
          <span style={{ color: 'green' }}>Đang hoạt động</span>
        ) : (
          <span style={{ color: 'red' }}>Ngừng hoạt động</span>
        ),
    },
    {
      title: 'Hành động',
      key: 'action',
      render: (_, record) => (
        <>
          <Button type="primary" size="small" onClick={() => handleEdit(record)} style={{ marginRight: 8 }}>
            Sửa
          </Button>
          <Button size="small" onClick={() => handleOpenApplyModal(record)}>
            Áp dụng cho sản phẩm
          </Button>
        </>
      ),
    },
  ];

  return (
    <div className="admin-content-page">
      <div className="page-header">
        <h1 className="page-title">Quản lý Khuyến Mãi</h1>
        <Button type="primary" onClick={handleAdd}>Thêm Khuyến Mãi Mới</Button>
      </div>
      <Table
        dataSource={data}
        columns={columns}
        rowKey="id"
        loading={loading}
        pagination={false}
        bordered
      />
      
      <Modal
        title={isEditMode ? "Sửa Khuyến Mãi" : "Thêm Khuyến Mãi Mới"}
        open={isModalVisible}
        onCancel={handleCancel}
        footer={null}
        width={600}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
          initialValues={{
            trangThai: 1
          }}
        >
          <Form.Item
            name="tenKhuyenMai"
            label="Tên khuyến mãi"
            rules={[{ required: true, message: 'Vui lòng nhập tên khuyến mãi!' }]}
          >
            <Input placeholder="VD: Khuyến mãi 20/11" />
          </Form.Item>

          <Form.Item
            name="giaTri"
            label="Giá trị (%)"
            rules={[{ required: true, message: 'Vui lòng nhập giá trị!' }]}
          >
            <InputNumber
              style={{ width: '100%' }}
              placeholder="VD: 20"
              min={0}
              max={100}
              addonAfter="%"
            />
          </Form.Item>

          <Form.Item
            name="ngayBatDau"
            label="Ngày bắt đầu"
            dependencies={['ngayKetThuc']}
            rules={[
              { required: true, message: 'Vui lòng chọn ngày bắt đầu!' },
              ({ getFieldValue }) => ({
                validator(_, value) {
                  const ngayKetThuc = getFieldValue('ngayKetThuc');
                  if (!value || !ngayKetThuc) {
                    return Promise.resolve();
                  }
                  if (moment(value).isAfter(moment(ngayKetThuc))) {
                    return Promise.reject(new Error('Ngày bắt đầu không được vượt quá ngày kết thúc!'));
                  }
                  return Promise.resolve();
                },
              }),
            ]}
          >
            <DatePicker style={{ width: '100%' }} format="DD/MM/YYYY HH:mm:ss" showTime />
          </Form.Item>

          <Form.Item
            name="ngayKetThuc"
            label="Ngày kết thúc"
            dependencies={['ngayBatDau']}
            rules={[
              { required: true, message: 'Vui lòng chọn ngày kết thúc!' },
              ({ getFieldValue }) => ({
                validator(_, value) {
                  const ngayBatDau = getFieldValue('ngayBatDau');
                  if (!value || !ngayBatDau) {
                    return Promise.resolve();
                  }
                  if (moment(ngayBatDau).isAfter(moment(value))) {
                    return Promise.reject(new Error('Ngày kết thúc phải sau ngày bắt đầu!'));
                  }
                  return Promise.resolve();
                },
              }),
            ]}
          >
            <DatePicker style={{ width: '100%' }} format="DD/MM/YYYY HH:mm:ss" showTime />
          </Form.Item>

          <Form.Item>
            <div style={{ textAlign: 'right' }}>
              <Button onClick={handleCancel} style={{ marginRight: 8 }}>
                Hủy
              </Button>
              <Button type="primary" htmlType="submit">
                {isEditMode ? "Cập nhật khuyến mãi" : "Thêm khuyến mãi"}
              </Button>
            </div>
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        open={isApplyModalVisible}
        onCancel={() => {
          setIsApplyModalVisible(false);
          setSelectedSPCTIds([]);
          setSelectedKhuyenMaiId(null);
          setListSPCT([]);
        }}
        onOk={handleApplyKhuyenMai}
        title={
          <div>
            <div>Chọn sản phẩm áp dụng khuyến mãi</div>
            {selectedKhuyenMaiId && data.find(km => km.id === selectedKhuyenMaiId) && (
              <div style={{ fontSize: 14, color: '#1677ff', fontWeight: 500, marginTop: 4 }}>
                {data.find(km => km.id === selectedKhuyenMaiId).tenKhuyenMai} - 
                Giảm {data.find(km => km.id === selectedKhuyenMaiId).giaTri}%
              </div>
            )}
          </div>
        }
        okText="Áp dụng"
        cancelText="Hủy"
      >
        <div style={{ marginBottom: 16, padding: 12, backgroundColor: '#f6f8fa', borderRadius: 6, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <strong>Đã chọn: {selectedSPCTIds.length} sản phẩm</strong>
          <div>
            <Button 
              size="small" 
              onClick={() => setSelectedSPCTIds(listSPCT.map(spct => spct.id))}
              style={{ marginRight: 8 }}
            >
              Chọn tất cả
            </Button>
            <Button 
              size="small" 
              onClick={() => setSelectedSPCTIds([])}
            >
              Bỏ chọn tất cả
            </Button>
          </div>
        </div>
        <Checkbox.Group
          style={{ width: '100%' }}
          value={selectedSPCTIds}
          onChange={setSelectedSPCTIds}
        >
          <Row>
            {listSPCT && listSPCT.length > 0 ? listSPCT.map(spct => (
              <Col span={24} key={spct.id} style={{ marginBottom: 8 }}>
                <Checkbox value={spct.id} style={{ width: '100%' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    {spct.images && (
                      <img
                        src={spct.images ? `http://localhost:8080/images/${spct.images.split(',')[0]}` : '/logo192.png'}
                        alt={spct.tenSanPham}
                        style={{ width: 40, height: 40, objectFit: 'cover', borderRadius: 4, border: '1px solid #eee', marginRight: 8, background: '#fafafa' }}
                      />
                    )}
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 600 }}>{spct.tenSanPham || 'SP'}</div>
                      <div style={{ fontSize: 13, color: '#555' }}>
                        Màu: <span style={{ fontWeight: 500 }}>{spct.mauSac || '...'}</span> | Size: <span style={{ fontWeight: 500 }}>{spct.kichThuoc || '...'}</span>
                      </div>
                      <div style={{ fontSize: 13, color: '#1677ff', fontWeight: 500 }}>
                        Giá: {spct.giaBan ? spct.giaBan.toLocaleString('vi-VN') + '₫' : '...'}
                        {spct.giaBanGiamGia && spct.giaBanGiamGia !== spct.giaBan && (
                          <span style={{ color: '#ff4d4f', marginLeft: 8 }}>
                            → {spct.giaBanGiamGia.toLocaleString('vi-VN')}₫
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </Checkbox>
              </Col>
            )) : <Col span={24}>Không có sản phẩm chi tiết nào.</Col>}
          </Row>
        </Checkbox.Group>
      </Modal>
    </div>
  );
};

export default KhuyenMaiPage;