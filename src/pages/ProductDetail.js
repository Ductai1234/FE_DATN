import React, { useEffect, useState } from "react";
import {
  Row,
  Col,
  Image,
  Button,
  InputNumber,
  Typography,
  Tag,
  message,
  Modal,
} from "antd";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
const { Title, Paragraph, Text } = Typography;

function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [variants, setVariants] = useState([]); // danh sách biến thể từ API
  const [colorList, setColorList] = useState([]); // lấy từ API màu sắc
  const [sizeList, setSizeList] = useState([]); // lấy từ API kích thước
  const [selectedColor, setSelectedColor] = useState();
  const [selectedSize, setSelectedSize] = useState();
  const [quantity, setQuantity] = useState(1);
  const [currentVariant, setCurrentVariant] = useState(null);
  const userId = localStorage.getItem("userId");

  // Lấy chi tiết sản phẩm và biến thể từ API
  useEffect(() => {
    fetch(`http://localhost:8080/api/san-pham-chi-tiet/getAll?idSanPham=${id}`)
      .then((res) => res.json())
      .then((data) => {
        setVariants(data);
        console.log("Variants:", data);
        setProduct(data[0]?.sanPham || null);
      })
      .catch(() => message.error("Không lấy được thông tin sản phẩm!"));
  }, [id]);

  // Lấy danh sách màu từ API
  useEffect(() => {
    fetch("http://localhost:8080/api/mau-sac/getAll")
      .then((res) => res.json())
      .then((data) =>
        setColorList(Array.isArray(data) ? data : data.data || [])
      );
    fetch("http://localhost:8080/api/kich-thuoc/getAll")
      .then((res) => res.json())
      .then((data) =>
        setSizeList(Array.isArray(data) ? data : data.data || [])
      );
  }, []);

  // Xác định biến thể hiện tại dựa trên các lựa chọn
  useEffect(() => {
    const found = variants.find(
      (v) => v.mauSac === selectedColor && v.kichThuoc === selectedSize
    );
    setCurrentVariant(found || null);
    console.log("Current Variant:", selectedColor, selectedSize, found);
    setQuantity(1); // reset số lượng khi đổi biến thể
  }, [selectedColor, selectedSize, variants]);

  // Lấy số lượng còn lại của biến thể hiện tại
  const stock = currentVariant?.soLuong || 0;

  // Xử lý khi bấm nút mua/thêm giỏ hàng
  const handleBuy = () => {
    if (stock === 0) {
      message.warning("Sản phẩm đã hết hàng");
      return;
    }
    // Chuyển sang trang thanh toán với sản phẩm hiện tại
    const payProduct = {
      key: currentVariant?.id || product?.id || id,
      id: currentVariant?.id || product?.id || id,
      name: product?.tenSanPham || product?.name,
      price: currentVariant?.giaBan || product?.giaBan || product?.price || 0,
      quantity,
      image:
        product?.hinhAnh || product?.img || product?.image || "/unnamed.jpg",
      color: selectedColor,
      size: selectedSize,
    };
    navigate("/payment", {
      state: {
        cart: [payProduct],
        total: payProduct.price * payProduct.quantity,
      },
    });
  };

  const handleAddToCart = async () => {
    if (stock === 0) {
      Modal.warning({
        title: "Thông báo",
        content: "Sản phẩm đã hết hàng",
      });
      return;
    }

    console.log(1);
    
    Modal.confirm({
      title: "Xác nhận",
      content: "Bạn có chắc muốn thêm sản phẩm này vào giỏ hàng không?",
      okText: "Đồng ý",
      cancelText: "Hủy",
      onOk: () => {
        console.log(2); // ✅ Sẽ chạy
        return axios
          .post("http://localhost:8080/api/gio-hang-chi-tiet/them", {
            idKhachHang: 1,
            idSanPhamChiTiet: currentVariant?.id,
            soLuong: quantity,
          })
          .then(() => {
            Modal.success({
              title: "Thành công",
              content: "Đã thêm vào giỏ hàng!",
            });
          })
          .catch(() => {
            Modal.error({
              title: "Thất bại",
              content: "Thêm vào giỏ hàng thất bại!",
            });
          });
      },
    });
  };

return (
  <div style={{ padding: 24 }}>
    <Row gutter={32}>
      <Col span={10}>
          <Image
            src={
              product?.hinhAnh ||
              product?.img ||
              product?.image ||
              "/unnamed.jpg"
            }
            alt={product?.tenSanPham || product?.name}
            onError={(e) => {
              e.target.onerror = null;
              e.target.src = "/unnamed.jpg";
            }}
          />
      </Col>
      <Col span={14}>
          <Title level={2}>{product?.tenSanPham || product?.name}</Title>
          <div style={{ marginBottom: 8 }}>
            <Text strong style={{ color: "#f5222d", fontSize: 22 }}>
              Giá:{" "}
              {(
                currentVariant?.giaBan ||
                product?.giaBan ||
                product?.price ||
                0
              ).toLocaleString()}
              đ
            </Text>
          </div>
          <div style={{ marginBottom: 8 }}>
            <Tag color="blue">
              Loại:{" "}
              {currentVariant?.danhMuc?.tenDanhMuc ||
                product?.danhMuc?.tenDanhMuc ||
                "---"}
            </Tag>
          </div>
          <div style={{ marginBottom: 8 }}>
            <Tag color={stock > 0 ? "green" : "red"}>
              {selectedColor && selectedSize
                ? stock > 0
                  ? `Tình trạng: Màu ${selectedColor}, Size ${selectedSize} còn ${stock} sản phẩm`
                  : `Tình trạng: Màu ${selectedColor}, Size ${selectedSize} đã hết hàng`
                : "Vui lòng chọn đủ màu và size"}
            </Tag>
          </div>
          <Paragraph>{product?.moTa || product?.description}</Paragraph>
          <div style={{ margin: "16px 0" }}>
            <div style={{ marginBottom: 8 }}>
          <span>Chọn màu: </span>
              {colorList.map((color) => (
                <Button
                  key={color.id}
                  type={
                    selectedColor === color.tenMauSac ? "primary" : "default"
                  }
                  style={{
                    marginRight: 8,
                    background:
                      color.tenMauSac &&
                      color.tenMauSac.toLowerCase() !== "trắng"
                        ? color.tenMauSac
                        : undefined,
                    color:
                      color.tenMauSac &&
                      ["đen", "black"].includes(color.tenMauSac.toLowerCase())
                        ? "#fff"
                        : "#222",
                    border:
                      selectedColor === color.tenMauSac
                        ? "2px solid #1890ff"
                        : undefined,
                  }}
                  onClick={() => {
                    setSelectedColor(color.tenMauSac);
                    setTimeout(() => {
                      if (!selectedSize) {
                        message.info("Vui lòng chọn đủ size!");
                      }
                    }, 0);
                  }}
                >
                  {color.tenMauSac}
                </Button>
              ))}
            </div>
            <div style={{ marginBottom: 8 }}>
          <span>Chọn size: </span>
              {sizeList.map((size) => (
                <Button
                  key={size.id}
                  type={
                    selectedSize === size.tenKichThuoc ? "primary" : "default"
                  }
                  style={{
                    marginRight: 8,
                    border:
                      selectedSize === size.tenKichThuoc
                        ? "2px solid #1890ff"
                        : undefined,
                  }}
                  onClick={() => setSelectedSize(size.tenKichThuoc)}
                >
                  {size.tenKichThuoc}
                </Button>
              ))}
            </div>
            <div style={{ marginBottom: 8 }}>
          <span>Số lượng: </span>
              <InputNumber
                min={1}
                max={stock}
                value={quantity}
                onChange={setQuantity}
                style={{ width: 80, marginLeft: 8 }}
              />
            </div>
            <div style={{ marginTop: 16, display: "flex", gap: 12 }}>
              <Button type="primary" size="large" onClick={handleBuy}>
                Mua ngay
              </Button>
              <Button size="large" onClick={handleAddToCart}>
                Thêm vào giỏ hàng
              </Button>
            </div>
        </div>
      </Col>
    </Row>
  </div>
);
}

export default ProductDetail; 
