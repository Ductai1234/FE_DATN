import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import './Payment.css';

const SHIPPING_FEE = 30000;

const Payment = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const cart = Array.isArray(location.state?.cart) ? location.state.cart : [];
  const total = location.state?.total || cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const finalTotal = total + SHIPPING_FEE;

  useEffect(() => {
    if (!Array.isArray(location.state?.cart) || !location.state?.cart.length) {
      toast.warning('Vui lòng chọn sản phẩm và vào trang thanh toán từ giỏ hàng!');
      navigate('/cart');
    }
  }, [location, navigate]);

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerAddress, setCustomerAddress] = useState('');
  const [customerNote, setCustomerNote] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [loading, setLoading] = useState(false);

  const handlePayment = async () => {
    if (!customerName || !customerPhone || !customerEmail || !customerAddress) {
      toast.warning('Vui lòng nhập đầy đủ thông tin khách hàng!');
      return;
    }
    setLoading(true);

    // Nếu chọn thanh toán online (VNPAY)
    if (paymentMethod === 'bank') {
      try {
        const res = await fetch(`http://localhost:8080/api/payment/create?amount=${total}`);
        const paymentUrl = await res.text();
        window.location.href = paymentUrl;
      } catch (error) {
        toast.error('Không thể tạo thanh toán VNPAY!');
      } finally {
        setLoading(false);
      }
      return;
    }
    console.log(2)  ;
    try {
      const orderData = {
        tenNguoiNhan: customerName,
        soDienThoaiGiaoHang : customerPhone,
        emailGiaoHang: customerEmail,
        diaChiGiaoHang: customerAddress,
        customerNote,
        paymentMethod,
        tongTien : total,
        phiVanChuyen: SHIPPING_FEE,
        finalAmount: finalTotal,
        donHangChiTiets : cart.map(item => ({
          id : item.id,         
          gia: item.price,
          soLuong: item.quantity,
        }))
      };
      console.log(orderData, 'Order data prepared for server');
      console.log(1);
      const res = await fetch('http://localhost:8080/api/donhang/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderData)
      });

      console.log(orderData, 'Order data sent to server');
      if (!res.ok) throw new Error('Lỗi khi tạo đơn hàng');
      setLoading(false);
      toast.success('Đặt hàng thành công!');
      localStorage.removeItem('cart');
      navigate('/orders');
    } catch (err) {
      setLoading(false);
      toast.error('Đặt hàng thất bại!');
    }
    console.log(3)  ;
  };

  return (
    <div className="gx-payment-root">
      <div className="gx-payment-main">
        {/* Cột trái: Form khách hàng */}
        <div className="gx-payment-form-col">
          <h2 className="gx-payment-title">Thông tin khách hàng</h2>
          <div className="gx-payment-form-group">
            <label>Họ và tên <span>*</span></label>
            <input className="gx-payment-input" value={customerName} onChange={e => setCustomerName(e.target.value)} placeholder="Nhập họ tên" />
          </div>
          <div className="gx-payment-form-group">
            <label>Số điện thoại <span>*</span></label>
            <input className="gx-payment-input" value={customerPhone} onChange={e => setCustomerPhone(e.target.value)} placeholder="Nhập số điện thoại" />
          </div>
          <div className="gx-payment-form-group">
            <label>Email <span>*</span></label>
            <input className="gx-payment-input" value={customerEmail} onChange={e => setCustomerEmail(e.target.value)} placeholder="Nhập email" />
          </div>
          <div className="gx-payment-form-group">
            <label>Địa chỉ nhận hàng <span>*</span></label>
            <input className="gx-payment-input" value={customerAddress} onChange={e => setCustomerAddress(e.target.value)} placeholder="Nhập địa chỉ nhận hàng" />
          </div>
          <div className="gx-payment-form-group">
            <label>Ghi chú</label>
            <textarea className="gx-payment-input" style={{ minHeight: 60 }} value={customerNote} onChange={e => setCustomerNote(e.target.value)} placeholder="Ghi chú cho đơn hàng (nếu có)" />
          </div>
          <div className="gx-payment-form-group">
            <label>Phương thức thanh toán</label>
            <select
              className="gx-payment-input"
              value={paymentMethod}
              onChange={e => setPaymentMethod(e.target.value)}
            >
              <option value="cod">Thanh toán khi nhận hàng (COD)</option>
              <option value="bank">Chuyển khoản ngân hàng</option>
            </select>
          </div>
        </div>

        {/* Cột phải: Đơn hàng */}
        <div className="gx-payment-order-col">
          <h2 className="gx-payment-title">Đơn hàng của bạn</h2>
          <div className="gx-payment-order-list">
            {cart.length === 0 ? (
              <p>Không có sản phẩm nào!</p>
            ) : (
              cart.map(item => (
                <div key={item.id} className="gx-payment-order-item">
                  <img src={item.image ? `/${item.image}` : 'https://via.placeholder.com/80'} alt={item.name} className="gx-payment-order-img" />
                  <div className="gx-payment-order-info">
                    <div className="gx-payment-order-name">{item.name}</div>
                    <div className="gx-payment-order-variant">
                      {item.color && <span>Màu: {item.color} </span>}
                      {item.size && <span>Size: {item.size}</span>}
                    </div>
                    <div className="gx-payment-order-qty">Số lượng: {item.quantity}</div>
                  </div>
                  <div className="gx-payment-order-price">
                    {typeof item.price === 'number' && !isNaN(item.price)
                      ? item.price.toLocaleString('vi-VN').replaceAll(',', '.') + ' ₫'
                      : '0 ₫'}
                  </div>
                </div>
              ))
            )}
          </div>
          <div className="gx-payment-summary">
            <div className="gx-payment-summary-row">
              <span className="gx-payment-label">Tạm tính:</span>
              <span className="gx-payment-value">{total.toLocaleString('vi-VN').replaceAll(',', '.')} ₫</span>
            </div>
            <div className="gx-payment-summary-row">
              <span className="gx-payment-label">Phí vận chuyển:</span>
              <span className="gx-payment-value">{SHIPPING_FEE.toLocaleString('vi-VN').replaceAll(',', '.')} ₫</span>
            </div>
            <div className="gx-payment-summary-row gx-payment-summary-total">
              <span className="gx-payment-label">Tổng thanh toán:</span>
              <span className="gx-payment-value gx-payment-value-total">{finalTotal.toLocaleString('vi-VN').replaceAll(',', '.')} ₫</span>
            </div>
          </div>
          <button className="gx-payment-btn" onClick={handlePayment} disabled={loading}>
            <div className="gx-payment-summary-row">
              <span>Tạm tính:</span>
              <span>{total.toLocaleString('vi-VN').replaceAll(',', '.')} ₫</span>
            </div>
            <div className="gx-payment-summary-row">
              <span>Phí vận chuyển:</span>
              <span>{SHIPPING_FEE.toLocaleString('vi-VN').replaceAll(',', '.')} ₫</span>
            </div>
            <div className="gx-payment-summary-row gx-payment-summary-total">
              <span>Tổng thanh toán:</span>              <span>{finalTotal.toLocaleString('vi-VN').replaceAll(',', '.')} ₫</span>            </div>          </button>          <button className="gx-payment-btn" onClick={handlePayment} disabled={loading}>            {loading ? 'Đang xử lý...' : 'ĐẶT HÀNG'}          </button>        </div>      </div>      <ToastContainer />    </div>  );};export default Payment;