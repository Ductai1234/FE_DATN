# Trang Thống Kê - StatisticsPage.jsx

## Tổng Quan
Trang thống kê được tích hợp với 4 API backend có sẵn để hiển thị các chỉ số quan trọng của hệ thống bán hàng.

## API Endpoints Được Sử Dụng

### 1. Doanh Thu Hôm Nay
- **Endpoint**: `GET /api/thong-ke/today-revenue`
- **Mô tả**: Lấy doanh thu của ngày hiện tại
- **Response**: `Double` - Tổng doanh thu hôm nay

### 2. Doanh Thu Theo Tháng/Năm
- **Endpoint**: `GET /api/thong-ke/revenue?month={month}&year={year}`
- **Mô tả**: Lấy doanh thu theo tháng và năm cụ thể
- **Parameters**:
  - `month`: Tháng (1-12)
  - `year`: Năm
- **Response**: `Double` - Tổng doanh thu tháng

### 3. Tổng Sản Phẩm Đã Bán
- **Endpoint**: `GET /api/thong-ke/products-sold`
- **Mô tả**: Lấy tổng số lượng sản phẩm đã bán
- **Response**: `Long` - Tổng số lượng sản phẩm

### 4. Sản Phẩm Bán Chạy
- **Endpoint**: `GET /api/thong-ke/best-sellers?type={type}`
- **Mô tả**: Lấy danh sách sản phẩm bán chạy nhất
- **Parameters**:
  - `type`: Loại thời gian ("day", "week", "month", "year")
- **Response**: `List<BestSellerProductDTO>`

## Các Tính Năng

### 1. Thống Kê Tổng Quan
- Doanh thu theo thời gian (ngày/tuần/tháng)
- Doanh thu hôm nay
- Tổng sản phẩm đã bán

### 2. Biểu Đồ Trực Quan
- Biểu đồ doanh thu theo tháng
- Biểu đồ sản phẩm bán chạy
- Sử dụng component `SimpleChart` tự tạo

### 3. Bảng Sản Phẩm Bán Chạy
- Hiển thị top sản phẩm bán chạy
- Có thể sắp xếp theo số lượng
- Hiển thị tỷ lệ phần trăm

### 4. Tính Năng Bổ Sung
- Nút làm mới dữ liệu
- Hiển thị thông tin hệ thống
- Hướng dẫn sử dụng

## Cấu Trúc Dữ Liệu

### BestSellerProductDTO
```java
public class BestSellerProductDTO {
    private Long id;
    private String tenSanPham;
    private String tenThuongHieu;
    private Long soLuongBan;
}
```

### State Management
```javascript
const [statistics, setStatistics] = useState({
  todayRevenue: 0,
  monthlyRevenue: 0,
  totalProductsSold: 0,
  bestSellers: []
});
```

## Hướng Dẫn Sử Dụng

1. **Chọn Khoảng Thời Gian**: Sử dụng dropdown để chọn thống kê theo ngày/tuần/tháng
2. **Làm Mới Dữ Liệu**: Nhấn nút "Làm Mới" để cập nhật dữ liệu từ backend
3. **Xem Biểu Đồ**: Cuộn xuống để xem các biểu đồ trực quan
4. **Sắp Xếp Bảng**: Click vào header cột để sắp xếp bảng sản phẩm bán chạy

## Lưu Ý

- Đảm bảo backend đang chạy trên port 8080
- Các API phải trả về dữ liệu đúng format
- Trang sẽ hiển thị loading khi đang tải dữ liệu
- Có xử lý lỗi và hiển thị thông báo khi API fail

## Tùy Chỉnh

Để thêm API mới:
1. Thêm endpoint vào backend
2. Cập nhật function `fetchStatistics()` trong StatisticsPage.jsx
3. Thêm state mới nếu cần
4. Cập nhật giao diện để hiển thị dữ liệu mới 