// 

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import mockOrdersOnline from './mockOrdersOnline';

const TRANG_THAI = [
  { value: 0, label: 'Chờ xác nhận', color: '#ff9800' },
  { value: 1, label: 'Đã xác nhận', color: '#43b244' },
  { value: 2, label: 'Đang chuẩn bị', color: '#1976d2' },
  { value: 3, label: 'Đang giao', color: '#1976d2' },
  { value: 4, label: 'Hoàn thành', color: '#009688' },
  { value: 5, label: 'Đã hủy', color: '#e53935' },
  { value: 6, label: 'Trả hàng hoàn tiền', color: '#9c27b0' }
];

const DonHangPage = () => {
  const navigate = useNavigate();
  // --- ONLINE ---
  const [activeTab, setActiveTab] = useState('ONLINE');
  const [ordersOnline, setOrdersOnline] = useState([]);
  const [loadingOnline, setLoadingOnline] = useState(false);
  const [errorOnline, setErrorOnline] = useState('');
  const [showDetailModalOnline, setShowDetailModalOnline] = useState(false);
  const [selectedOrderOnline, setSelectedOrderOnline] = useState(null);

  // Thêm các state cho filter và search hóa đơn online
  const [filterStatus, setFilterStatus] = useState(TRANG_THAI[0].value);
  const [searchText, setSearchText] = useState('');

  // Hàm lọc và tìm kiếm hóa đơn online
  const filteredOrdersOnline = ordersOnline.filter(order => {
    // Lọc theo trạng thái nếu filterStatus khác ALL
    const matchStatus = Number(order.trangThai) === Number(filterStatus);
    // Tìm kiếm theo mã đơn hoặc tên khách hàng
    const search = searchText.trim().toLowerCase();
    const matchSearch =
      !search ||
      (order.maDon?.toLowerCase?.().includes(search) || '') ||
      (order.tenKhachHang?.toLowerCase?.().includes(search) || '') ||
      (order.tenNguoiNhan?.toLowerCase?.().includes(search) || '');
    return matchStatus && matchSearch;
  });

  // --- POS ---
  const [ordersPOS, setOrdersPOS] = useState([]);
  const [loadingPOS, setLoadingPOS] = useState(false);
  const [errorPOS, setErrorPOS] = useState('');
  const [showDetailModalPOS, setShowDetailModalPOS] = useState(false);
  const [selectedOrderPOS, setSelectedOrderPOS] = useState(null);
  const [chiTietSanPham, setChiTietSanPham] = useState([]);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [errorDetail, setErrorDetail] = useState('');
  const [products, setProducts] = useState([]);
  const [customers, setCustomers] = useState([]);

  // Fetch danh sách sản phẩm chi tiết khi mount (POS)
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const res = await fetch('http://localhost:8080/api/san-pham-chi-tiet/getAll');
        if (!res.ok) throw new Error('Lỗi khi lấy dữ liệu sản phẩm');
        const data = await res.json();
        setProducts(Array.isArray(data) ? data : []);
      } catch (err) {
        setProducts([]);
      }
    };
    fetchProducts();
  }, []);

  // Fetch danh sách khách hàng khi mount (POS)
  useEffect(() => {
    fetch('http://localhost:8080/api/khachhang')
      .then(res => res.json())
      .then(data => setCustomers(Array.isArray(data) ? data : []));
  }, []);

  // Fetch đơn hàng POS khi chuyển tab
  useEffect(() => {
    if (activeTab === 'POS') {
      fetchOrdersPOS();
    }
    // eslint-disable-next-line
  }, [activeTab]);

  // Fetch API đơn hàng online chờ xác nhận
  const fetchOrdersOnline = async (status) => {
    setLoadingOnline(true);
    setErrorOnline('');
    let url = '';
    switch (status) {
      case 0:
        url = 'http://localhost:8080/api/donhang/choxacnhan'; break;
      case 1:
        url = 'http://localhost:8080/api/donhang/daxacnhan'; break;
      case 2:
        url = 'http://localhost:8080/api/donhang/dangcbi'; break;
      case 3:
        url = 'http://localhost:8080/api/donhang/danggiao'; break;
      case 4:
        url = 'http://localhost:8080/api/donhang/dagiao'; break;
      case 5:
        url = 'http://localhost:8080/api/donhang/dahuy'; break;
      case 6:
        url = 'http://localhost:8080/api/donhang/trahanghoantien'; break;
      default:
        url = 'http://localhost:8080/api/donhang/don-online';
    }
    if (!url) {
      setOrdersOnline([]);
      setLoadingOnline(false);
      return;
    }
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error('Lỗi khi lấy dữ liệu đơn hàng online');
      let data = await res.json();
      // Map lại dữ liệu cho đúng format bảng
      data = (Array.isArray(data) ? data : []).map(item => ({
        id: item.id,
        maDon: item.id,
        tenNguoiNhan: item.tenNguoiNhan, // giữ nguyên tên trường
        ngayTao: item.ngayTao,
        soDienThoaiGiaoHang: item.soDienThoaiGiaoHang, // giữ nguyên tên trường
        thanhTien: item.tongTien,
        loaiDon: item.loaiDonHang,
        trangThai: item.trangThai ?? status,
      }));
      setOrdersOnline(data);
    } catch (err) {
      setErrorOnline(err.message || 'Lỗi không xác định');
    } finally {
      setLoadingOnline(false);
    }
  };

  // Gọi API khi vào tab ONLINE hoặc filterStatus đổi
  useEffect(() => {
    if (activeTab === 'ONLINE') {
      fetchOrdersOnline(Number(filterStatus));
    }
  }, [activeTab, filterStatus]);

  const fetchChiTietSanPham = async (orderId) => {
    setLoadingDetail(true);
    setErrorDetail('');
    try {
      const res = await fetch(`http://localhost:8080/api/donhangchitiet/don-hang/${orderId}`);
      if (!res.ok) throw new Error('Lỗi khi lấy chi tiết hóa đơn');
      let data = await res.json();
      // Join thêm tên, màu, size từ products
      data = data.map(item => {
        const prod = products.find(p => p.id === item.idSanPhamChiTiet);
        return {
          ...item,
          tenSanPham: prod?.tenSanPham || '-',
          mauSac: prod?.mauSac || '-',
          kichThuoc: prod?.kichThuoc || '-',
        };
      });
      setChiTietSanPham(Array.isArray(data) ? data : []);
    } catch (err) {
      setErrorDetail(err.message || 'Lỗi khi lấy chi tiết hóa đơn');
      setChiTietSanPham([]);
    } finally {
      setLoadingDetail(false);
    }
  };

  const handleShowDetailPOS = (order) => {
    setSelectedOrderPOS(order);
    setShowDetailModalPOS(true);
    if (Array.isArray(order.donHangChiTiets) && order.donHangChiTiets.length > 0) {
      // Join với products nếu có
      const data = order.donHangChiTiets.map(item => {
        const prod = products.find(p => p.id === item.idSanPhamChiTiet);
        return {
          ...item,
          tenSanPham: prod?.tenSanPham || '-',
          mauSac: prod?.mauSac || '-',
          kichThuoc: prod?.kichThuoc || '-',
        };
      });
      setChiTietSanPham(data);
    } else {
      fetchChiTietSanPham(order.id);
    }
  };

  const handleCloseDetailPOS = () => {
    setShowDetailModalPOS(false);
    setSelectedOrderPOS(null);
    setChiTietSanPham([]);
    setErrorDetail('');
  };

  const getTenKhachHang = (id) => {
    if (!id) return 'Khách vãng lai';
    const kh = customers.find(c => c.id === id || c.id === Number(id));
    return kh?.tenKhachHang || 'Khách vãng lai';
  };

  const fetchOrdersPOS = async () => {
    setLoadingPOS(true);
    setErrorPOS('');
    try {
      const res = await fetch('http://localhost:8080/api/donhang/getAllHoanThanh');
      if (!res.ok) throw new Error('Lỗi khi lấy dữ liệu đơn hàng POS');
      const data = await res.json();
      setOrdersPOS(Array.isArray(data) ? data : []);
    } catch (err) {
      setErrorPOS(err.message || 'Lỗi không xác định');
    } finally {
      setLoadingPOS(false);
    }
  };

  // Render filter trạng thái và ô tìm kiếm
  const renderFilterBar = () => (
    <div style={{ display: 'flex', alignItems: 'center', gap: 16, margin: '24px 0 8px 0', flexWrap: 'wrap' }}>
      <div style={{ display: 'flex', gap: 8 }}>
        {TRANG_THAI.map(tt => (
          <button
            key={tt.value}
            style={{
              padding: '6px 18px',
              border: 'none',
              borderRadius: 8,
              background: filterStatus === tt.value ? tt.color : '#e3f0ff',
              color: filterStatus === tt.value ? '#fff' : tt.color,
              fontWeight: 700,
              cursor: 'pointer',
            }}
            onClick={() => setFilterStatus(tt.value)}
          >{tt.label}</button>
        ))}
      </div>
      <div style={{ flex: 1, textAlign: 'right' }}>
        <input
          type="text"
          placeholder="Tìm kiếm mã đơn, tên khách hàng..."
          value={searchText}
          onChange={e => setSearchText(e.target.value)}
          style={{
            padding: '8px 16px',
            borderRadius: 8,
            border: '1px solid #e3e8ee',
            minWidth: 260,
            fontSize: 15,
          }}
        />
      </div>
    </div>  
  );

  // Render bảng danh sách đơn hàng POS
  const renderOrdersPOS = (orders) => (
    <table style={{ width: '100%', marginTop: 24, background: '#fff', borderRadius: 12, boxShadow: '0 2px 8px rgba(25,118,210,0.08)', overflow: 'hidden' }}>
      <thead>
        <tr style={{ background: '#e3f0ff', color: '#1976d2', fontWeight: 700 }}>
          <th style={{ padding: 12 }}>Mã đơn</th>
          <th style={{ padding: 12 }}>Nhân viên</th>
          <th style={{ padding: 12 }}>Khách hàng</th>
          <th style={{ padding: 12 }}>Ngày mua</th>
          <th style={{ padding: 12 }}>Tổng tiền</th>
          <th style={{ padding: 12 }}>Trạng thái</th>
          <th style={{ padding: 12 }}>Hành động</th>
        </tr>
      </thead>
      <tbody>
        {orders.length === 0 ? (
          <tr><td colSpan={7} style={{ textAlign: 'center', color: '#888', padding: 24 }}>Không có đơn hàng nào</td></tr>
        ) : (
          orders.map(order => (
            <tr key={order.id} style={{ borderBottom: '1px solid #e3e8ee', fontSize: 16 }}>
              <td style={{ padding: 12, textAlign: 'center', fontWeight: 600 }}>#{order.id}</td>
              <td style={{ padding: 12 }}>{order.tenNhanVien || '-'}</td>
              <td style={{ padding: 12 }}>{getTenKhachHang(order.idkhachHang)}</td>
              <td style={{ padding: 12 }}>{order.ngayMua || '-'}</td>
              <td style={{ padding: 12, color: '#1976d2', fontWeight: 700 }}>{order.tongTien?.toLocaleString()} đ</td>
              <td style={{ padding: 12 }}>
                <span style={{
                  background: order.trangThai === 1 ? '#43b244' : '#ff9800',
                  color: '#fff',
                  borderRadius: 8,
                  padding: '4px 14px',
                  fontWeight: 600,
                  fontSize: 15
                }}>{order.trangThai === 1 ? 'Đã thanh toán' : 'Chờ thanh toán'}</span>
              </td>
              <td style={{ padding: 12 }}>
                <button style={{ padding: '6px 16px', background: '#1976d2', color: '#fff', border: 'none', borderRadius: 6, fontWeight: 600, cursor: 'pointer' }} onClick={() => navigate(`/admin-panel/pos-orders/${order.id}`)}>
                  Xem chi tiết
                </button>
              </td>
            </tr>
          ))
        )}
      </tbody>
    </table>
  );

  // Render modal chi tiết đơn hàng POS
  const renderDetailModalPOS = () => {
    if (!showDetailModalPOS || !selectedOrderPOS) return null;
    return (
      <div style={{
        position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', background: 'rgba(0,0,0,0.25)', zIndex: 9999,
        display: 'flex', alignItems: 'center', justifyContent: 'center'
      }}>
        <div style={{ background: '#fff', borderRadius: 12, minWidth: 400, maxWidth: 800, padding: 32, boxShadow: '0 4px 24px rgba(0,0,0,0.12)' }}>
          <h3 style={{ color: '#1976d2', marginBottom: 18 }}>Chi tiết sản phẩm trong hóa đơn #{selectedOrderPOS.id}</h3>
          {loadingDetail ? (
            <div style={{ color: '#1976d2', padding: 24, textAlign: 'center' }}>Đang tải chi tiết sản phẩm...</div>
          ) : errorDetail ? (
            <div style={{ color: 'red', padding: 24, textAlign: 'center' }}>{errorDetail}</div>
          ) : Array.isArray(chiTietSanPham) && chiTietSanPham.length > 0 ? (
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: '#e3f0ff' }}>
                  <th style={{ padding: 8 }}>Tên</th>
                  <th style={{ padding: 8 }}>Màu</th>
                  <th style={{ padding: 8 }}>Size</th>
                  <th style={{ padding: 8 }}>Giá</th>
                  <th style={{ padding: 8 }}>SL</th>
                  <th style={{ padding: 8 }}>Thành tiền</th>
                </tr>
              </thead>
              <tbody>
                {chiTietSanPham.map((sp, idx) => (
                  <tr key={idx}>
                    <td style={{ padding: 8 }}>{sp.tenSanPham || '-'}</td>
                    <td style={{ padding: 8 }}>{sp.mauSac || '-'}</td>
                    <td style={{ padding: 8 }}>{sp.kichThuoc || '-'}</td>
                    <td style={{ padding: 8 }}>{sp.gia?.toLocaleString() || '-'}</td>
                    <td style={{ padding: 8 }}>{sp.soLuong || '-'}</td>
                    <td style={{ padding: 8 }}>{sp.thanhTien?.toLocaleString() || '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div style={{ color: '#888', fontStyle: 'italic', margin: '24px 0' }}>Không có sản phẩm trong hóa đơn này.</div>
          )}
          <div style={{ textAlign: 'right', marginTop: 24 }}>
            <button onClick={handleCloseDetailPOS} style={{ padding: '8px 24px', background: '#1976d2', color: '#fff', border: 'none', borderRadius: 6, fontWeight: 600, cursor: 'pointer' }}>Đóng</button>
          </div>
        </div>
      </div>
    );
  };

  // Render bảng danh sách đơn hàng online (nâng cấp UI, badge trạng thái, nút thao tác)
  const renderOrdersOnline = (orders) => (
    <div style={{ width: '100%', marginTop: 0, background: '#fff', borderRadius: 12, boxShadow: '0 2px 8px rgba(25,118,210,0.08)', overflow: 'hidden', borderCollapse: 'collapse' }}>
      {renderFilterBar()}
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead>
          <tr style={{ background: '#e3f0ff', color: '#1976d2', fontWeight: 700 }}>
            <th style={{ padding: 12 }}>STT</th>
            <th style={{ padding: 12 }}>Mã đơn hàng</th>
            <th style={{ padding: 12 }}>Tên khách hàng</th>
            <th style={{ padding: 12 }}>Ngày tạo</th>
            <th style={{ padding: 12 }}>Số khách</th>
            <th style={{ padding: 12 }}>Thành tiền</th>
            <th style={{ padding: 12 }}>Trạng thái</th>
            <th style={{ padding: 12 }}>Thao tác</th>
          </tr>
        </thead>
        <tbody>
          {orders.length === 0 ? (
            <tr>
              <td colSpan={8} style={{ textAlign: 'center', color: '#888', padding: 32 }}>
                Không có đơn hàng online nào
              </td>
            </tr>
          ) : (
            orders.map((order, idx) => {
              const trangThaiObj = TRANG_THAI.find(t => t.value === order.trangThai) || TRANG_THAI[0];
              return (
                <tr key={order.id} style={{ borderBottom: '1px solid #e3e8ee', fontSize: 16 }}>
                  <td style={{ padding: 12, textAlign: 'center' }}>{idx + 1}</td>
                  <td style={{ padding: 12, fontWeight: 700, color: '#1976d2' }}>{order.maDon}</td>
                  <td style={{ padding: 12 }}>{order.tenNguoiNhan || 'Chưa có thông tin'}</td>
                  <td style={{ padding: 12 }}>{order.ngayTao}</td>
                  <td style={{ padding: 12 }}>{order.soDienThoaiGiaoHang|| '---'}</td>
                  <td style={{ padding: 12, fontWeight: 700 }}>{order.thanhTien?.toLocaleString()}đ</td>
                  <td style={{ padding: 12 }}>
                    <span style={{
                      display: 'inline-block',
                      background: trangThaiObj.color,
                      color: '#fff',
                      borderRadius: 12,
                      padding: '4px 18px',
                      fontWeight: 600,
                      fontSize: 15,
                      whiteSpace: 'nowrap',
                      minWidth: 110,
                      textAlign: 'center',
                      boxShadow: '0 1px 4px rgba(0,0,0,0.04)'
                    }}>
                      {trangThaiObj.label}
                    </span>
                  </td>
                  <td style={{ padding: 12 }}>
                    <button
                      style={{
                        padding: '6px 16px',
                        background: '#1976d2',
                        color: '#fff',
                        border: 'none',
                        borderRadius: 6,
                        fontWeight: 600,
                        cursor: 'pointer',
                        marginRight: 8
                      }}
                      onClick={() => navigate(`/admin-panel/orders/${order.id}`)}
                    >Chi tiết</button>
                    {order.trangThai === 3 && (
                      <button
                        style={{
                          padding: '6px 16px',
                          background: '#ff9800',
                          color: '#fff',
                          border: 'none',
                          borderRadius: 6,
                          fontWeight: 600,
                          cursor: 'pointer',
                        }}
                        // onClick={...} // TODO: Thêm logic xác nhận/hủy đơn nếu cần
                      >Xác nhận</button>
                    )}
                    {order.trangThai !== 4 && (
                      <button
                        style={{
                          padding: '6px 16px',
                          background: '#e53935',
                          color: '#fff',
                          border: 'none',
                          borderRadius: 6,
                          fontWeight: 600,
                          cursor: 'pointer',
                          marginLeft: 8
                        }}
                        // onClick={...} // TODO: Thêm logic hủy đơn nếu cần
                      >Hủy</button>
                    )}
                  </td>
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );

  // Giao diện
  return (
    <div style={{ padding: 32, minHeight: '100vh', background: '#f6f8fa' }}>
      <h2 style={{ color: '#1976d2', fontWeight: 800, marginBottom: 24, letterSpacing: 1 }}>Quản lý đơn hàng</h2>
      <div style={{ display: 'flex', gap: 0, marginBottom: 0 }}>
        <button
          style={{
            flex: 1,
            padding: '14px 0',
            border: 'none',
            borderTopLeftRadius: 16,
            borderTopRightRadius: 0,
            background: activeTab === 'POS' ? '#1976d2' : '#e3f0ff',
            color: activeTab === 'POS' ? '#fff' : '#1976d2',
            fontWeight: 700,
            fontSize: 18,
            boxShadow: activeTab === 'POS' ? '0 4px 16px rgba(25,118,210,0.08)' : 'none',
            cursor: 'pointer',
            transition: 'all 0.2s'
          }}
          onClick={() => setActiveTab('POS')}
        >
          <span role="img" aria-label="pos">🧾</span> Đơn hàng POS
        </button>
        <button
          style={{
            flex: 1,
            padding: '14px 0',
            border: 'none',
            borderTopLeftRadius: 0,
            borderTopRightRadius: 16,
            background: activeTab === 'ONLINE' ? '#1976d2' : '#e3f0ff',
            color: activeTab === 'ONLINE' ? '#fff' : '#1976d2',
            fontWeight: 700,
            fontSize: 18,
            boxShadow: activeTab === 'ONLINE' ? '0 4px 16px rgba(25,118,210,0.08)' : 'none',
            cursor: 'pointer',
            transition: 'all 0.2s'
          }}
          onClick={() => setActiveTab('ONLINE')}
        >
          <span role="img" aria-label="online">🌐</span> Đơn hàng Online
        </button>
      </div>
      <div style={{ background: '#fff', borderRadius: '0 0 16px 16px', boxShadow: '0 2px 8px rgba(25,118,210,0.04)', padding: 0, minHeight: 320 }}>
        {activeTab === 'POS' && (
          loadingPOS ? <div style={{ padding: 32, textAlign: 'center', color: '#1976d2' }}>Đang tải dữ liệu...</div>
          : errorPOS ? <div style={{ color: 'red', padding: 32, textAlign: 'center' }}>{errorPOS}</div>
          : renderOrdersPOS(ordersPOS)
        )}
        {activeTab === 'ONLINE' && (
          loadingOnline ? <div style={{ padding: 32, textAlign: 'center', color: '#1976d2' }}>Đang tải dữ liệu...</div>
          : errorOnline ? <div style={{ color: 'red', padding: 32, textAlign: 'center' }}>{errorOnline}</div>
          : renderOrdersOnline(filteredOrdersOnline)
        )}
      </div>
      {activeTab === 'POS' && renderDetailModalPOS()}
    </div>
  );
};

export default DonHangPage;