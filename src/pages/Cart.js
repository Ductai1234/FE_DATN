import React, { useState, useEffect } from 'react';
import { Button, InputNumber } from 'antd';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { ShoppingCartOutlined, DeleteOutlined } from '@ant-design/icons';
import Swal from 'sweetalert2';
import './Cart.css';

function Cart() {
  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(false);
  const [vouchers, setVouchers] = useState([]);
  const [showVoucherList, setShowVoucherList] = useState(false);
  const [selectedVoucherIds, setSelectedVoucherIds] = useState([]);
  const [discountTotal, setDiscountTotal] = useState(0);
  const [selectAll, setSelectAll] = useState(true);

  const userId = localStorage.getItem('userId') || 1;
  const SHIPPING_FEE = 30000;
  const navigate = useNavigate();

  useEffect(() => {
    setLoading(true);
    axios.get(`http://localhost:8080/api/gio-hang-chi-tiet/${userId}`)
      .then(res => setCart(res.data))
      .catch(() => Swal.fire({
        icon: 'error',
        title: 'Lỗi!',
        text: 'Không lấy được giỏ hàng!'
      }))
      .finally(() => setLoading(false));
  }, [userId]);

  useEffect(() => {
    axios.get(`http://localhost:3000/client/vouchers/${userId}`)
      .then(res => setVouchers(res.data.vouchers || []))
      .catch(() => {});
  }, [userId]);

  // Load voucher đã áp dụng từ backend
  useEffect(() => {
    axios.get(`http://localhost:8080/api/gio-hang-chi-tiet/voucher-da-ap-dung/${userId}`)
      .then(res => setSelectedVoucherIds(res.data.voucherIds || []))
      .catch(() => {});
  }, [userId]);

  useEffect(() => {
    const total = cart.reduce((sum, item) => sum + (item.sanPhamChiTiet.giaBan * item.soLuong), 0);
    const discount = vouchers
      .filter(v => selectedVoucherIds.includes(v._id)
        && total >= v.minOrderAmount && v.status === 'active')
      .reduce((sum, v) => sum + v.discountAmount, 0);
    setDiscountTotal(discount);
  }, [cart, selectedVoucherIds, vouchers]);

  const handleVoucherToggle = (id) => {
    const newSelectedIds = selectedVoucherIds.includes(id) 
      ? selectedVoucherIds.filter(x => x !== id) 
      : [...selectedVoucherIds, id];
    
    setSelectedVoucherIds(newSelectedIds);
    
    // Gọi API để lưu trạng thái voucher
    axios.post(`http://localhost:8080/api/gio-hang-chi-tiet/ap-dung-voucher`, {
      idKhachHang: userId,
      voucherIds: newSelectedIds
    })
    .then(() => {
      Swal.fire({
        icon: 'success',
        title: 'Thành công!',
        text: 'Đã áp dụng voucher!',
        timer: 1500,
        showConfirmButton: false
      });
    })
    .catch(() => {
      // Nếu API call thất bại, revert lại state
      setSelectedVoucherIds(selectedVoucherIds);
      Swal.fire({
        icon: 'error',
        title: 'Lỗi!',
        text: 'Không thể áp dụng voucher!'
      });
    });
  };

  const handleQuantityChange = (id, newQuantity) => {
    axios.put(`http://localhost:8080/api/gio-hang-chi-tiet/cap-nhat`, null, {
      params: { id, soLuongMoi: newQuantity }
    })
      .then(() => {
        setCart(cart => cart.map(item => item.id === id ? { ...item, soLuong: newQuantity } : item));
        Swal.fire({
          icon: 'success',
          title: 'Thành công!',
          text: 'Đã cập nhật số lượng!',
          timer: 1500,
          showConfirmButton: false
        });
      })
      .catch(() => Swal.fire({
        icon: 'error',
        title: 'Lỗi!',
        text: 'Cập nhật thất bại!'
      }));
  };

  const handleDeleteAll = () => {
    Swal.fire({
      title: 'Xác nhận',
      text: 'Bạn có chắc muốn xóa toàn bộ giỏ hàng không?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Đồng ý',
      cancelButtonText: 'Hủy'
    }).then((result) => {
      if (result.isConfirmed) {
        axios.delete(`http://localhost:8080/api/gio-hang-chi-tiet/xoa-tat-ca/${userId}`)
          .then(() => {
            setCart([]);
            Swal.fire({
              icon: 'success',
              title: 'Thành công!',
              text: 'Đã xóa toàn bộ giỏ hàng!',
              timer: 1500,
              showConfirmButton: false
            });
          })
          .catch(() => Swal.fire({
            icon: 'error',
            title: 'Lỗi!',
            text: 'Xóa thất bại!'
          }));
      }
    });
  };

  const handleDeleteItem = (idSanPhamChiTiet) => {
    Swal.fire({
      title: 'Xác nhận',
      text: 'Bạn có chắc muốn xóa sản phẩm này khỏi giỏ hàng không?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Đồng ý',
      cancelButtonText: 'Hủy'
    }).then((result) => {
      if (result.isConfirmed) {
        axios.delete(`http://localhost:8080/api/gio-hang-chi-tiet/xoa`, {
          params: {
            idKhachHang: userId,
            idSanPhamChiTiet: idSanPhamChiTiet
          }
        })
          .then(() => {
            setCart(cart => cart.filter(item => item.sanPhamChiTiet.id !== idSanPhamChiTiet));
            Swal.fire({
              icon: 'success',
              title: 'Thành công!',
              text: 'Đã xóa sản phẩm khỏi giỏ hàng!',
              timer: 1500,
              showConfirmButton: false
            });
          })
          .catch(() => Swal.fire({
            icon: 'error',
            title: 'Lỗi!',
            text: 'Xóa sản phẩm thất bại!'
          }));
      }
    });
  };

  const total = cart.reduce((sum, item) => sum + (item.sanPhamChiTiet.giaBan * item.soLuong), 0);
  const final = Math.max(total - discountTotal, 0) + SHIPPING_FEE;

  return (
    <div className="gx-cart-root gx-cart-full-bg">
      <div className="gx-cart-title-row">
        <ShoppingCartOutlined style={{ fontSize: 32, color: '#ff6600', marginRight: 12 }} />
        <span className="gx-cart-title">Giỏ hàng của bạn</span>
      </div>

      <div style={{ marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
        <input
          type="checkbox"
          checked={selectAll}
          onChange={() => setSelectAll(!selectAll)}
        />
        <span style={{ fontWeight: 500 }}>Chọn tất cả sản phẩm để mua</span>
      </div>

      <div className="gx-cart-table-wrap">
        <table className="gx-cart-table">
          <thead>
            <tr>
              <th>Sản phẩm</th>
              <th>Thuộc tính</th>
              <th>Giá</th>
              <th>Số lượng</th>
              <th>Thành tiền</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {cart.length === 0 ? (
              <tr>
                <td colSpan={6} style={{ textAlign: 'center', padding: 32 }}>
                  Không có sản phẩm trong giỏ hàng
                </td>
              </tr>
            ) : cart.map(item => (
              <tr key={item.id} className="gx-cart-row">
                <td className="gx-cart-product">
                  <img
                    src={
                      item.sanPhamChiTiet.sanPham.imanges?.split(',')[0]
                        ? `/${item.sanPhamChiTiet.sanPham.imanges.split(',')[0]}`
                        : 'https://via.placeholder.com/80x80?text=No+Image'
                    }
                    alt={item.sanPhamChiTiet.sanPham.tenSanPham}
                    style={{
                      width: 80,
                      height: 80,
                      objectFit: 'cover',
                      marginRight: 12,
                      borderRadius: 8,
                      background: '#f5f5f5'
                    }}
                  />
                  <div className="gx-cart-info">
                    <Link to={`/products/${item.sanPhamChiTiet.sanPham.id}`} className="gx-cart-name">
                      <b>{item.sanPhamChiTiet.sanPham.tenSanPham}</b>
                    </Link>
                  </div>
                </td>
                <td className="gx-cart-variant">
                  <span>Màu: {item.sanPhamChiTiet.mauSac?.tenMauSac || '--'}</span><br />
                  <span>Size: {item.sanPhamChiTiet.kichThuoc?.tenKichThuoc || '--'}</span>
                </td>
                <td className="gx-cart-price">
                  {item.sanPhamChiTiet.giaBan.toLocaleString()}đ
                </td>
                <td className="gx-cart-quantity">
                  <Button size="small" onClick={() => handleQuantityChange(item.id, Math.max(1, item.soLuong - 1))} disabled={item.soLuong <= 1}>-</Button>
                  <InputNumber
                    min={1}
                    value={item.soLuong}
                    onChange={val => handleQuantityChange(item.id, val)}
                    style={{ width: 50, margin: '0 8px' }}
                  />
                  <Button size="small" onClick={() => handleQuantityChange(item.id, item.soLuong + 1)}>+</Button>
                </td>
                <td className="gx-cart-total">
                  {(item.sanPhamChiTiet.giaBan * item.soLuong).toLocaleString()}đ
                </td>
                <td className="gx-cart-action">
                  <Button danger icon={<DeleteOutlined />} onClick={() => handleDeleteItem(item.sanPhamChiTiet.id)} shape="circle" />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="gx-cart-bottom-row">
        <Button danger onClick={handleDeleteAll} style={{ borderRadius: 8 }} disabled={cart.length === 0}>
          Xóa toàn bộ
        </Button>

        {cart.length > 0 && (
          <div className="gx-cart-summary-box">
            <button
              className="voucher-toggle-btn"
              onClick={() => setShowVoucherList(!showVoucherList)}
            >
              {showVoucherList ? 'Đóng voucher giảm giá' : 'Chọn voucher giảm giá'}
            </button>

            {showVoucherList && (
              <div className="voucher-list-container">
                <h3>Voucher khả dụng</h3>
                {vouchers.length === 0 ? (
                  <p>Bạn không có voucher nào.</p>
                ) : (
                  <ul>
                    {vouchers.map(voucher => {
                      const isDisabled = total < voucher.minOrderAmount || voucher.status !== 'active';
                      return (
                        <li key={voucher._id}>
                          <label style={{ color: isDisabled ? '#aaa' : '#000' }}>
                            <input
                              type="checkbox"
                              disabled={isDisabled}
                              checked={selectedVoucherIds.includes(voucher._id)}
                              onChange={() => handleVoucherToggle(voucher._id)}
                            />{' '}
                            <strong>{voucher.code}</strong> – Giảm {voucher.discountAmount.toLocaleString('vi-VN').replaceAll(',', '.')} ₫
                            <br />
                            <span>
                              Đơn tối thiểu: {voucher.minOrderAmount.toLocaleString('vi-VN').replaceAll(',', '.')} ₫ | Hết hạn: {new Date(voucher.endDate).toLocaleDateString()}
                            </span>
                          </label>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            )}

            <div className="summary-row">
              <span>Tổng tiền gốc:</span>
              <span>{total.toLocaleString()} ₫</span>
            </div>
            <div className="summary-row discount">
              <span>Giảm voucher:</span>
              <span>-{discountTotal.toLocaleString()} ₫</span>
            </div>
            <div className="summary-total">
              <span>Tổng thanh toán:</span>
              <span>{final.toLocaleString()} ₫</span>
            </div>

            <button
              className="checkout-btn"
              onClick={() =>
                navigate('/payment', {
                  state: { cart, total, shippingFee: SHIPPING_FEE, finalTotal: final },
                })
              }
              disabled={cart.length === 0}
            >
              <i className="bi bi-credit-card" style={{ marginRight: 8 }}></i>Thanh toán
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default Cart;
