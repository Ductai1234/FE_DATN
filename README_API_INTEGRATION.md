# Hướng Dẫn Tích Hợp API Khuyến Mãi

## 📋 **Tổng Quan**

Hệ thống quản lý khuyến mãi đã được tích hợp với Backend API để đảm bảo:
- Sản phẩm chỉ được áp dụng 1 khuyến mãi tại một thời điểm
- Tự động cập nhật trạng thái khuyến mãi
- Kiểm tra điều kiện thời gian trước khi áp dụng

## 🔧 **API Endpoints**

### **1. Lấy danh sách khuyến mãi**
```
GET /api/khuyenmai
```
- **Mô tả**: Lấy tất cả khuyến mãi với trạng thái cập nhật
- **Response**: `List<KhuyenMaiDTO>`

### **2. Lấy thông tin khuyến mãi theo ID**
```
GET /api/khuyenmai/{id}
```
- **Mô tả**: Lấy thông tin chi tiết một khuyến mãi
- **Response**: `KhuyenMaiDTO`

### **3. Lấy sản phẩm có thể áp dụng khuyến mãi**
```
GET /api/san-pham-chi-tiet/available-for-promotion/{khuyenMaiId}
```
- **Mô tả**: Lấy danh sách sản phẩm chưa áp dụng khuyến mãi hoặc đang áp dụng khuyến mãi này
- **Response**: `List<SanPhamChiTiet>`

### **4. Áp dụng khuyến mãi**
```
POST /api/khuyen-mai/ap-dung/{khuyenMaiId}
Body: List<Integer> productIds
```
- **Mô tả**: Áp dụng khuyến mãi cho danh sách sản phẩm
- **Validation**: 
  - Kiểm tra khuyến mãi tồn tại
  - Kiểm tra thời gian hoạt động
  - Kiểm tra sản phẩm chưa được áp dụng khuyến mãi khác

### **5. Bỏ áp dụng khuyến mãi**
```
POST /api/khuyen-mai/{khuyenMaiId}/bo-ap-dung
Body: List<Integer> productIds
```
- **Mô tả**: Bỏ áp dụng khuyến mãi khỏi danh sách sản phẩm
- **Tự động**: Cập nhật trạng thái khuyến mãi nếu không còn sản phẩm nào áp dụng

## 🎯 **Logic Hoạt Động**

### **Trang KhuyenMaiPage:**
1. **Hiển thị trạng thái**: Dựa trên thời gian và trạng thái khuyến mãi
2. **Disable button**: Nút "Áp dụng cho sản phẩm" bị disable khi khuyến mãi không trong thời gian hoạt động
3. **Thông báo**: Hiển thị lý do tại sao không thể áp dụng

### **Trang ApDungKhuyenMaiPage:**
1. **Lấy sản phẩm**: Chỉ hiển thị sản phẩm có thể áp dụng khuyến mãi
2. **Tự động tích**: Sản phẩm đã áp dụng khuyến mãi này sẽ được tích sẵn
3. **Áp dụng**: Gọi API để áp dụng khuyến mãi
4. **Bỏ áp dụng**: Có thể bỏ áp dụng khuyến mãi khỏi tất cả sản phẩm

## ✅ **Tính Năng Đã Tích Hợp**

### **Frontend:**
- ✅ Kiểm tra điều kiện thời gian trước khi áp dụng
- ✅ Disable button khi không đủ điều kiện
- ✅ Hiển thị thông báo lý do không thể áp dụng
- ✅ Tự động tích sản phẩm đã áp dụng
- ✅ Chức năng bỏ áp dụng khuyến mãi
- ✅ Error handling với thông báo chi tiết

### **Backend:**
- ✅ API lấy sản phẩm có thể áp dụng
- ✅ Validation khi áp dụng khuyến mãi
- ✅ Tự động cập nhật trạng thái khuyến mãi
- ✅ API bỏ áp dụng khuyến mãi
- ✅ Scheduled task cập nhật trạng thái khuyến mãi

## 🚀 **Cách Sử Dụng**

### **1. Áp dụng khuyến mãi:**
1. Vào trang "Khuyến Mãi"
2. Click "Áp dụng cho sản phẩm" (chỉ enable khi khuyến mãi trong thời gian hoạt động)
3. Chọn sản phẩm muốn áp dụng
4. Click "Áp Dụng Khuyến Mãi"

### **2. Bỏ áp dụng khuyến mãi:**
1. Vào trang áp dụng khuyến mãi
2. Click "Bỏ Áp Dụng" để bỏ khuyến mãi khỏi tất cả sản phẩm
3. Hoặc bỏ tích từng sản phẩm và click "Áp Dụng Khuyến Mãi"

### **3. Kiểm tra trạng thái:**
- **Chưa bắt đầu**: Màu cam, button disable
- **Đang hoạt động**: Màu xanh, button enable
- **Đã hết hạn**: Màu đỏ, button disable
- **Đã áp dụng sản phẩm**: Trạng thái "Đã áp dụng sản phẩm"

## 🔍 **Lưu Ý Quan Trọng**

1. **Sản phẩm chỉ áp dụng 1 khuyến mãi**: Hệ thống tự động ngăn chặn xung đột
2. **Tự động cập nhật trạng thái**: Khuyến mãi tự động tắt khi hết hạn
3. **Validation đầy đủ**: Kiểm tra điều kiện trước khi áp dụng
4. **Error handling**: Thông báo lỗi chi tiết cho người dùng

## 🐛 **Troubleshooting**

### **Lỗi thường gặp:**
1. **"Sản phẩm đã được áp dụng khuyến mãi khác"**: Sản phẩm đã được áp dụng khuyến mãi khác
2. **"Khuyến mãi không trong thời gian hoạt động"**: Khuyến mãi chưa bắt đầu hoặc đã hết hạn
3. **"Không thể tải danh sách sản phẩm"**: Lỗi kết nối API

### **Giải pháp:**
1. Kiểm tra thời gian khuyến mãi
2. Bỏ áp dụng khuyến mãi khác trước
3. Kiểm tra kết nối backend 