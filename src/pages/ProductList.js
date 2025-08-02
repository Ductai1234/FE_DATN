import React, { useEffect, useState } from 'react';
import { Row, Col, Card, Button, Select, Input, Typography, Spin, Tag, Pagination, Space, Slider } from 'antd';
import { useNavigate, useLocation } from 'react-router-dom';
import '../styles/Home.css'

const { Option } = Select;
const { Title, Text } = Typography;

// Ảnh mẫu cho từng loại sản phẩm
const categoryImages = {
  'Sneaker': 'https://images.unsplash.com/photo-1517260911205-8a3b66e655a4?auto=format&fit=crop&w=400&q=80',
  'Thể thao': 'https://images.unsplash.com/photo-1519864600265-abb23847ef2c?auto=format&fit=crop&w=400&q=80',
  'Chạy bộ': 'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=400&q=80',
  'Thời trang': 'https://images.unsplash.com/photo-1465101046530-73398c7f28ca?auto=format&fit=crop&w=400&q=80',
  'Bóng rổ': 'https://images.unsplash.com/photo-1519125323398-675f0ddb6308?auto=format&fit=crop&w=400&q=80',
  'Adidas': 'https://images.unsplash.com/photo-1512436991641-6745cdb1723f?auto=format&fit=crop&w=400&q=80',
  'Nike': 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=400&q=80',
};

// Hàm lấy ảnh sản phẩm hoặc ảnh mẫu theo loại
const getProductImage = (product) => {
  let img = product?.imanges;
  if (!img) return '/unnamed.jpg';
  if (Array.isArray(img)) img = img[0];
  if (typeof img === 'string' && img.includes(',')) img = img.split(',')[0];
  img = img.trim();
  if (!img) return '/unnamed.jpg';
  if (img.startsWith('http')) return img;
  if (img.startsWith('/')) return 'http://localhost:8080' + img;
  return 'http://localhost:8080/images/' + img;
};

function ProductList() {
  const navigate = useNavigate();
  const location = useLocation();
  // Parse query string
  const params = new URLSearchParams(location.search);
  const initialBrand = params.get('brand');
  const initialCategory = params.get('category');

  // State cho filter
  const [sizeList, setSizeList] = useState([]);
  const [brandList, setBrandList] = useState([]);
  const [categoryList, setCategoryList] = useState([]);
  const [filters, setFilters] = useState({
    size: undefined,
    brand: initialBrand || undefined,
    name: '',
    category: initialCategory || undefined
  });
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 12;
  const [priceRange, setPriceRange] = useState([null, null]);

  // Lấy dữ liệu filter từ API
  useEffect(() => {
    fetch('http://localhost:8080/api/kich-thuoc/getAll')
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) setSizeList(data);
        else if (Array.isArray(data.data)) setSizeList(data.data);
      });
    fetch('http://localhost:8080/api/thuong-hieu/getAll')
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) setBrandList(data);
        else if (Array.isArray(data.data)) setBrandList(data.data);
      });
    fetch('http://localhost:8080/api/danh-muc/getAll')
      .then(res => res.json())
      .then(data => {
        console.log('Danh mục:', data);
        if (Array.isArray(data)) setCategoryList(data);
        else if (Array.isArray(data.data)) setCategoryList(data.data);
      });
  }, []);

  // Lấy danh sách sản phẩm từ API
  useEffect(() => {
    setLoading(true);
    fetch('http://localhost:8080/api/san-pham/getAll')
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) setProducts(data);
        else if (Array.isArray(data.products)) setProducts(data.products);
        else setProducts([]);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  // Lọc sản phẩm theo filter
  const filteredProducts = products.filter(product => {
    const matchSize = !filters.size || (product.kichThuoc && (product.kichThuoc.tenKichThuoc === filters.size || product.kichThuoc.size === filters.size));
    const matchBrand = !filters.brand || (product.thuongHieu && (product.thuongHieu.tenThuongHieu === filters.brand || product.thuongHieu.brand === filters.brand));
    const matchName = !filters.name || (product.tenSanPham || product.name || '').toLowerCase().includes(filters.name.toLowerCase());
    const matchCategory = !filters.category || (product.danhMuc && (product.danhMuc.tenDanhMuc === filters.category || product.danhMuc.category === filters.category));
    const price = product.giaBan || product.price || 0;
    const matchPrice =
      (!priceRange[0] || price >= priceRange[0]) &&
      (!priceRange[1] || price <= priceRange[1]);
    return matchSize && matchBrand && matchName && matchCategory && matchPrice;
  });

  // Reset về trang 1 khi filter hoặc giá thay đổi
  useEffect(() => {
    setCurrentPage(1);
  }, [filters, priceRange]);

  // Tính toán sản phẩm hiển thị theo trang
  const startIdx = (currentPage - 1) * pageSize;
  const endIdx = startIdx + pageSize;
  const pagedProducts = filteredProducts.slice(startIdx, endIdx);

  return (
    <div style={{ padding: 24, minHeight: '100vh', background: '#f7f7f7' }}>
      <Title level={2} style={{ textAlign: 'center', marginBottom: 32 }}>Danh sách sản phẩm</Title>
      {/* Bộ lọc nằm ngang */}
      <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 32 }}>
        <Space size="middle" wrap>
          <Select
            placeholder="Chọn size"
            style={{ width: 140 }}
            allowClear
            value={filters.size}
            onChange={value => setFilters(f => ({ ...f, size: value }))}
          >
            {sizeList.map(size => (
              <Option key={size.id || size} value={size.tenKichThuoc || size.size || size}>{size.tenKichThuoc || size.size || size}</Option>
            ))}
          </Select>
          <Select
            placeholder="Thương hiệu"
            style={{ width: 160 }}
            allowClear
            value={filters.brand}
            onChange={value => setFilters(f => ({ ...f, brand: value }))}
          >
            {brandList.map(brand => (
              <Option key={brand.id || brand} value={brand.tenThuongHieu || brand.brand || brand}>{brand.tenThuongHieu || brand.brand || brand}</Option>
            ))}
          </Select>
          {/* Filter giá */}
          <div style={{ width: 240, padding: '0 8px' }}>
            <Slider
              range
              min={0}
              max={10000000}
              step={50000}
              value={priceRange}
              onChange={setPriceRange}
              tooltip={{ formatter: value => value.toLocaleString() + 'đ' }}
            />
            <div style={{ fontSize: 13, textAlign: 'center' }}>
              Giá từ: <b>{priceRange[0] ? priceRange[0].toLocaleString() : 0}đ</b> đến <b>{priceRange[1] ? priceRange[1].toLocaleString() : 'Tối đa'}đ</b>
            </div>
          </div>
          <Input
            placeholder="Tìm kiếm tên giày..."
            style={{ width: 200 }}
            value={filters.name}
            onChange={e => setFilters(f => ({ ...f, name: e.target.value }))}
          />
          <Select
            placeholder="Danh mục"
            style={{ width: 160 }}
            allowClear
            value={filters.category}
            onChange={value => setFilters(f => ({ ...f, category: value }))}
          >
            {categoryList.map(cat => (
              <Option key={cat.id} value={cat.tenDanhMuc}>{cat.tenDanhMuc}</Option>
            ))}
          </Select>
        </Space>
      </div>
      <Row gutter={16}>
        <Col span={24}>
          {loading ? (
            <div style={{ textAlign: 'center', marginTop: 80 }}><Spin size="large" /></div>
          ) : (
            <>
              <Row gutter={[24, 24]} justify="start">
                {pagedProducts.length === 0 && (
                  <Col span={24} style={{ textAlign: 'center', marginTop: 40 }}>
                    <Text type="secondary">Không có sản phẩm phù hợp.</Text>
                  </Col>
                )}
                {pagedProducts.map(product => (
                  <Col xs={24} sm={12} md={8} lg={6} key={product.id}>
                    <Card
                      hoverable
                      style={{
                        borderRadius: 16,
                        boxShadow: '0 4px 16px #e0e0e0',
                        minHeight: 420,
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        padding: 8
                      }}
                      cover={
                        <div
                          style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 220, background: '#fff', borderRadius: 12, cursor: 'pointer' }}
                          onClick={() => navigate(`/products/${product.id}`)}
                          onMouseOver={e => { e.currentTarget.style.boxShadow = '0 0 0 2px #1890ff'; }}
                          onMouseOut={e => { e.currentTarget.style.boxShadow = 'none'; }}
                        >
                          <img
                            alt={product.tenSanPham || product.name}
                            src={getProductImage(product)}
                            onError={e => { e.target.onerror = null; e.target.src = '/unnamed.jpg'; }}
                            style={{ maxHeight: 200, maxWidth: '100%', objectFit: 'contain', borderRadius: 8, cursor: 'pointer' }}
                          />
                        </div>
                      }
                    >
                      <div style={{ textAlign: 'center', marginBottom: 8 }}>
                        <Text strong style={{ fontSize: 16 }}>{product.tenSanPham || product.name}</Text>
                      </div>
                      <div style={{ textAlign: 'center', marginBottom: 8 }}>
                        <Tag color="blue" style={{ fontSize: 13, marginBottom: 4 }}>
                          {product.thuongHieu?.tenThuongHieu || product.brand || 'Thương hiệu khác'}
                        </Tag>
                      </div>
                      <div style={{ textAlign: 'center', marginBottom: 8 }}>
                        <Text strong style={{ color: '#f5222d', fontSize: 18 }}>{(product.giaBan || product.price || 0).toLocaleString()}đ</Text>
                      </div>
                      <Button type="primary" block style={{ borderRadius: 8 }} onClick={() => navigate(`/products/${product.id}`)}>
                        Xem chi tiết
                      </Button>
                    </Card>
                  </Col>
                ))}
              </Row>
              <div style={{ textAlign: 'center', marginTop: 32 }}>
                <Pagination
                  current={currentPage}
                  pageSize={pageSize}
                  total={filteredProducts.length}
                  onChange={page => setCurrentPage(page)}
                  showSizeChanger={false}
                />
              </div>
            </>
          )}
        </Col>
      </Row>
    </div>
  );
}

export default ProductList; 