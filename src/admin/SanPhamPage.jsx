import React, { useState, useEffect } from "react";
import Swal from 'sweetalert2';
import axios from "axios";
import {
  
  Input, Switch
} from "antd";

import "../styles/AdminPanel.css";
import "../styles/SalePage.css";


const SanPhamPage = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [materials, setMaterials] = useState([]);
  const [origins, setOrigins] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [brand, setBrand] = useState("");
  const [material, setMaterial] = useState("");
  const [origin, setOrigin] = useState("");
  const [showAddModal, setShowAddModal] = useState(false);
  const [addForm, setAddForm] = useState({
    tenSanPham: "",
    idDanhMuc: "",
    idThuongHieu: "",
    idChatLieu: "",
    idXuatXu: "",
    idKhuyenMai: "",
    giaBan: "",
    giaGiamGia: "",
    trangThai: 1,
    imanges: ""
  });
  const [loading, setLoading] = useState(false);
  const [trangThai, setTrangThai] = useState("");

  // Phân trang
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(5); // Số dòng/trang mặc định là 5
  const [totalPages, setTotalPages] = useState(1);

  // Fetch sản phẩm phân trang, chỉ truyền size khi người dùng chọn lại
  const fetchProductsPage = async (pageNumber = 0, pageSize) => {
    let url = `http://localhost:8080/api/san-pham/phan-trang?page=${pageNumber}`;
    if (typeof pageSize === 'number') url += `&size=${pageSize}`;
    if (category) url += `&idDanhMuc=${category}`;
    if (brand) url += `&idThuongHieu=${brand}`;
    if (material) url += `&idChatLieu=${material}`;
    if (origin) url += `&idXuatXu=${origin}`;
    if (trangThai !== "") url += `&trangThai=${trangThai}`;
    if (search) url += `&search=${encodeURIComponent(search)}`;
    const res = await fetch(url);
    const data = await res.json();
    setProducts(data.content);
    setTotalPages(data.totalPages);
    setPage(data.number);
  };

  // Gọi lại khi page, size, filter, search thay đổi
  useEffect(() => {
    if (size === 5) {
      fetchProductsPage(page); // Không truyền size, BE mặc định size=5
    } else {
      fetchProductsPage(page, size); // Truyền size khi người dùng chọn lại
    }
    // eslint-disable-next-line
  }, [page, size, category, brand, material, origin, trangThai, search]);

  // Tạo mảng số trang
  const pageNumbers = Array.from({ length: totalPages }, (_, i) => i);

  // Sửa sản phẩm
  const [showEditModal, setShowEditModal] = useState(false);
  const [editForm, setEditForm] = useState({});
  const [editId, setEditId] = useState(null);

  // State cho sản phẩm chi tiết
  const [showChiTietModal, setShowChiTietModal] = useState(false);
  const [chiTietProduct, setChiTietProduct] = useState(null);
  const [chiTietList, setChiTietList] = useState([]);
  const [loadingChiTiet, setLoadingChiTiet] = useState(false);

  const [lastAddedProductId, setLastAddedProductId] = useState(null);
  const [mauSacs, setMauSacs] = useState([]);
  const [kichThuocs, setKichThuocs] = useState([]);
  const [spctForm, setSpctForm] = useState({
    idMauSac: "",
    idKichThuoc: "",
    giaBan: "",
    soLuong: ""
  });
  const [spctList, setSpctList] = useState([]);

  const [uploadingEditImage, setUploadingEditImage] = useState(false);

  // Thêm state cho lỗi tên sản phẩm
  const [addNameError, setAddNameError] = useState("");
  const [editNameError, setEditNameError] = useState("");

  // State cho sửa biến thể
  const [editSpct, setEditSpct] = useState(null);
  const [showEditSpctModal, setShowEditSpctModal] = useState(false);

  // Lấy danh sách sản phẩm
  // Lấy danh mục
  useEffect(() => {
    axios
      .get("http://localhost:8080/api/danh-muc/getAll")
      .then((res) => {
        console.log("Danh mục:", res.data);
        setCategories(res.data);
      })
      .catch(() => setCategories([]));
  }, []);

  // Lấy thương hiệu
  useEffect(() => {
    axios
      .get("http://localhost:8080/api/thuong-hieu/getAll")
      .then((res) => {
        console.log("Thương hiệu:", res.data);
        setBrands(res.data);
      })
      .catch(() => setBrands([]));
  }, []);

  // Lấy chất liệu
  useEffect(() => {
    axios
      .get("http://localhost:8080/api/chat-lieu/getAll")
      .then((res) => setMaterials(res.data))
      .catch(() => setMaterials([]));
  }, []);

  // Lấy xuất xứ
  useEffect(() => {
    axios
      .get("http://localhost:8080/api/xuat-xu/getAll")
      .then((res) => setOrigins(res.data))
      .catch(() => setOrigins([]));
  }, []);

  // Bỏ filteredProducts, chỉ dùng products từ API

  // Lấy màu sắc
  useEffect(() => {
    fetch("http://localhost:8080/api/mau-sac/getAll")
      .then(res => res.json())
      .then(data => setMauSacs(data))
      .catch(() => setMauSacs([]));
  }, []);
  // Lấy kích thước
  useEffect(() => {
    fetch("http://localhost:8080/api/kich-thuoc/getAllFull")
      .then(res => res.json())
      .then(data => setKichThuocs(data))
      .catch(() => setKichThuocs([]));
  }, []);
  // Lấy danh sách sản phẩm chi tiết khi có lastAddedProductId
  useEffect(() => {
    if (lastAddedProductId) {
      fetch(`http://localhost:8080/api/san-pham-chi-tiet/${lastAddedProductId}`)
        .then(res => res.json())
        .then(data => setSpctList(Array.isArray(data) ? data : [data]))
        .catch(() => setSpctList([]));
    }
  }, [lastAddedProductId]);

  // Xử lý thêm sản phẩm
  const handleAddProduct = async (e) => {
    e.preventDefault();
    setAddNameError("");
    setLoading(true);
    const data = {
      tenSanPham: addForm.tenSanPham,
      thuongHieu: {
        id: addForm.idThuongHieu,
      },
      xuatXu: {
        id: addForm.idXuatXu
      },
      khuyenMai: {
        id: addForm.idKhuyenMai
      },
      chatLieu: {
        id: addForm.idChatLieu
        
      },
      danhMuc: {
        id: addForm.idDanhMuc
      },
      imanges: Array.isArray(addForm.imanges) ? addForm.imanges.join(',') : addForm.imanges
    };
    try {
      const res = await axios.post("http://localhost:8080/api/san-pham/add", {
        ...data,
        giaBan: Number(addForm.giaBan),
        giaGiamGia: addForm.giaGiamGia ? Number(addForm.giaGiamGia) : 0,
        trangThai: Number(addForm.trangThai),
      });
      setShowAddModal(false);
      setAddForm({
        tenSanPham: "",
        idDanhMuc: "",
        idThuongHieu: "",
        idChatLieu: "",
        idXuatXu: "",
        idKhuyenMai: "",
        giaBan: "",
        giaGiamGia: "",
        trangThai: 1,
        imanges: ""
      });
      // Sau khi thêm sản phẩm, chuyển đến trang cuối cùng
      const resPage = await fetch(`http://localhost:8080/api/san-pham/phan-trang?page=0&size=${size}`);
      const dataPage = await resPage.json();
      setTotalPages(dataPage.totalPages);
      setPage(dataPage.totalPages - 1);
      Swal.fire({
        icon: 'success',
        title: 'Thêm sản phẩm thành công',
        toast: true,
        position: 'top-end',
        showConfirmButton: false,
        timer: 1500,
        width: 250
      });
      setLastAddedProductId(res.data.id || null);
    } catch (err) {
      if (err.response && err.response.data) {
        const msg = typeof err.response.data === 'string'
          ? err.response.data
          : err.response.data.message;
        setAddNameError(msg);
      } else {
        Swal.fire({
          icon: 'error',
          title: 'Thêm sản phẩm thất bại',
          text: err.message || 'Có lỗi xảy ra!',
          toast: true,
          position: 'top-end',
          showConfirmButton: false,
          timer: 1800,
          width: 250
        });
      }
    }
    setLoading(false);
  };

  const handleAddSpct = async (e) => {
    e.preventDefault();
    // Kiểm tra trùng ở FE (UX tốt hơn)
    const isDuplicate = spctList.some(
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
    // Gửi lên BE
    try {
      await axios.post(
        `http://localhost:8080/api/san-pham-chi-tiet/them/${lastAddedProductId || (spctProduct && spctProduct.id)}`,
        {
          idKichThuoc: spctForm.idKichThuoc,
          idMauSac: spctForm.idMauSac,
          soLuong: Number(spctForm.soLuong),
          giaBan: Number(spctForm.giaBan),
        }
      );
      setSpctForm({ idMauSac: '', idKichThuoc: '', giaBan: '', soLuong: '' });
      // Reload lại danh sách biến thể
      fetch(`http://localhost:8080/api/san-pham-chi-tiet/${lastAddedProductId || (spctProduct && spctProduct.id)}`)
        .then(res => res.json())
        .then(data => setSpctList(Array.isArray(data) ? data : [data]))
        .catch(() => setSpctList([]));
      Swal.fire({
        icon: 'success',
        title: 'Thêm biến thể thành công',
        toast: true,
        position: 'top-end',
        showConfirmButton: false,
        timer: 1500,
        width: 250
      });
      closeChiTietModal();
    } catch (err) {
      // Xử lý lỗi trả về từ BE (trùng biến thể hoặc lỗi khác)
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

  // Xử lý sửa sản phẩm
  const openEditModal = (product) => {
    setEditId(product.id);
    setEditForm({
      tenSanPham: product.tenSanPham || "",
      idDanhMuc: product.danhMuc?.id || "",
      idThuongHieu: product.thuongHieu?.id || "",
      idChatLieu: product.chatLieu?.id || "",
      idXuatXu: product.xuatXu?.id || "",
      idKhuyenMai: product.khuyenMai?.id || "",
      giaBan: product.giaBan || "",
      giaGiamGia: product.giaGiamGia || "",
      trangThai: product.trangThai,
      imanges: product.imanges || ""
    });
    setShowEditModal(true);
  };

  const handleEditProduct = async (e) => {
    e.preventDefault();
    setEditNameError("");
    setLoading(true);
    const data = {
      tenSanPham: editForm.tenSanPham,
      thuongHieu: { id: editForm.idThuongHieu },
      xuatXu: { id: editForm.idXuatXu },
      chatLieu: { id: editForm.idChatLieu },
      danhMuc: { id: editForm.idDanhMuc },
      giaBan: Number(editForm.giaBan),
      giaGiamGia: editForm.giaGiamGia ? Number(editForm.giaGiamGia) : 0,
      trangThai: Number(editForm.trangThai),
      imanges: editForm.imanges
    };
    if (editForm.idKhuyenMai) {
      data.khuyenMai = { id: editForm.idKhuyenMai };
    } else {
      data.khuyenMai = null;
    }
    try {
      await axios.put(`http://localhost:8080/api/san-pham/${editId}`, data);
      setShowEditModal(false);
      setEditId(null);
      setEditForm({});
      fetchProductsPage(page, size);
      Swal.fire({
        icon: 'success',
        title: 'Cập nhật thành công',
        toast: true,
        position: 'top-end',
        showConfirmButton: false,
        timer: 1500,
        width: 250
      });
    } catch (err) {
      if (err.response && err.response.data) {
        const msg = typeof err.response.data === 'string'
          ? err.response.data
          : err.response.data.message;
        setEditNameError(msg);
      } else {
        Swal.fire({
          icon: 'warning',
          title: 'Cập nhật thất bại',
          text: err.message || 'Có lỗi xảy ra!',
          toast: true,
          position: 'top-end',
          showConfirmButton: false,
          timer: 1500,
          width: 250
        });
      }
    }
    setLoading(false);
  };

  const [filterMauSac, setFilterMauSac] = useState('');
  const [filterKichThuoc, setFilterKichThuoc] = useState('');
  const [filterTrangThai, setFilterTrangThai] = useState('');

  // Hàm lấy danh sách biến thể theo filter
  const fetchChiTietList = (productId, mauSacId, kichThuocId, trangThai) => {
    const params = [];
    if (mauSacId) params.push(`mauSacId=${mauSacId}`);
    if (kichThuocId) params.push(`kichThuocId=${kichThuocId}`);
    if (trangThai !== '') params.push(`trangThai=${trangThai}`);
    const query = params.length > 0 ? `&${params.join('&')}` : '';
    setLoadingChiTiet(true);
    axios
      .get(`http://localhost:8080/api/san-pham-chi-tiet/bo-loc?sanPhamId=${productId}${query}`)
      .then((res) => setChiTietList(Array.isArray(res.data) ? res.data : [res.data]))
      .catch(() => setChiTietList([]))
      .finally(() => setLoadingChiTiet(false));
  };

  const openChiTietModal = (product) => {
    setChiTietProduct(product);
    setShowChiTietModal(true);
    fetchChiTietList(product.id, filterMauSac, filterKichThuoc, filterTrangThai);
  };
  const closeChiTietModal = () => {
    setShowChiTietModal(false);
    setChiTietProduct(null);
    setChiTietList([]);
    setFilterMauSac('');
    setFilterKichThuoc('');
    setFilterTrangThai('');
  };

  const [khuyenMais, setKhuyenMais] = useState([]);

  

  const [showSpctModal, setShowSpctModal] = useState(false);
  const [spctProduct, setSpctProduct] = useState(null); // Sản phẩm đang thêm biến thể

  const openSpctModal = (product) => {
    setSpctProduct(product);
    setShowSpctModal(true);
    setSpctForm({ idMauSac: "", idKichThuoc: "", giaBan: "", soLuong: "" });
    // Lấy danh sách biến thể
    fetch(`http://localhost:8080/api/san-pham-chi-tiet/${product.id}`)
      .then(res => res.json())
      .then(data => setSpctList(Array.isArray(data) ? data : [data]))
      .catch(() => setSpctList([]));
  };
  const closeSpctModal = () => {
    setShowSpctModal(false);
    setSpctProduct(null);
    setSpctList([]);
  };

  // Hàm upload ảnh cho form sửa
  const handleEditImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const formData = new FormData();
    formData.append('file', file);
    setUploadingEditImage(true);
    try {
      const res = await fetch('http://localhost:8080/api/upload', {
        method: 'POST',
        body: formData
      });
      const data = await res.json();
      if (data && data.fileName) {
        setEditForm(f => ({ ...f, imanges: data.fileName }));
      } else {
        alert('Upload ảnh thất bại!');
      }
    } catch (err) {
      alert('Upload ảnh thất bại!');
    }
    setUploadingEditImage(false);
  };

  const openEditSpctModal = (spct) => {
    setEditSpct({ ...spct });
    setShowEditSpctModal(true);
  };
  const closeEditSpctModal = () => {
    setEditSpct(null);
    setShowEditSpctModal(false);
  };

  const handleEditSpct = async (e) => {
    e.preventDefault();
    // Kiểm tra trùng ở FE (trừ chính biến thể đang sửa)
    const isDuplicate = spctList.some(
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
    // Gửi lên BE
    try {
      await axios.put(
        `http://localhost:8080/api/san-pham-chi-tiet/sua/${editSpct.id}`,
        {
          giaBan: editSpct.giaBan,
          soLuong: editSpct.soLuong,
          idMauSac: editSpct.mauSac?.id || editSpct.idMauSac,
          idKichThuoc: editSpct.kichThuoc?.id || editSpct.idKichThuoc,
        }
      );
      Swal.fire({
        icon: 'success',
        title: 'Cập nhật biến thể thành công',
        toast: true,
        position: 'top-end',
        showConfirmButton: false,
        timer: 1500,
        width: 250
      });
      closeEditSpctModal();
      // Reload lại danh sách chi tiết
      if (chiTietProduct) {
        fetchChiTietList(chiTietProduct.id, filterMauSac, filterKichThuoc, filterTrangThai);
      }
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

  const handleSoftDeleteProduct = async (id) => {
    try {
      const result = await Swal.fire({
        title: 'Bạn có chắc chắn muốn xóa sản phẩm này?',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Xóa',
        cancelButtonText: 'Hủy',
      });
      if (result.isConfirmed) {
        await axios.delete(`http://localhost:8080/api/san-pham/${id}`);
        Swal.fire('Thành công!', 'Sản phẩm đã được chuyển trạng thái.', 'success');
        fetchProductsPage(page, size);
      }
    } catch (error) {
      Swal.fire('Thất bại!', 'Không thể xóa sản phẩm. Vui lòng thử lại.', 'error');
    }
  };

  // Thêm lại hàm async handleMultiImageUpload cho upload nhiều ảnh
  const handleMultiImageUpload = async (e) => {
    const files = Array.from(e.target.files);
    let uploaded = [];
    for (let file of files) {
      const formData = new FormData();
      formData.append('file', file);
      setUploadingEditImage(true);
      try {
        const res = await fetch('http://localhost:8080/api/upload', {
          method: 'POST',
          body: formData
        });
        const data = await res.json();
        if (data && data.fileName) {
          uploaded.push(data.fileName);
        }
      } catch (err) {
        alert('Upload ảnh thất bại!');
      }
      setUploadingEditImage(false);
    }
    setAddForm(f => ({ ...f, imanges: uploaded }));
  };

  const handleChangeTrangThai = async (product) => {
    if (product.trangThai === 1) {
      // Đang bán -> Ngừng bán: hỏi xác nhận
      const result = await Swal.fire({
        title: 'Bạn có chắc chắn muốn ngừng bán sản phẩm này?',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Có',
        cancelButtonText: 'Không',
      });
      if (!result.isConfirmed) return;
      try {
        await axios.delete(`http://localhost:8080/api/san-pham/${product.id}`);
        fetchProductsPage(page, size);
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
        Swal.fire('Lỗi', 'Không thể cập nhật trạng thái', 'error');
      }
    } else {
      // Ngừng bán -> Đang bán: hỏi xác nhận
      const result = await Swal.fire({
        title: 'Bạn có chắc chắn muốn chuyển sang đang bán sản phẩm này?',
        icon: 'question',
        showCancelButton: true,
        confirmButtonText: 'Có',
        cancelButtonText: 'Không',
      });
      if (!result.isConfirmed) return;
      try {
        await axios.put(`http://localhost:8080/api/san-pham/khoi-phuc/${product.id}`);
        fetchProductsPage(page, size);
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
        Swal.fire('Lỗi', 'Không thể cập nhật trạng thái', 'error');
      }
    }
  };

  // Thêm lại hàm xử lý đường dẫn ảnh ở đầu component
  const getImageUrl = (img) => {
    if (!img) return '/default-image.png';
    // Nếu là mảng, lấy phần tử đầu
    if (Array.isArray(img)) img = img[0];
    // Nếu là chuỗi nhiều ảnh, lấy ảnh đầu
    if (typeof img === 'string' && img.includes(',')) img = img.split(',')[0];
    img = img.trim();
    if (!img) return '/default-image.png';
    if (img.startsWith('http')) return img;
    if (img.startsWith('/')) return 'http://localhost:8080' + img;
    return 'http://localhost:8080/images/' + img;
  };

  // Thêm hàm xử lý đổi trạng thái biến thể sản phẩm
  const handleChangeTrangThaiSpct = async (spct) => {
    // Xác nhận trước khi đổi trạng thái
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
        // Đang bán -> Ngừng bán
        await axios.put(`http://localhost:8080/api/san-pham-chi-tiet/xoa/${spct.id}`);
      } else {
        // Ngừng bán -> Đang bán
        await axios.put(`http://localhost:8080/api/san-pham-chi-tiet/khoi-phuc/${spct.id}`);
      }
      // Reload lại danh sách chi tiết
      if (chiTietProduct) {
        fetchChiTietList(chiTietProduct.id, filterMauSac, filterKichThuoc, filterTrangThai);
      }
      // Thông báo thành công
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

  return (
    
    <div
      className="banhang-container"
      style={{ flexDirection: "column", gap: 24 }}  
    >
      
      {/* Thanh công cụ */}
      <div
        style={{
          display: "flex",
          gap: 12,
          alignItems: "center",
          marginBottom: 12,
        }}
      >
        
        {/* Thay đổi layout: input tìm kiếm nằm trên, các select filter xếp dọc bên dưới */}
        {/* Đưa 2 nút sang góc trên bên phải, cùng hàng, căn phải */}
        <div style={{ display: 'flex', flexDirection: 'column', width: '100%' }}>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginBottom: 8 }}>
            <button
              style={{
                background: '#1976d2',
                color: '#fff',
                border: 'none',
                borderRadius: 4,
                padding: '8px 16px',
                fontWeight: 600,
                fontSize: 15,
                cursor: 'pointer',
              }}
              onClick={() => setShowAddModal(true)}
            >
              + Thêm sản phẩm
            </button>
          </div>
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              gap: 12,
              padding: 12,
              backgroundColor: '#f9f9f9',
              borderRadius: 8,
              boxShadow: '0 1px 4px rgba(0,0,0,0.1)',
            }}
          >
            <input
              type="text"
              placeholder="Tìm kiếm..."
              value={search}
              onChange={(e) => { setPage(0); setSearch(e.target.value); }}
              style={{
                width: 160,
                padding: '6px 8px',
                fontSize: 14,
                borderRadius: 4,
                border: '1px solid #ccc',
              }}
            />
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              style={{
                width: 140,
                padding: '6px 8px',
                fontSize: 14,
                borderRadius: 4,
                border: '1px solid #ccc',
              }}
            >
              <option value="">Danh mục</option>
              {categories.map((dm) => (
                <option key={dm.id} value={dm.id}>
                  {dm.tenDanhMuc}
                </option>
              ))}
            </select>
            <select
              value={brand}
              onChange={(e) => setBrand(e.target.value)}
              style={{
                width: 140,
                padding: '6px 8px',
                fontSize: 14,
                borderRadius: 4,
                border: '1px solid #ccc',
              }}
            >
              <option value="">Thương hiệu</option>
              {brands.map((th) => (
                <option key={th.id} value={th.id}>
                  {th.tenThuongHieu}
                </option>
              ))}
            </select>
            <select
              value={material}
              onChange={(e) => setMaterial(e.target.value)}
              style={{
                width: 140,
                padding: '6px 8px',
                fontSize: 14,
                borderRadius: 4,
                border: '1px solid #ccc',
              }}
            >
              <option value="">Chất liệu</option>
              {materials.map((cl) => (
                <option key={cl.id} value={cl.id}>
                  {cl.tenChatLieu}
                </option>
              ))}
            </select>
            <select
              value={origin}
              onChange={(e) => setOrigin(e.target.value)}
              style={{
                width: 140,
                padding: '6px 8px',
                fontSize: 14,
                borderRadius: 4,
                border: '1px solid #ccc',
              }}
            >
              <option value="">Xuất xứ</option>
              {origins.map((xx) => (
                <option key={xx.id} value={xx.id}>
                  {xx.tenXuatXu}
                </option>
              ))}
            </select>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <span><strong>Trạng thái:</strong></span>

              <label>
                <input
                  type="radio"
                  name="trangThai"
                  value=""
                  checked={trangThai === ""}
                  onChange={() => setTrangThai("")}
                /> Tất cả
              </label>
              <label>
                <input
                  type="radio"
                  name="trangThai"
                  value="1"
                  checked={trangThai === "1"}
                  onChange={() => setTrangThai("1")}
                /> Đang bán
              </label>
              <label>
                <input
                  type="radio"
                  name="trangThai"
                  value="0"
                  checked={trangThai === "0"}
                  onChange={() => setTrangThai("0")}
                /> Ngừng bán
              </label>
            </div>
          </div>

        </div>
      </div>

      {/* Modal thêm sản phẩm */}
      {showAddModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h2>Thêm sản phẩm mới</h2>
            <form
              onSubmit={handleAddProduct}
              style={{ display: "flex", flexDirection: "column", gap: 12 }}
            >
              <Input
                required
                placeholder="Tên sản phẩm"
                value={addForm.tenSanPham}
                onChange={(e) => setAddForm((f) => ({ ...f, tenSanPham: e.target.value }))}
              />
              {addNameError && <span style={{ color: 'red' }}>{addNameError}</span>}
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={handleMultiImageUpload}
                style={{ marginBottom: 8 }}
              />
              {Array.isArray(addForm.imanges) && addForm.imanges.length > 0 && (
                <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
                  {addForm.imanges.map((img, idx) => (
                    <img
                      key={idx}
                      src={`http://localhost:8080/images/${img}`}
                      alt={`Ảnh ${idx+1}`}
                      style={{ width: 60, height: 60, objectFit: 'cover', borderRadius: 6 }}
                    />
                  ))}
                </div>
              )}
              {!addForm.idDanhMuc && (
                <span style={{ color: "red" }}>Chọn danh mục!</span>
              )}
              <select
                required
                value={addForm.idDanhMuc}
                onChange={(e) =>
                  setAddForm((f) => ({
                    ...f,
                    idDanhMuc: e.target.value ? Number(e.target.value) : "",
                  }))
                }
              >
                <option value="">-- Chọn danh mục --</option>
                {categories.map((dm) => (
                  <option key={dm.id} value={dm.id}>
                    {dm.tenDanhMuc}
                  </option>
                ))}
              </select>
              <select
                required
                value={addForm.idThuongHieu}
                onChange={(e) =>
                  setAddForm((f) => ({
                    ...f,
                    idThuongHieu: e.target.value ? Number(e.target.value) : "",
                  }))
                }
              >
                <option value="">Chọn thương hiệu</option>
                {brands.map((th) => (
                  <option key={th.id} value={th.id}>
                    {th.tenThuongHieu}
                  </option>
                ))}
              </select>
              <select
                required
                value={addForm.idChatLieu}
                onChange={(e) =>
                  setAddForm((f) => ({
                    ...f,
                    idChatLieu: e.target.value ? Number(e.target.value) : "",
                  }))
                }
              >
                <option value="">Chọn chất liệu</option>
                {materials.map((cl) => (
                  <option key={cl.id} value={cl.id}>
                    {cl.tenChatLieu}
                  </option>
                ))}
              </select>
              <select
                required
                value={addForm.idXuatXu}
                onChange={(e) =>
                  setAddForm((f) => ({
                    ...f,
                    idXuatXu: e.target.value ? Number(e.target.value) : "",
                  }))
                }
              >
                <option value="">Chọn xuất xứ</option>
                {origins.map((xx) => (
                  <option key={xx.id} value={xx.id}>
                    {xx.tenXuatXu}
                  </option>
                ))}
              </select>
              
              <select
                value={addForm.trangThai}
                onChange={(e) =>
                  setAddForm((f) => ({ ...f, trangThai: e.target.value }))
                }
              >
                <option value={1}>Đang bán</option>
                <option value={0}>Ngừng bán</option>
              </select>
              <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
                <button
                  type="submit"
                  disabled={loading}
                  style={{
                    background: "#1976d2",
                    color: "#fff",
                    border: "none",
                    borderRadius: 6,
                    padding: "8px 18px",
                    fontWeight: 600,
                    fontSize: 15,
                  }}
                >
                  {loading ? "Đang lưu..." : "Lưu"}
                </button>
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  style={{
                    background: "#e53935",
                    color: "#fff",
                    border: "none",
                    borderRadius: 6,
                    padding: "8px 18px",
                    fontWeight: 600,
                    fontSize: 15,
                  }}
                >
                  Hủy
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal sửa sản phẩm */}
      {showEditModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h2>Sửa sản phẩm</h2>
            <form
              onSubmit={handleEditProduct}
              style={{ display: "flex", flexDirection: "column", gap: 12 }}
            >
              <Input
                required
                placeholder="Tên sản phẩm"
                value={editForm.tenSanPham}
                onChange={(e) => setEditForm((f) => ({ ...f, tenSanPham: e.target.value }))}
              />
              {editNameError && <span style={{ color: 'red' }}>{editNameError}</span>}
              <input
                type="file"
                accept="image/*"
                onChange={handleEditImageUpload}
                style={{ marginBottom: 8 }}
              />
              {uploadingEditImage && <span>Đang upload ảnh...</span>}
              {editForm.imanges && (
                <img
                  src={`http://localhost:8080/images/${editForm.imanges}`}
                  alt={editForm.tenSanPham}
                  style={{ width: 60, height: 60, objectFit: 'cover', borderRadius: 6, marginBottom: 8 }}
                />
              )}
              {!editForm.idDanhMuc && (
                <span style={{ color: "red" }}>Chọn danh mục!</span>
              )}
              <select
                required
                value={editForm.idDanhMuc}
                onChange={(e) =>
                  setEditForm((f) => ({
                    ...f,
                    idDanhMuc: e.target.value ? Number(e.target.value) : "",
                  }))
                }
              >
                <option value="">Chọn danh mục</option>
                {categories.map((dm) => (
                  <option key={dm.id} value={dm.id}>
                    {dm.tenDanhMuc}
                  </option>
                ))}
              </select>
              <select
                required
                value={editForm.idThuongHieu}
                onChange={(e) =>
                  setEditForm((f) => ({
                    ...f,
                    idThuongHieu: e.target.value ? Number(e.target.value) : "",
                  }))
                }
              >
                <option value="">Chọn thương hiệu</option>
                {brands.map((th) => (
                  <option key={th.id} value={th.id}>
                    {th.tenThuongHieu}
                  </option>
                ))}
              </select>
              <select
                required
                value={editForm.idChatLieu}
                onChange={(e) =>
                  setEditForm((f) => ({
                    ...f,
                    idChatLieu: e.target.value ? Number(e.target.value) : "",
                  }))
                }
              >
                <option value="">Chọn chất liệu</option>
                {materials.map((cl) => (
                  <option key={cl.id} value={cl.id}>
                    {cl.tenChatLieu}
                  </option>
                ))}
              </select>
              <select
                required
                value={editForm.idXuatXu}
                onChange={(e) =>
                  setEditForm((f) => ({
                    ...f,
                    idXuatXu: e.target.value ? Number(e.target.value) : "",
                  }))
                }
              >
                <option value="">Chọn xuất xứ</option>
                {origins.map((xx) => (
                  <option key={xx.id} value={xx.id}>
                    {xx.tenXuatXu}
                  </option>
                ))}
              </select>
              
              <select
                value={editForm.trangThai}
                onChange={(e) =>
                  setEditForm((f) => ({ ...f, trangThai: e.target.value }))
                }
              >
                <option value={1}>Đang bán</option>
                <option value={0}>Ngừng bán</option>
              </select>
              <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
                <button
                  type="submit"
                  disabled={loading}
                  style={{
                    background: "#1976d2",
                    color: "#fff",
                    border: "none",
                    borderRadius: 6,
                    padding: "8px 18px",
                    fontWeight: 600,
                    fontSize: 15,
                  }}
                >
                  {loading ? "Đang lưu..." : "Lưu"}
                </button>
                <button
                  type="button"
                  onClick={() => setShowEditModal(false)}
                  style={{
                    background: "#e53935",
                    color: "#fff",
                    border: "none",
                    borderRadius: 6,
                    padding: "8px 18px",
                    fontWeight: 600,
                    fontSize: 15,
                  }}
                >
                  Hủy
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Sau khi thêm sản phẩm chi tiết thành công, tự động đóng modal chi tiết sản phẩm (gọi closeChiTietModal). */}
      {lastAddedProductId && (
        <div style={{ position: 'relative', margin: "32px 0", padding: 16, background: "#f8f9fa", borderRadius: 8 }}>
          <button
            style={{
              position: 'absolute',
              top: 8,
              right: 8,
              background: 'transparent',
              color: '#888',
              border: 'none',
              fontSize: 24,
              fontWeight: 'bold',
              cursor: 'pointer',
              zIndex: 3
            }}
            onClick={() => setLastAddedProductId(null)}
            aria-label="Đóng"
          >×</button>
          <h3>Thêm sản phẩm chi tiết cho sản phẩm vừa tạo</h3>
          <form onSubmit={handleAddSpct} style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
            <select required value={spctForm.idMauSac} onChange={e => setSpctForm(f => ({ ...f, idMauSac: e.target.value }))}>
              <option value="">Chọn màu sắc</option>
              {mauSacs.map(ms => <option key={ms.id} value={ms.id}>{ms.tenMauSac}</option>)}
            </select>
            <select required value={spctForm.idKichThuoc} onChange={e => setSpctForm(f => ({ ...f, idKichThuoc: e.target.value }))}>
              <option value="">Chọn kích thước</option>
              {kichThuocs.map(kt => <option key={kt.id} value={kt.id}>{kt.tenKichThuoc}</option>)}
            </select>
            <input type="number" required placeholder="Giá bán" value={spctForm.giaBan} onChange={e => setSpctForm(f => ({ ...f, giaBan: e.target.value }))} />
            <input type="number" required placeholder="Số lượng" value={spctForm.soLuong} onChange={e => setSpctForm(f => ({ ...f, soLuong: e.target.value }))} />
            <button type="submit" style={{ background: "#1976d2", color: "#fff", border: "none", borderRadius: 6, padding: "8px 18px", fontWeight: 600, fontSize: 15 }}>Thêm biến thể</button>
          </form>
          <h4 style={{ marginTop: 24 }}>Danh sách sản phẩm chi tiết đã thêm</h4>
          <table className="cart-table" style={{ minWidth: 600, background: "#fff" }}>
            <thead>
              <tr>
                <th>Màu sắc</th>
                <th>Kích thước</th>
                <th>Giá bán</th>
                <th>Giá bán sau giảm</th>
                <th>Số lượng</th>
              </tr>
            </thead>
            <tbody>
              {spctList.length === 0 ? (
                <tr><td colSpan={5}>Chưa có biến thể nào</td></tr>
              ) : (
                spctList.map(ct => (
                  <tr key={ct.id}>
                    <td>{ct.mauSac?.tenMauSac || '-'}</td>
                    <td>{ct.kichThuoc?.tenKichThuoc || '-'}</td>
                    <td>{ct.giaBan?.toLocaleString() || '-'}</td>
                    <td>{ct.giaBanGiamGia ? ct.giaBanGiamGia.toLocaleString() : '-'}</td>
                    <td>{ct.soLuong ?? '-'}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Chọn số dòng/trang */}
      <div style={{ margin: '16px 0' }}>
        <label>
          Số dòng/trang:&nbsp;
          <select value={size} onChange={e => { setPage(0); setSize(Number(e.target.value)); }}>
            <option value={5}>5</option>
            <option value={10}>10</option>
            <option value={20}>20</option>
            <option value={50}>50</option>
          </select>
        </label>
      </div>

      {/* Bảng danh sách sản phẩm */}
      <div style={{ overflowX: "auto" }}>
        <table
          className="cart-table"
          style={{ minWidth: 1000, background: "#fff" }}
        >
          <thead>
            <tr>
              <th>Ảnh</th>
              <th>Tên sản phẩm</th>
              <th>Danh mục</th>
              <th>Thương hiệu</th>
              <th>Chất liệu</th>
              <th>Xuất xứ</th>
              <th>Trạng thái</th>
              <th>Hành động</th>
            </tr>
          </thead>
          <tbody>
            {products.map((product) => (
              <React.Fragment key={product.id}>
                <tr>
                  <td style={{ width: 80, height: 80, textAlign: 'center', verticalAlign: 'middle' }}>
                    <img
                      src={getImageUrl(product.imanges)}
                      alt={"Không có ảnh"}
                      style={{
                        width: 100,
                        height: 80,
                        borderRadius: 6,
                        objectFit: "cover",
                        display: "block",
                        margin: "auto",
                        background: "#f6f8fa"
                      }}
                      onError={e => {
                        if (!e.target.src.includes("placeholder.com")) {
                          e.target.src = "https://via.placeholder.com/50";
                        }
                      }}
                    />
                  </td>
                  <td>{product.tenSanPham}</td>
                  <td>{product.danhMuc?.tenDanhMuc || "-"}</td>
                  <td>{product.thuongHieu?.tenThuongHieu || "-"}</td>
                  <td>{product.chatLieu?.tenChatLieu || "-"}</td>
                  <td>{product.xuatXu?.tenXuatXu || "-"}</td>
                  <td>
                    <Switch
                      checked={product.trangThai === 1}
                      checkedChildren=""
                      unCheckedChildren=""
                      style={{ backgroundColor: product.trangThai === 1 ? '#43a047' : '#e53935' }}
                      onChange={() => handleChangeTrangThai(product)}
                    />
                  </td>
                  <td>
                    <button
                      onClick={() => openEditModal(product)}
                      style={{
                        background: "#43a047",
                        color: "#fff",
                        border: "none",
                        borderRadius: 4,
                        padding: "4px 10px",
                        marginRight: 4,
                        cursor: "pointer",
                        opacity: 0.7,
                      }}
                    >
                      Sửa
                    </button>
                    {/* <button
                      onClick={() => handleSoftDeleteProduct(product.id)}
                      style={{
                        background: "#e53935",
                        color: "#fff",
                        border: "none",
                        borderRadius: 4,
                        padding: "4px 10px",
                        marginRight: 4,
                        cursor: "pointer",
                        opacity: 0.7,
                      }}
                    >
                      Xóa
                    </button> */}
                    <button
                      onClick={() => openChiTietModal(product)}
                      style={{
                        background: "#1976d2",
                        color: "#fff",
                        border: "none",
                        borderRadius: 4,
                        padding: "4px 10px",
                        cursor: "pointer",
                        opacity: 0.7,
                      }}
                    >
                      Chi tiết
                    </button>

                  </td>
                </tr>
              </React.Fragment>
            ))}
          </tbody>
        </table>
      </div>

      {/* Nút phân trang */}
      <div style={{ marginTop: 16, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
        <button disabled={page === 0} onClick={() => setPage(page - 1)}>Trước</button>
        {pageNumbers.map(num => (
          <button
            key={num}
            style={{
              fontWeight: num === page ? 'bold' : 'normal',
              margin: '0 2px',
              background: num === page ? '#1976d2' : '#fff',
              color: num === page ? '#fff' : '#1976d2',
              border: '1px solid #1976d2',
              borderRadius: 4,
              padding: '2px 8px'
            }}
            onClick={() => setPage(num)}
          >
            {num + 1}
          </button>
        ))}
        <button disabled={page === totalPages - 1} onClick={() => setPage(page + 1)}>Sau</button>
      </div>

      {/* Modal thêm biến thể sản phẩm */}
      {showSpctModal && spctProduct && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h3>Thêm biến thể cho: {spctProduct.tenSanPham}</h3>
            <form onSubmit={handleAddSpct} style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
              <select required value={spctForm.idMauSac} onChange={e => setSpctForm(f => ({ ...f, idMauSac: e.target.value }))}>
                <option value="">Chọn màu sắc</option>
                {mauSacs.map(ms => <option key={ms.id} value={ms.id}>{ms.tenMauSac}</option>)}
              </select>
              <select required value={spctForm.idKichThuoc} onChange={e => setSpctForm(f => ({ ...f, idKichThuoc: e.target.value }))}>
                <option value="">Chọn kích thước</option>
                {kichThuocs.map(kt => <option key={kt.id} value={kt.id}>{kt.tenKichThuoc}</option>)}
              </select>
              <input type="number" required placeholder="Giá bán" value={spctForm.giaBan} onChange={e => setSpctForm(f => ({ ...f, giaBan: e.target.value }))} />
              <input type="number" required placeholder="Số lượng" value={spctForm.soLuong} onChange={e => setSpctForm(f => ({ ...f, soLuong: e.target.value }))} />
              <button type="submit" style={{ background: "#1976d2", color: "#fff", border: "none", borderRadius: 6, padding: "8px 18px", fontWeight: 600, fontSize: 15 }}>Thêm biến thể</button>
              <button type="button" onClick={closeSpctModal} style={{ background: "#e53935", color: "#fff", border: "none", borderRadius: 6, padding: "8px 18px", fontWeight: 600, fontSize: 15 }}>Đóng</button>
            </form>
            <h4 style={{ marginTop: 24 }}>Danh sách biến thể đã thêm</h4>
            <table className="cart-table" style={{ minWidth: 600, background: "#fff" }}>
              <thead>
                <tr>
                  <th>Màu sắc</th>
                  <th>Kích thước</th>
                  <th>Giá bán</th>
                  <th>Giá bán sau giảm</th>
                  <th>Số lượng</th>
                  <th>Trạng thái</th>
                </tr>
              </thead>
              <tbody>
                {spctList.length === 0 ? (
                  <tr><td colSpan={6}>Chưa có biến thể nào</td></tr>
                ) : (
                  spctList.map(ct => (
                    <tr key={ct.id}>
                      <td>{ct.mauSac?.tenMauSac || '-'}</td>
                      <td>{ct.kichThuoc?.tenKichThuoc || '-'}</td>
                      <td>{ct.giaBan?.toLocaleString() || '-'}</td>
                      <td>{ct.giaBanGiamGia ? ct.giaBanGiamGia.toLocaleString() : '-'}</td>
                      <td>{ct.soLuong ?? '-'}</td>
                      <td>
                        <span style={{ color: ct.trangThai === 1 ? '#43a047' : '#e53935', fontWeight: 600 }}>
                          {ct.trangThai === 1 ? 'Đang bán' : 'Ngừng bán'}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal chi tiết sản phẩm */}
      {showChiTietModal && chiTietProduct && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ minWidth: 950, padding: 32, position: 'relative' }}>
            
            {/* Bộ lọc biến thể */}
            <div style={{ display: 'flex', gap: 12, marginBottom: 16, alignItems: 'center' }}>
              <select value={filterMauSac} onChange={e => { setFilterMauSac(e.target.value); fetchChiTietList(chiTietProduct.id, e.target.value, filterKichThuoc, filterTrangThai); }}>
                <option value="">Tất cả màu sắc</option>
                {mauSacs.map(ms => <option key={ms.id} value={ms.id}>{ms.tenMauSac}</option>)}
              </select>
              <select value={filterKichThuoc} onChange={e => { setFilterKichThuoc(e.target.value); fetchChiTietList(chiTietProduct.id, filterMauSac, e.target.value, filterTrangThai); }}>
                <option value="">Tất cả kích thước</option>
                {kichThuocs.map(kt => <option key={kt.id} value={kt.id}>{kt.tenKichThuoc}</option>)}
              </select>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: '#f6f8fa', borderRadius: 8, padding: '4px 16px', height: 40 }}>
                <label style={{ fontWeight: 500, marginRight: 8 }}>Trạng thái:</label>
                <label style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                  <input type="radio" name="filterTrangThai" value="" checked={filterTrangThai === ''} onChange={e => { setFilterTrangThai(''); fetchChiTietList(chiTietProduct.id, filterMauSac, filterKichThuoc, ''); }} /> Tất cả
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                  <input type="radio" name="filterTrangThai" value="1" checked={filterTrangThai === '1'} onChange={e => { setFilterTrangThai('1'); fetchChiTietList(chiTietProduct.id, filterMauSac, filterKichThuoc, '1'); }} /> Đang bán
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                  <input type="radio" name="filterTrangThai" value="0" checked={filterTrangThai === '0'} onChange={e => { setFilterTrangThai('0'); fetchChiTietList(chiTietProduct.id, filterMauSac, filterKichThuoc, '0'); }} /> Ngừng bán
                </label>
              </div>
            </div>
            {/* Nhóm hai nút vào một div để tránh bị đè lên nhau */}
            <div
              style={{
                position: 'absolute',
                top: 16,
                right: 16,
                display: 'flex',
                gap: 8,
                zIndex: 2
              }}
            >
              <button
                style={{
                  background: '#ff9800',
                  color: '#fff',
                  border: 'none',
                  borderRadius: 4,
                  padding: '8px 16px',
                  fontWeight: 600,
                  fontSize: 15,
                  cursor: 'pointer'
                }}
                onClick={() => {
                  closeChiTietModal();
                  openSpctModal(chiTietProduct);
                }}
              >
                Thêm biến thể
              </button>
            </div>
            <h3>Danh sách sản phẩm chi tiết của: {chiTietProduct.tenSanPham}</h3>
            {loadingChiTiet ? (
              <div>Đang tải...</div>
            ) : (
              <table className="cart-table" style={{ minWidth: 600, background: "#fff" }}>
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
                      <td colSpan={7}>Chưa có biến thể nào</td>
                    </tr>
                  ) : (
                    chiTietList.map((ct) => (
                      <tr key={ct.id}>
                        <td>{ct.mauSac?.tenMauSac || "-"}</td>
                        <td>{ct.kichThuoc?.tenKichThuoc || "-"}</td>
                        <td>{ct.giaBan?.toLocaleString() || "-"}</td>
                        <td>{ct.giaBanGiamGia ? ct.giaBanGiamGia.toLocaleString() : '-'}</td>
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
                          <button onClick={() => openEditSpctModal(ct)} style={{ background: "#43a047", color: "#fff", border: "none", borderRadius: 4, padding: "4px 10px", cursor: "pointer", opacity: 0.8 }}>Sửa</button>
                          <button
                            onClick={async () => {
                              const result = await Swal.fire({
                                title: 'Bạn có chắc chắn muốn xóa vĩnh viễn biến thể này?',
                                icon: 'warning',
                                showCancelButton: true,
                                confirmButtonText: 'Xóa',
                                cancelButtonText: 'Hủy',
                              });
                              if (!result.isConfirmed) return;
                              try {
                                await axios.delete(`http://localhost:8080/api/san-pham-chi-tiet/${ct.id}`);
                                if (chiTietProduct) {
                                  fetchChiTietList(chiTietProduct.id, filterMauSac, filterKichThuoc, filterTrangThai);
                                }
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
                            }}
                            style={{ background: "#e53935", color: "#fff", border: "none", borderRadius: 4, padding: "4px 10px", cursor: "pointer", opacity: 0.8, marginLeft: 8 }}
                          >
                            Xóa
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            )}
            <button type="button" onClick={closeChiTietModal} style={{ background: "#e53935", color: "#fff", border: "none", borderRadius: 6, padding: "8px 18px", fontWeight: 600, fontSize: 15, marginTop: 16 }}>Đóng</button>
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
                <input type="number" required value={editSpct.giaBan} onChange={e => setEditSpct(f => ({ ...f, giaBan: e.target.value }))} />
              </label>
              <label>Số lượng:
                <input type="number" required value={editSpct.soLuong} onChange={e => setEditSpct(f => ({ ...f, soLuong: e.target.value }))} />
              </label>
              <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
                <button type="submit" style={{ background: "#1976d2", color: "#fff", border: "none", borderRadius: 6, padding: "8px 18px", fontWeight: 600, fontSize: 15 }}>Lưu</button>
                <button type="button" onClick={closeEditSpctModal} style={{ background: "#e53935", color: "#fff", border: "none", borderRadius: 6, padding: "8px 18px", fontWeight: 600, fontSize: 15 }}>Hủy</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default SanPhamPage;
