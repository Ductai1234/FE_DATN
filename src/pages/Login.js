import React, { useState } from 'react';
import { Form, Input, Button, Typography, Divider, message, Card, Row, Col } from 'antd';
import { UserOutlined, LockOutlined, MailOutlined, FacebookOutlined, GoogleOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';

const { Title, Text } = Typography;

function Login() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [form] = Form.useForm();

  const handleLogin = async (values) => {
    setLoading(true);
    try {
      const response = await fetch('http://localhost:8080/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          email: values.email, 
          password: values.password 
        })
      });

      if (!response.ok) {
        throw new Error('Đăng nhập thất bại');
      }

      const data = await response.json();
      localStorage.setItem('user', JSON.stringify(data));
      localStorage.setItem('userId', data.id || 1);
      message.success('Đăng nhập thành công!');
      navigate('/');
    } catch (err) {
      console.error('Lỗi đăng nhập:', err);
      message.error('Email hoặc mật khẩu không đúng!');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = () => {
    message.info('Tính năng đăng nhập Google đang được phát triển!');
  };

  const handleFacebookLogin = () => {
    message.info('Tính năng đăng nhập Facebook đang được phát triển!');
  };

  return (
    <div className="login-container">
      <div className="login-box">
        <div className="login-left">
          <Title level={2} style={{ fontSize: 36, fontWeight: 700, marginBottom: 10 }}>
            ĐĂNG NHẬP
          </Title>
          <hr className="underline" />
          <Text style={{ fontSize: 16, color: '#666', marginTop: 20 }}>
            Chào mừng bạn quay trở lại! Vui lòng đăng nhập để tiếp tục.
          </Text>
        </div>
        <div className="login-right">
          <Form
            form={form}
            name="login"
            onFinish={handleLogin}
            layout="vertical"
            className="login-form"
          >
            <Form.Item
              name="email"
              rules={[
                { required: true, message: 'Vui lòng nhập email!' },
                { type: 'email', message: 'Email không hợp lệ!' }
              ]}
            >
              <Input
                prefix={<MailOutlined />}
                placeholder="Email"
                size="large"
                className="input-field"
              />
            </Form.Item>

            <Form.Item
              name="password"
              rules={[{ required: true, message: 'Vui lòng nhập mật khẩu!' }]}
            >
              <Input.Password
                prefix={<LockOutlined />}
                placeholder="Mật khẩu"
                size="large"
                className="input-field"
              />
            </Form.Item>

            <Form.Item>
              <Button
                type="primary"
                htmlType="submit"
                size="large"
                loading={loading}
                className="submit-btn"
                style={{ width: '100%' }}
              >
                ĐĂNG NHẬP
              </Button>
            </Form.Item>

            <div className="forgot-register">
              <a href="#" onClick={() => message.info('Tính năng quên mật khẩu đang được phát triển!')}>
                Quên mật khẩu?
              </a>
              <a href="/register" onClick={(e) => {
                e.preventDefault();
                message.info('Tính năng đăng ký đang được phát triển!');
              }}>
                Đăng ký
              </a>
            </div>
          </Form>

          <Divider className="separator">Hoặc</Divider>

          <div className="social-login">
            <Button
              icon={<FacebookOutlined />}
              size="large"
              className="facebook-btn"
              onClick={handleFacebookLogin}
              style={{ width: '100%', marginBottom: 10 }}
            >
              Đăng nhập bằng Facebook
            </Button>
            <Button
              icon={<GoogleOutlined />}
              size="large"
              onClick={handleGoogleLogin}
              style={{ width: '100%' }}
            >
              Đăng nhập bằng Google
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login; 