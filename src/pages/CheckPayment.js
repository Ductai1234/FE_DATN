import { Button, Result } from "antd";
import axios from "axios";
import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

function CheckPayment() {
  const searchParams = new URLSearchParams(useLocation().search);
  const [status, setStatus] = useState("error");
  const [title, setTitle] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    (async () => {
      try {
        const { data } = await axios.get(
          `http://localhost:8080/api/payment/vnpay-return?${searchParams.toString()}`
        );
        if (data && data.success) {
          setStatus("success");
          setTitle("Thanh toán thành công");
        } else {
          setStatus("error");
          setTitle("Thanh toán thất bại hoặc bị hủy");
        }
      } catch (error) {
        setStatus("error");
        setTitle("Có lỗi xảy ra khi xác thực thanh toán");
      }
    })();
  }, [searchParams]);

  return (
    <Result
      status={status}
      title={title}
      extra={[
        <Button key="orders" type="primary" onClick={() => navigate("/orders")}>Xem đơn hàng</Button>,
        <Button key="home" onClick={() => navigate("/")}>Về trang chủ</Button>,
      ]}
    />
  );
}

export default CheckPayment; 