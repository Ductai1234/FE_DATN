import React, { useState, useRef, useEffect } from 'react';
import { Layout, Menu, Input, Button, Badge, Dropdown } from 'antd';
import './Header.css';

import { Link, useLocation } from 'react-router-dom';
import {
  SearchOutlined,
  ShoppingCartOutlined,
  UserOutlined,
  HeartOutlined,
} from '@ant-design/icons';

const { Header: AntHeader } = Layout;

const menuItems = [
  { key: 'home', label: <Link to="/home">Trang chủ</Link> },
  { key: 'products', label: <Link to="/products">Sản phẩm</Link> },
  { key: 'blog', label: <Link to="/blog">Tin tức</Link> },
  { key: 'contact', label: <Link to="/contact">Liên hệ</Link> },
];

// Gộp tất cả vào menu user
const userMenuItems = [
  { key: 'profile', label: 'Thông tin cá nhân' },
  {
    key: 'orders',
    label: (
      <Link to="/orders" style={{ color: 'inherit', textDecoration: 'none' }}>
        Đơn hàng của tôi
      </Link>
    ),
  },
  {
    key: 'wishlist',
    label: (
      <Link to="/wishlist" style={{ color: 'inherit', textDecoration: 'none' }}>
        <HeartOutlined style={{ marginRight: 8, color: '#ff4d4f' }} />
        Sản phẩm yêu thích
      </Link>
    ),
  },
  {
    key: 'cart',
    label: (
      <Link
        to="/cart"
        style={{
          color: 'inherit',
          textDecoration: 'none',
          display: 'flex',
          alignItems: 'center',
          gap: 10,
        }}
      >
        <Badge
          count={3}
          size="small"
          offset={[0, 4]}
          style={{
            backgroundColor: '#ff6600',
            fontWeight: 600,
            fontSize: 11,
            boxShadow: '0 0 0 1px #fff',
          }}
        >
          <div className="icon-cart-wrapper">
            <ShoppingCartOutlined style={{ fontSize: 18, color: '#333' }} />
          </div>
        </Badge>
        Giỏ hàng
      </Link>
    ),
  },
  { key: 'logout', label: 'Đăng xuất' },
];

function Header() {
  const location = useLocation();
  const selectedKey = menuItems.find(item => location.pathname.startsWith('/' + item.key))?.key || 'home';

  const [showSearch, setShowSearch] = useState(false);
  const inputRef = useRef(null);

  // Auto focus khi hiện input
  useEffect(() => {
    if (showSearch && inputRef.current) {
      inputRef.current.focus();
    }
  }, [showSearch]);

  return (
    <AntHeader className="custom-header">
      <div className="header-container">
        {/* Logo */}
        <Link to="/home" className="logo-link">
          <img src="/logo.png" alt="Logo" className="header-logo" />
        </Link>

        {/* Menu chính */}
        <Menu
          mode="horizontal"
          selectedKeys={[selectedKey]}
          items={menuItems}
          className="main-menu"
        />

        {/* Hành động bên phải */}
        <div className="header-actions">
          {/* Toggle Search */}
          <div className="search-toggle">
            {showSearch ? (
              <Input
                ref={inputRef}
                placeholder="Tìm kiếm sản phẩm..."
                prefix={<SearchOutlined />}
                className="header-search-input"
                size="large"
                onBlur={() => setShowSearch(false)}
              />
            ) : (
              <Button
                type="text"
                icon={<SearchOutlined style={{ fontSize: '20px' }} />}
                onClick={() => setShowSearch(true)}
                size="large"
                className="search-toggle-btn"
              />
            )}
          </div>

          {/* Dropdown người dùng chứa trái tim + giỏ hàng */}
          <Dropdown menu={{ items: userMenuItems }} placement="bottomRight" arrow>
            <Button type="text" icon={<UserOutlined />} size="large" />
          </Dropdown>
        </div>
      </div>
    </AntHeader>
  );
}

export default Header;
