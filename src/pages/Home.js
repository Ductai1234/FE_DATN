import React from 'react';
import { Row, Col, Card, Typography, Divider, Button, Tag } from 'antd';
import { Link } from 'react-router-dom';
import HeroSection from '../components/HeroSection';
import '../styles/Home.css';

const { Title, Text } = Typography;

const featuredProducts = [
  {
    id: 1,
    name: 'Giày adidas Campus 2 Nam - Đỏ',
    brand: 'Adidas',
    price: 2190000,
    originalPrice: 2500000,
    image: 'https://via.placeholder.com/300x200?text=Adidas+Campus+Red',
    isNew: true,
    isHotSale: true,
    discountPercentage: 12,
    rating: 4.5,
  },
  {
    id: 2,
    name: 'Giày Nike Court Vision Low Nam - Đen Trắng',
    brand: 'Nike',
    price: 2290000,
    originalPrice: 2579000,
    image: 'https://via.placeholder.com/300x200?text=Nike+Court+Vision',
    isNew: true,
    isHotSale: true,
    discountPercentage: 11,
    rating: 4,
  },
  {
    id: 3,
    name: 'Giày Nike Run Defy Nam - Đen Trắng',
    brand: 'Nike',
    price: 1890000,
    originalPrice: 2000000,
    image: 'https://via.placeholder.com/300x200?text=Nike+Run+Defy',
    isNew: true,
    isHotSale: true,
    discountPercentage: 6,
    rating: 5,
  },
  {
    id: 4,
    name: 'Giày Nike Vomero 18 Nam - Trắng Xám',
    brand: 'Nike',
    price: 4190000,
    originalPrice: 4700000,
    image: 'https://via.placeholder.com/300x200?text=Nike+Vomero+White',
    isNew: true,
    isHotSale: true,
    discountPercentage: 11,
    rating: 4.5,
  },
  {
    id: 5,
    name: 'Giày Nike Vomero 18 Nữ - Đen Trắng',
    brand: 'Nike',
    price: 4190000,
    originalPrice: 4700000,
    image: 'https://via.placeholder.com/300x200?text=Nike+Vomero+Black',
    isNew: true,
    isHotSale: true,
    discountPercentage: 11,
    rating: 4,
  },
];

const newArrivals = [
  {
    id: 6,
    name: 'Giày Adidas Grand Court SE Nam - Trắng',
    brand: 'Adidas',
    price: 1390000,
    originalPrice: 2049000,
    image: 'https://via.placeholder.com/300x200?text=Adidas+Grand+Court',
    isNew: true,
    isHotSale: true,
    discountPercentage: 32,
    rating: 4,
  },
  {
    id: 7,
    name: 'Giày Adidas Forum Low Nam - Trắng',
    brand: 'Adidas',
    price: 1990000,
    originalPrice: 2359000,
    image: 'https://via.placeholder.com/300x200?text=Adidas+Forum+Low',
    isNew: true,
    isHotSale: true,
    discountPercentage: 15,
    rating: 4.5,
  },
  {
    id: 8,
    name: 'Giày Adidas Ultraboost 5.0 DNA Nữ - Hồng',
    brand: 'Adidas',
    price: 3390000,
    originalPrice: 3900000,
    image: 'https://via.placeholder.com/300x200?text=Adidas+Ultraboost+Pink',
    isNew: true,
    isExclusive: true,
    discountPercentage: 13,
    rating: 5,
  },
  {
    id: 9,
    name: "Giày Nike Air Force 1 Low '07 Nữ - Trắng",
    brand: 'Nike',
    price: 2500000,
    originalPrice: 2900000,
    image: 'https://via.placeholder.com/300x200?text=Nike+AF1+White',
    isNew: true,
    isHotSale: true,
    discountPercentage: 13,
    rating: 4,
  },
];

const onSaleProducts = [
  {
    id: 10,
    name: 'Giày Nike ZoomX Invincible Run Flyknit 3 - Đen',
    brand: 'Nike',
    price: 3500000,
    originalPrice: 4200000,
    image: 'https://via.placeholder.com/300x200?text=Nike+Invincible',
    isNew: false,
    isHotSale: true,
    discountPercentage: 16,
    rating: 4.5,
  },
  {
    id: 11,
    name: 'Giày Adidas NMD R1 Nam - Xám',
    brand: 'Adidas',
    price: 2000000,
    originalPrice: 2500000,
    image: 'https://via.placeholder.com/300x200?text=Adidas+NMD',
    isNew: false,
    isHotSale: true,
    discountPercentage: 20,
    rating: 4,
  },
];

const categories = [
  {
    name: 'Giày thể thao',
    img: 'https://example.com/sports.jpg',
  },
  {
    name: 'Giày chạy bộ',
    img: 'https://example.com/running.jpg',
  },
  {
    name: 'Giày thời trang',
    img: 'https://example.com/fashion.jpg',
  },
  {
    name: 'Giày bóng đá',
    img: 'https://example.com/football.jpg',
  },
  {
    name: 'Giày sneaker',
    img: 'https://example.com/sneaker.jpg',
  },
  {
    name: 'Giày cao gót',
    img: 'https://example.com/heels.jpg',
  },
];

function ProductCard({ product }) {
  const displayPrice = product.originalPrice ? (
    <div className="price-box">
      <Text strong className="price-sale">{product.price.toLocaleString('vi-VN')}đ</Text>
      <Text delete className="price-original">{product.originalPrice.toLocaleString('vi-VN')}đ</Text>
    </div>
  ) : (
    <Text strong className="price-sale">{product.price.toLocaleString('vi-VN')}đ</Text>
  );

  return (
    <Card
      hoverable
      className="product-card"
      cover={
        <div className="product-img-container">
          <img
            alt={product.name}
            src={product.image}
            onError={(e) => { e.target.onerror = null; e.target.src = '/unnamed.jpg'; }}
            className="product-card-img"
          />
          {product.discountPercentage && (
            <Tag color="red" className="tag-discount">-{product.discountPercentage}%</Tag>
          )}
          {product.isNew && (
            <Tag color="blue" className="tag-new">MỚI</Tag>
          )}
        </div>
      }
    >
      <div className="product-brand"><Tag color="geekblue">{product.brand}</Tag></div>
      <Title level={5} className="product-name" ellipsis={{ rows: 2 }}>{product.name}</Title>
      <div className="product-price">{displayPrice}</div>
      <Link to={`/products/${product.id}`}>
        <Button type="primary" block className="btn-detail">Xem chi tiết</Button>
      </Link>
    </Card>
  );
}

function Home() {
  return (
    <div>
      <HeroSection />
      <div className="home-wrapper">
        <Divider orientation="left"><Title level={3}>Sản phẩm nổi bật</Title></Divider>
        <Row gutter={[24, 24]}>
          {featuredProducts.slice(0, 4).map(product => (
            <Col xs={24} sm={12} md={12} lg={6} key={product.id}>
              <ProductCard product={product} />
            </Col>
          ))}
        </Row>

        <Divider orientation="left"><Title level={3}>Sản phẩm mới về</Title></Divider>
        <Row gutter={[24, 24]}>
          {newArrivals.map(product => (
            <Col xs={12} sm={8} md={6} lg={4} key={product.id}>
              <ProductCard product={product} />
            </Col>
          ))}
        </Row>

        <Divider orientation="left"><Title level={3}>Giày đang giảm giá</Title></Divider>
        <Row gutter={[24, 24]}>
          {onSaleProducts.map(product => (
            <Col xs={12} sm={8} md={6} lg={4} key={product.id}>
              <ProductCard product={product} />
            </Col>
          ))}
        </Row>

        <Divider orientation="left"><Title level={3}>Khám phá theo danh mục</Title></Divider>
        <Row gutter={[16, 16]} justify="center">
          {categories.map((category, idx) => (
            <Col key={idx} xs={12} sm={8} md={6} lg={4}>
              <Card
                hoverable
                className="category-card"
                cover={
                  <img
                    alt={category.name}
                    src={category.img}
                    onError={(e) => { e.target.onerror = null; e.target.src = '/unnamed.jpg'; }}
                  />
                }
              >
                <Card.Meta title={category.name} />
              </Card>
            </Col>
          ))}
        </Row>

        <div className="btn-view-all">
          <Link to="/products">
            <Button type="primary" size="large">Xem tất cả sản phẩm</Button>
          </Link>
        </div>
      </div>
    </div>
  );
}

export default Home;
