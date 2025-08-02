import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Swal from 'sweetalert2';
import axios from "axios";
import { Switch } from "antd";
import "../styles/AdminPanel.css";
import "../styles/SalePage.css";

const DetailSanPhamPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [chiTietList, setChiTietList] = useState([]);
  const [loadingChiTiet, setLoadingChiTiet] = useState(false);
  
  // State cho filter biến thể
  const [filterMauSac, setFilterMauSac] = useState('');
  const [filterKichThuoc, setFilterKichThuoc] = useState('');
  const [filterTrangThai, setFilterTrangThai] = useState('');
  
  // State cho thêm biến thể
  const [showAddSpctModal, setShowAddSpctModal] = useState(false);
  const [mauSacs, setMauSacs] = useState([]);
  const [kichThuocs, setKichThuocs] = useState([]);
  const [spctForm, setSpctForm] = useState({
    idMauSac: "",
    idKichThuoc: "",
    giaBan: "",
    soLuong: ""
  });
  
  // State cho sửa biến thể
  const [editSpct, setEditSpct] = useState(null);
  const [showEditSpctModal, setShowEditSpctModal] = useState(false);

  // Lấy thông tin sản phẩm
  useEffect(() => {
    if (id) {
      setLoading(true);
      axios.get(`http://localhost:8080/api/san-pham/${id}`)
        .then(res => {
          setProduct(res.data);
          fetchChiTietList(res.data.id, filterMauSac, filterKichThuoc, filterTrangThai);
        })
        .catch(err => {
          console.error("Lỗi khi lấy thông tin sản phẩm:", err);
          Swal.fire({
            icon: 'error',
            title: 'Không thể tải thông tin sản phẩm',
            text: 'Sản phẩm không tồn tại hoặc đã bị xóa',
            confirmButtonText: 'Quay lại'
          }).then(() => {
            navigate('/admin/san-pham');
          });
        })
        .finally(() => setLoading(false));
    }
  }, [id, navigate]);

  // Lấy màu sắc và kích thước
  useEffect(() => {
    axios.get("http://localhost:8080/api/mau-sac/getAll")
      .then(res => setMauSacs(res.data))
      .catch(() => setMauSacs([]));
      
    axios.get("http://localhost:8080/api/kich-thuoc/getAllFull")
      .then(res => setKichThuocs(res.data))
      .catch(() => setKichThuocs([]));
  }, []);

  // Hàm lấy danh sách biến thể theo filter
  const fetchChiTietList = (productId, mauSacId, kichThuocId, trangThai) => {
    if (!productId) return;
    
    const params = [];
    if (mauSacId) params.push(`mauSacId=${mauSacId}`);
    if (kichThuocId) params.push(`kichThuocId=${kichThuocId}`);
    if (trangThai !== '') params.push(`trangThai=${trangThai}`);
    const query = params.length > 0 ? `&${params.join('&')}` : '';
    
    setLoadingChiTiet(true);
    axios.get(`http://localhost:8080/api/san-pham-chi-tiet/bo-loc?sanPhamId=${productId}${query}`)
      .then((res) => setChiTietList(Array.isArray(res.data) ? res.data : [res.data]))
      .catch(() => setChiTietList([]))
      .finally(() => setLoadingChiTiet(false));
  };

  // Hàm thêm biến thể
  const handleAddSpct = async (e) => {
    e.preventDefault();
    
    // Kiểm tra trùng ở FE
    const isDuplicate = chiTietList.some(
      (ct) =>
        String(ct.mauSac?.id || ct.idMauSac) === String(spctForm.idMauSac) &&
        String(ct.kichThuoc?.id || ct.idKichThuoc) === String(spctForm.idKichThuoc)
    );
    
    if (isDuplicate) {
      Swal.fire({
        icon: 'warning',
        title: 'Biến thể này đã tồn tại!',
        toast: true,
        position: 'top-end',
        showConfirmButton: false,
        timer: 1500,
        width: 250
      });
      return;
    }

    try {
      await axios.post(`http://localhost:8080/api/san-pham-chi-tiet/them/${product.id}`, {
        idKichThuoc: spctForm.idKichThuoc,
        idMauSac: spctForm.idMauSac,
        soLuong: Number(spctForm.soLuong),
        giaBan: Number(spctForm.giaBan),
      });
      
      setSpctForm({ idMauSac: '', idKichThuoc: '', giaBan: '', soLuong: '' });
      fetchChiTietList(product.id, filterMauSac, filterKichThuoc, filterTrangThai);
      
      Swal.fire({
        icon: 'success',
        title: 'Thêm biến thể thành công',
        toast: true,
        position: 'top-end',
        showConfirmButton: false,
        timer: 1500,
        width: 250
      });
      
      setShowAddSpctModal(false);
    } catch (err) {
      const msg = err.response?.data || err.message || 'Có lỗi xảy ra!';
      Swal.fire({
        icon: 'error',
        title: 'Thêm biến thể thất bại!',
        text: msg,
        toast: true,
        position: 'top-end',
        showConfirmButton: false,
        timer: 1800,
        width: 250
      });
    }
  };

  // Hàm sửa biến thể
  const handleEditSpct = async (e) => {
    e.preventDefault();
    
    // Kiểm tra trùng ở FE (trừ chính biến thể đang sửa)
    const isDuplicate = chiTietList.some(
      (ct) =>
        ct.id !== editSpct.id &&
        String(ct.mauSac?.id || ct.idMauSac) === String(editSpct.mauSac?.id || editSpct.idMauSac) &&
        String(ct.kichThuoc?.id || ct.idKichThuoc) === String(editSpct.kichThuoc?.id || editSpct.idKichThuoc)
    );
    
    if (isDuplicate) {
      Swal.fire({
        icon: 'warning',
        title: 'Biến thể này đã tồn tại!',
        toast: true,
        position: 'top-end',
        showConfirmButton: false,
        timer: 1500,
        width: 250
      });
      return;
    }

    try {
      await axios.put(`http://localhost:8080/api/san-pham-chi-tiet/sua/${editSpct.id}`, {
        giaBan: editSpct.giaBan,
        soLuong: editSpct.soLuong,
        idMauSac: editSpct.mauSac?.id || editSpct.idMauSac,
        idKichThuoc: editSpct.kichThuoc?.id || editSpct.idKichThuoc,
      });
      
      Swal.fire({
        icon: 'success',
        title: 'Cập nhật biến thể thành công',
        toast: true,
        position: 'top-end',
        showConfirmButton: false,
        timer: 1500,
        width: 250
      });
      
      setShowEditSpctModal(false);
      setEditSpct(null);
      fetchChiTietList(product.id, filterMauSac, filterKichThuoc, filterTrangThai);
    } catch (err) {
      const msg = err.response?.data || err.message || 'Có lỗi xảy ra!';
      Swal.fire({
        icon: 'error',
        title: 'Cập nhật thất bại',
        text: msg,
        toast: true,
        position: 'top-end',
        showConfirmButton: false,
        timer: 1800,
        width: 250
      });
    }
  };

  // Hàm xóa biến thể
  const handleDeleteSpct = async (spctId) => {
    const result = await Swal.fire({
      title: 'Bạn có chắc chắn muốn xóa vĩnh viễn biến thể này?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Xóa',
      cancelButtonText: 'Hủy',
    });
    
    if (!result.isConfirmed) return;
    
    try {
      await axios.delete(`http://localhost:8080/api/san-pham-chi-tiet/${spctId}`);
      fetchChiTietList(product.id, filterMauSac, filterKichThuoc, filterTrangThai);
      Swal.fire({
        icon: 'success',
        title: 'Đã xóa biến thể thành công!',
        toast: true,
        position: 'top-end',
        showConfirmButton: false,
        timer: 1500,
        width: 250
      });
    } catch (error) {
      Swal.fire('Lỗi', 'Không thể xóa biến thể', 'error');
    }
  };

  // Hàm đổi trạng thái biến thể
  const handleChangeTrangThaiSpct = async (spct) => {
    const result = await Swal.fire({
      title: spct.trangThai === 1
        ? 'Bạn có chắc chắn muốn ngừng bán biến thể này?'
        : 'Bạn có chắc chắn muốn tiếp tục bán biến thể này?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Có',
      cancelButtonText: 'Không',
    });
    
    if (!result.isConfirmed) return;

    try {
      if (spct.trangThai === 1) {
        await axios.put(`http://localhost:8080/api/san-pham-chi-tiet/xoa/${spct.id}`);
      } else {
        await axios.put(`http://localhost:8080/api/san-pham-chi-tiet/khoi-phuc/${spct.id}`);
      }
      
      fetchChiTietList(product.id, filterMauSac, filterKichThuoc, filterTrangThai);
      
      Swal.fire({
        icon: 'success',
        title: 'Cập nhật trạng thái thành công!',
        toast: true,
        position: 'top-end',
        showConfirmButton: false,
        timer: 1500,
        width: 250
      });
    } catch (error) {
      Swal.fire('Lỗi', 'Không thể cập nhật trạng thái biến thể', 'error');
    }
  };

  // Hàm xử lý đường dẫn ảnh
  const getImageUrl = (img) => {
    if (!img) return '/default-image.png';
    if (Array.isArray(img)) img = img[0];
    if (typeof img === 'string' && img.includes(',')) img = img.split(',')[0];
    img = img.trim();
    if (!img) return '/default-image.png';
    if (img.startsWith('http')) return img;
    if (img.startsWith('/')) return 'http://localhost:8080' + img;
    return 'http://localhost:8080/images/' + img;
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '50vh' }}>
        <div>Đang tải thông tin sản phẩm...</div>
      </div>
    );
  }

  if (!product) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '50vh' }}>
        <div>Sản phẩm không tồn tại</div>
      </div>
    );
  }

  return (
    <div className="banhang-container" style={{ flexDirection: "column", gap: 24 }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <div>
          <button
            onClick={() => navigate('/admin-panel/products')}
            style={{
              background: '#6c757d',
              color: '#fff',
              border: 'none',
              borderRadius: 4,
              padding: '8px 16px',
              cursor: 'pointer',
              marginRight: 16
            }}
          >
            ← Quay lại
          </button>
          <h1 style={{ margin: 0, fontSize: 28, fontWeight: 600 }}>Chi tiết sản phẩm</h1>
        </div>
        <button
          onClick={() => setShowAddSpctModal(true)}
          style={{
            background: '#1976d2',
            color: '#fff',
            border: 'none',
            borderRadius: 4,
            padding: '8px 16px',
            fontWeight: 600,
            cursor: 'pointer'
          }}
        >
          + Thêm biến thể
        </button>
      </div>

      {/* Thông tin sản phẩm */}
      <div style={{ 
        background: '#fff', 
        padding: 24, 
        borderRadius: 8, 
        boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
        display: 'flex',
        gap: 24
      }}>
        <div style={{ flex: '0 0 200px' }}>
          <img
            src={getImageUrl(product.imanges)}
            alt={product.tenSanPham}
            style={{
              width: '100%',
              height: 200,
              objectFit: 'cover',
              borderRadius: 8,
              border: '1px solid #eee'
            }}
            onError={e => {
              if (!e.target.src.includes("placeholder.com")) {
                e.target.src = "https://via.placeholder.com/200x200?text=Không+có+ảnh";
              }
            }}
          />
        </div>
        
        <div style={{ flex: 1 }}>
          <h2 style={{ margin: '0 0 16px 0', fontSize: 24, fontWeight: 600 }}>
            {product.tenSanPham}
          </h2>
          
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <div>
              <strong>Danh mục:</strong> {product.danhMuc?.tenDanhMuc || '-'}
            </div>
            <div>
              <strong>Thương hiệu:</strong> {product.thuongHieu?.tenThuongHieu || '-'}
            </div>
            <div>
              <strong>Chất liệu:</strong> {product.chatLieu?.tenChatLieu || '-'}
            </div>
            <div>
              <strong>Xuất xứ:</strong> {product.xuatXu?.tenXuatXu || '-'}
            </div>
            <div>
              <strong>Trạng thái:</strong>
              <span style={{ 
                color: product.trangThai === 1 ? '#43a047' : '#e53935',
                fontWeight: 600,
                marginLeft: 8
              }}>
                {product.trangThai === 1 ? 'Đang bán' : 'Ngừng bán'}
              </span>
            </div>
            
          </div>
        </div>
      </div>

      {/* Bộ lọc biến thể */}
      <div style={{ 
        background: '#f9f9f9', 
        padding: 16, 
        borderRadius: 8,
        display: 'flex',
        gap: 12,
        alignItems: 'center',
        flexWrap: 'wrap'
      }}>
        <select 
          value={filterMauSac} 
          onChange={e => { 
            setFilterMauSac(e.target.value); 
            fetchChiTietList(product.id, e.target.value, filterKichThuoc, filterTrangThai); 
          }}
          style={{ padding: '6px 8px', borderRadius: 4, border: '1px solid #ccc' }}
        >
          <option value="">Tất cả màu sắc</option>
          {mauSacs.map(ms => <option key={ms.id} value={ms.id}>{ms.tenMauSac}</option>)}
        </select>
        
        <select 
          value={filterKichThuoc} 
          onChange={e => { 
            setFilterKichThuoc(e.target.value); 
            fetchChiTietList(product.id, filterMauSac, e.target.value, filterTrangThai); 
          }}
          style={{ padding: '6px 8px', borderRadius: 4, border: '1px solid #ccc' }}
        >
          <option value="">Tất cả kích thước</option>
          {kichThuocs.map(kt => <option key={kt.id} value={kt.id}>{kt.tenKichThuoc}</option>)}
        </select>
        
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <label style={{ fontWeight: 500 }}>Trạng thái:</label>
          <label style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <input 
              type="radio" 
              name="filterTrangThai" 
              value="" 
              checked={filterTrangThai === ''} 
              onChange={e => { 
                setFilterTrangThai(''); 
                fetchChiTietList(product.id, filterMauSac, filterKichThuoc, ''); 
              }} 
            /> Tất cả
          </label>
          <label style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <input 
              type="radio" 
              name="filterTrangThai" 
              value="1" 
              checked={filterTrangThai === '1'} 
              onChange={e => { 
                setFilterTrangThai('1'); 
                fetchChiTietList(product.id, filterMauSac, filterKichThuoc, '1'); 
              }} 
            /> Đang bán
          </label>
          <label style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <input 
              type="radio" 
              name="filterTrangThai" 
              value="0" 
              checked={filterTrangThai === '0'} 
              onChange={e => { 
                setFilterTrangThai('0'); 
                fetchChiTietList(product.id, filterMauSac, filterKichThuoc, '0'); 
              }} 
            /> Ngừng bán
          </label>
        </div>
      </div>

      {/* Bảng biến thể sản phẩm */}
      <div style={{ background: '#fff', borderRadius: 8, overflow: 'hidden', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
        <div style={{ padding: 16, borderBottom: '1px solid #eee' }}>
          <h3 style={{ margin: 0 }}>Danh sách biến thể sản phẩm</h3>
        </div>
        
        {loadingChiTiet ? (
          <div style={{ padding: 24, textAlign: 'center' }}>Đang tải...</div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="cart-table" style={{ minWidth: 800, width: '100%' }}>
              <thead>
                <tr>
                  <th>Màu sắc</th>
                  <th>Kích thước</th>
                  <th>Giá bán</th>
                  <th>Giá bán sau giảm</th>
                  <th>Số lượng</th>
                  <th>Trạng thái</th>
                  <th>Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {chiTietList.length === 0 ? (
                  <tr>
                    <td colSpan={7} style={{ textAlign: 'center', padding: 24 }}>
                      Chưa có biến thể nào
                    </td>
                  </tr>
                ) : (
                  chiTietList.map((ct) => (
                    <tr key={ct.id}>
                      <td>{ct.mauSac?.tenMauSac || "-"}</td>
                      <td>{ct.kichThuoc?.tenKichThuoc || "-"}</td>
                      <td>{ct.giaBan?.toLocaleString() || "-"}</td>
                      <td>
                        {ct.giaBanGiamGia ? ct.giaBanGiamGia.toLocaleString() : '-'}
                        {ct.giaBanGiamGia && ct.giaBanGiamGia < ct.giaBan && (
                          <span style={{ color: '#ff4d4f', marginLeft: 8 }}>
                            (-{Math.round((1 - ct.giaBanGiamGia / ct.giaBan) * 100)}%)
                          </span>
                        )}
                      </td>
                      <td>{ct.soLuong ?? "-"}</td>
                      <td>
                        <Switch
                          checked={ct.trangThai === 1}
                          checkedChildren=""
                          unCheckedChildren=""
                          style={{ backgroundColor: ct.trangThai === 1 ? '#43a047' : '#e53935' }}
                          onChange={() => handleChangeTrangThaiSpct(ct)}
                        />
                      </td>
                      <td>
                        <button 
                          onClick={() => {
                            setEditSpct({ ...ct });
                            setShowEditSpctModal(true);
                          }}
                          style={{ 
                            background: "#43a047", 
                            color: "#fff", 
                            border: "none", 
                            borderRadius: 4, 
                            padding: "4px 10px", 
                            cursor: "pointer", 
                            opacity: 0.8,
                            marginRight: 8
                          }}
                        >
                          Sửa
                        </button>
                        <button
                          onClick={() => handleDeleteSpct(ct.id)}
                          style={{ 
                            background: "#e53935", 
                            color: "#fff", 
                            border: "none", 
                            borderRadius: 4, 
                            padding: "4px 10px", 
                            cursor: "pointer", 
                            opacity: 0.8 
                          }}
                        >
                          Xóa
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal thêm biến thể */}
      {showAddSpctModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h3>Thêm biến thể cho: {product.tenSanPham}</h3>
            <form onSubmit={handleAddSpct} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <label>Màu sắc:
                <select 
                  required 
                  value={spctForm.idMauSac} 
                  onChange={e => setSpctForm(f => ({ ...f, idMauSac: e.target.value }))}
                >
                  <option value="">Chọn màu sắc</option>
                  {mauSacs.map(ms => <option key={ms.id} value={ms.id}>{ms.tenMauSac}</option>)}
                </select>
              </label>
              
              <label>Kích thước:
                <select 
                  required 
                  value={spctForm.idKichThuoc} 
                  onChange={e => setSpctForm(f => ({ ...f, idKichThuoc: e.target.value }))}
                >
                  <option value="">Chọn kích thước</option>
                  {kichThuocs.map(kt => <option key={kt.id} value={kt.id}>{kt.tenKichThuoc}</option>)}
                </select>
              </label>
              
              <label>Giá bán:
                <input 
                  type="number" 
                  required 
                  placeholder="Giá bán" 
                  value={spctForm.giaBan} 
                  onChange={e => setSpctForm(f => ({ ...f, giaBan: e.target.value }))} 
                />
              </label>
              
              <label>Số lượng:
                <input 
                  type="number" 
                  required 
                  placeholder="Số lượng" 
                  value={spctForm.soLuong} 
                  onChange={e => setSpctForm(f => ({ ...f, soLuong: e.target.value }))} 
                />
              </label>
              
              <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
                <button 
                  type="submit" 
                  style={{ 
                    background: "#1976d2", 
                    color: "#fff", 
                    border: "none", 
                    borderRadius: 6, 
                    padding: "8px 18px", 
                    fontWeight: 600, 
                    fontSize: 15 
                  }}
                >
                  Thêm biến thể
                </button>
                <button 
                  type="button" 
                  onClick={() => setShowAddSpctModal(false)} 
                  style={{ 
                    background: "#e53935", 
                    color: "#fff", 
                    border: "none", 
                    borderRadius: 6, 
                    padding: "8px 18px", 
                    fontWeight: 600, 
                    fontSize: 15 
                  }}
                >
                  Hủy
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal sửa biến thể */}
      {showEditSpctModal && editSpct && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h3>Sửa biến thể</h3>
            <form onSubmit={handleEditSpct} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <label>Màu sắc:
                <select
                  value={editSpct.mauSac?.id || editSpct.idMauSac || ""}
                  onChange={e => setEditSpct(f => ({
                    ...f,
                    mauSac: mauSacs.find(ms => ms.id === Number(e.target.value))
                  }))}
                  required
                >
                  <option value="">Chọn màu sắc</option>
                  {mauSacs.map(ms => (
                    <option key={ms.id} value={ms.id}>{ms.tenMauSac}</option>
                  ))}
                </select>
              </label>
              
              <label>Kích thước:
                <select
                  value={editSpct.kichThuoc?.id || editSpct.idKichThuoc || ""}
                  onChange={e => setEditSpct(f => ({
                    ...f,
                    kichThuoc: kichThuocs.find(kt => kt.id === Number(e.target.value))
                  }))}
                  required
                >
                  <option value="">Chọn kích thước</option>
                  {kichThuocs.map(kt => (
                    <option key={kt.id} value={kt.id}>{kt.tenKichThuoc}</option>
                  ))}
                </select>
              </label>
              
              <label>Giá bán:
                <input 
                  type="number" 
                  required 
                  value={editSpct.giaBan} 
                  onChange={e => setEditSpct(f => ({ ...f, giaBan: e.target.value }))} 
                />
              </label>
              
              <label>Số lượng:
                <input 
                  type="number" 
                  required 
                  value={editSpct.soLuong} 
                  onChange={e => setEditSpct(f => ({ ...f, soLuong: e.target.value }))} 
                />
              </label>
              
              <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
                <button 
                  type="submit" 
                  style={{ 
                    background: "#1976d2", 
                    color: "#fff", 
                    border: "none", 
                    borderRadius: 6, 
                    padding: "8px 18px", 
                    fontWeight: 600, 
                    fontSize: 15 
                  }}
                >
                  Lưu
                </button>
                <button 
                  type="button" 
                  onClick={() => {
                    setShowEditSpctModal(false);
                    setEditSpct(null);
                  }} 
                  style={{ 
                    background: "#e53935", 
                    color: "#fff", 
                    border: "none", 
                    borderRadius: 6, 
                    padding: "8px 18px", 
                    fontWeight: 600, 
                    fontSize: 15 
                  }}
                >
                  Hủy
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default DetailSanPhamPage; 