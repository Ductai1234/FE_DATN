import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';

// Thêm mảng trạng thái giống DonHangPage
const TRANG_THAI = [
  { value: 0, label: 'Chờ xác nhận', color: '#ff9800' },
  { value: 1, label: 'Đã xác nhận', color: '#43b244' },
  { value: 2, label: 'Đang chuẩn bị', color: '#1976d2' },
  { value: 3, label: 'Đang giao', color: '#1976d2' },
  { value: 4, label: 'Hoàn thành', color: '#009688' },
  { value: 5, label: 'Đã hủy', color: '#e53935' },
  { value: 6, label: 'Trả hàng hoàn tiền', color: '#9c27b0' }
];

const OrderDetailPage = () => {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const [orderProducts, setOrderProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  // Thêm state lưu thông tin đơn hàng (bao gồm trạng thái)
  const [orderInfo, setOrderInfo] = useState(null);

  // Fetch thông tin đơn hàng (lấy trạng thái)
  useEffect(() => {
    const fetchOrderInfo = async () => {
      try {
        const info = await fetch(`http://localhost:8080/api/donhang/${orderId}`).then(res => res.json());
        setOrderInfo(info);
      } catch (err) {
        // Có thể xử lý lỗi nếu cần
      }
    };
    fetchOrderInfo();
  }, [orderId]);

  useEffect(() => {
    const fetchDetails = async () => {
      try {
        // Lấy danh sách sản phẩm trong đơn hàng
        const orderDetails = await fetch(`http://localhost:8080/api/donhangchitiet/don-hang/${orderId}`).then(res => res.json());
        // Lấy chi tiết từng sản phẩm theo idSanPhamChiTiet
        const productDetailPromises = orderDetails.map(item =>
          fetch(`http://localhost:8080/api/san-pham-chi-tiet/spct/${item.idSanPhamChiTiet}`).then(res => res.json())
        );
        const productDetails = await Promise.all(productDetailPromises);
        // Join dữ liệu
        const joined = orderDetails.map((item, idx) => {
          const prod = productDetails[idx];
          return {
            ...item,
            tenSanPham: prod?.tenSanPham || '---',
            anh: prod?.images || '',
            mauSac: prod?.mauSac || '---',
            kichThuoc: prod?.kichThuoc || '---',
            giaBan: prod?.giaBan,
            giaBanGiamGia: prod?.giaBanSauGiam
          };
        });
        setOrderProducts(joined);
      } catch (err) {
        setError('Không thể tải chi tiết đơn hàng');
      } finally {
        setLoading(false);
      }
    };
    fetchDetails();
  }, [orderId]);

  // Thêm hàm xử lý xác nhận và hủy
  const handleXacNhan = async () => {
    try {
      await fetch(`http://localhost:8080/api/donhang/xacnhan/${orderId}`, { method: 'PUT' });
      setOrderInfo({ ...orderInfo, trangThai: orderInfo.trangThai + 1 }); // Tăng trạng thái lên 1
    } catch (err) {
      alert('Lỗi khi xác nhận đơn hàng');
    }
  };

  const handleHuy = async () => {
    try {
      await fetch(`http://localhost:8080/api/donhang/huy/${orderId}`, { method: 'PUT' });
      setOrderInfo({ ...orderInfo, trangThai: 5 }); // Chuyển sang trạng thái Đã hủy
    } catch (err) {
      alert('Lỗi khi hủy đơn hàng');
    }
  };

  // Stepper trạng thái (chỉ hiện các bước đã đi qua)
  const renderOrderStatusStepper = (currentStatus) => {
    // Lấy các trạng thái đã đi qua (bao gồm hiện tại)
    const steps = TRANG_THAI.filter(tt => tt.value <= currentStatus);
    return (
      <div style={{ display: 'flex', alignItems: 'center', margin: '24px 0' }}>
        {steps.map((tt, idx) => (
          <React.Fragment key={tt.value}>
            <div style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              minWidth: 110
            }}>
              <div style={{
                width: 32,
                height: 32,
                borderRadius: '50%',
                background: tt.color,
                color: '#fff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 700,
                fontSize: 18,
                marginBottom: 4,
                border: `2px solid ${tt.color}`,
                transition: 'all 0.2s'
              }}>
                {tt.value + 1}
              </div>
              <span style={{
                color: tt.color,
                fontWeight: 700,
                fontSize: 14,
                textAlign: 'center'
              }}>{tt.label}</span>
            </div>
            {idx < steps.length - 1 && (
              <div style={{
                flex: 1,
                height: 4,
                background: tt.color,
                margin: '0 4px',
                borderRadius: 2,
                transition: 'all 0.2s'
              }} />
            )}
          </React.Fragment>
        ))}
      </div>
    );
  };

  // Tính tổng kết đơn hàng
  const tongTienHang = orderProducts.reduce((sum, sp) => sum + (sp.giaBan * sp.soLuong), 0);
  const tongGiamGia = orderInfo && orderInfo.tongTienGiamGia ? orderInfo.tongTienGiamGia : 0;
  const tongTien = orderInfo && orderInfo.tongTien ? orderInfo.tongTien : orderProducts.reduce((sum, sp) => sum + (sp.thanhTien || 0), 0);
  const tienShip = orderInfo && orderInfo.phiVanChuyen ? orderInfo.phiVanChuyen : 0;

  // Handler chỉnh sửa số lượng (chỉ UI demo)
  const handleChangeSoLuong = (id, value) => {
    setOrderProducts(orderProducts.map(sp => sp.id === id ? { ...sp, soLuong: value } : sp));
  };

  // Handler xóa sản phẩm (chỉ UI demo)
  const handleXoaSanPham = (id) => {
    setOrderProducts(orderProducts.filter(sp => sp.id !== id));
  };

  if (loading) return <div style={{padding: 32}}>Đang tải...</div>;
  if (error) return <div style={{padding: 32, color: 'red'}}>{error} <button onClick={() => navigate(-1)}>Quay lại</button></div>;

  return (
    <div style={{ padding: 32, maxWidth: 1100, margin: '0 auto', background: '#fff', borderRadius: 12, boxShadow: '0 2px 8px rgba(25,118,210,0.08)' }}>
      <button onClick={() => navigate(-1)} style={{ marginBottom: 24, background: '#e3f0ff', color: '#1976d2', border: 'none', borderRadius: 6, padding: '8px 24px', fontWeight: 600, cursor: 'pointer' }}>← Quay lại</button>
      {/* Stepper trạng thái trong div riêng */}
      {orderInfo && (
        <div style={{
          border: '1px solid #e3e8ee',
          borderRadius: 12,
          padding: '20px 16px',
          marginBottom: 32,
          background: '#f8fafc',
          boxShadow: '0 1px 4px rgba(25,118,210,0.04)'
        }}>
          <div style={{ fontWeight: 700, color: '#1976d2', marginBottom: 12, fontSize: 16 }}>Trạng thái đơn hàng</div>
          {renderOrderStatusStepper(orderInfo.trangThai)}
          <div style={{ marginTop: 16 }}>
            {(orderInfo.trangThai === 0 || orderInfo.trangThai === 1) ? (
              <>
                <button
                  style={{ padding: '8px 20px', background: '#43b244', color: '#fff', border: 'none', borderRadius: 6, fontWeight: 600, marginRight: 12, cursor: 'pointer' }}
                  onClick={handleXacNhan}
                >Xác nhận</button>
                <button
                  style={{ padding: '8px 20px', background: '#e53935', color: '#fff', border: 'none', borderRadius: 6, fontWeight: 600, cursor: 'pointer' }}
                  onClick={handleHuy}
                >Hủy</button>
              </>
            ) : (
              <button
                style={{ padding: '8px 20px', background: '#43b244', color: '#fff', border: 'none', borderRadius: 6, fontWeight: 600, cursor: 'pointer' }}
                onClick={handleXacNhan}
              >Xác nhận</button>
            )}
          </div>
        </div>
      )}
      <h2 style={{ color: '#1976d2', fontWeight: 800, marginBottom: 24 }}>Chi tiết sản phẩm trong đơn hàng #{orderId}</h2>
      {/* Danh sách sản phẩm dạng card/table đẹp */}
      <div style={{ background: '#f8fafc', borderRadius: 12, padding: 24, marginBottom: 24 }}>
        {orderProducts.length === 0 ? (
          <div style={{ color: '#888', textAlign: 'center', padding: 32 }}>Không có sản phẩm nào trong đơn hàng này.</div>
        ) : (
          orderProducts.map((sp, idx) => (
            <div key={sp.id} style={{ display: 'flex', alignItems: 'center', borderBottom: idx < orderProducts.length - 1 ? '1px solid #e3e8ee' : 'none', padding: '18px 0' }}>
              <div style={{ width: 80, height: 80, marginRight: 24 }}>
                {sp.anh
                  ? (
                    <img
                      src={sp.anh.includes(',')
                        ? `http://localhost:8080/images/${sp.anh.split(',')[0].trim()}`
                        : `http://localhost:8080/images/${sp.anh.trim()}`}
                      alt={sp.tenSanPham}
                      style={{ width: 100, height: 90, objectFit: 'cover', borderRadius: 8 }}
                    />
                  )
                  : '--'}
              </div>
              <div style={{ flex: 2, fontWeight: 600, fontSize: 16 }}>{sp.tenSanPham}</div>
              <div style={{ flex: 1, color: '#555', fontSize: 15 }}>{sp.mauSac}</div>
              <div style={{ flex: 1, color: '#555', fontSize: 15 }}>{sp.kichThuoc}</div>
              <div style={{ flex: 1, color: '#1976d2', fontWeight: 700, fontSize: 16 }}>
                {sp.giaBanGiamGia && sp.giaBanGiamGia < sp.giaBan ? (
                  <>
                    <span style={{ textDecoration: 'line-through', color: '#e53935', fontWeight: 400, marginRight: 8, fontSize: 15 }}>{sp.giaBan?.toLocaleString()}đ</span>
                    <span>{sp.giaBanGiamGia?.toLocaleString()}đ</span>
                  </>
                ) : (
                  <span>{sp.giaBan?.toLocaleString()}đ</span>
                )}
              </div>
              <div style={{ flex: 1 }}>
                <input
                  type="number"
                  min={1}
                  value={sp.soLuong}
                  onChange={e => handleChangeSoLuong(sp.id, Number(e.target.value))}
                  style={{ width: 48, padding: '6px 8px', borderRadius: 6, border: '1px solid #e3e8ee', fontSize: 15, textAlign: 'center' }}
                />
              </div>
              <div style={{ flex: 1, fontWeight: 700, color: '#009688', fontSize: 16 }}>{sp.thanhTien?.toLocaleString()}đ</div>
              <div style={{ flex: '0 0 auto', marginLeft: 16 }}>
                <button
                  style={{ background: '#1976d2', color: '#fff', border: 'none', borderRadius: 6, padding: '8px 18px', fontWeight: 600, cursor: 'pointer' }}
                  onClick={() => handleXoaSanPham(sp.id)}
                >Xóa</button>
              </div>
            </div>
          ))
        )}
        {/* Nút thêm sản phẩm */}
        <div style={{ textAlign: 'left', marginTop: 24 }}>
          <button style={{ background: '#1976d2', color: '#fff', border: 'none', borderRadius: 6, padding: '10px 28px', fontWeight: 600, fontSize: 16, cursor: 'pointer' }}>
            Thêm sản phẩm
          </button>
        </div>
      </div>
      {/* Tổng kết đơn hàng */}
      <div style={{ background: '#fff', borderRadius: 12, padding: 24, boxShadow: '0 1px 4px rgba(25,118,210,0.04)', fontSize: 16, fontWeight: 500, maxWidth: 400, marginLeft: 'auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
          <span>Tiền hàng:</span>
          <span>{tongTienHang.toLocaleString()}đ</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
          <span>Tiền ship:</span>
          <span>{tienShip.toLocaleString()}đ</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
          <span>Tiền giảm giá:</span>
          <span>{tongGiamGia.toLocaleString()}đ</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, color: '#1976d2', fontSize: 18, marginTop: 8 }}>
          <span>Tổng tiền:</span>
          <span>{tongTien.toLocaleString()}đ</span>
        </div>
      </div>
    </div>
  );
};

export default OrderDetailPage; 