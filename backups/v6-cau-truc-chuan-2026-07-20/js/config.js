/* ============================================================
   CAFE QUY HOẠCH — FILE CẤU HÌNH
   ------------------------------------------------------------
   ĐÂY LÀ FILE DUY NHẤT BẠN CẦN SỬA khi muốn thay đổi:
   số điện thoại, mã PIN, hoặc bật AI thật cho Gia An.

   Sửa xong nhớ lưu file và đẩy lên GitHub (xem README.md).
   ============================================================ */

const CQH_CONFIG = {

  /* --- Thông tin liên hệ của quán --- */
  hotline:        '0962 145 185',   // hiển thị trong khung chat
  zaloChinh:      '0962145185',     // Zalo nhận báo cáo cuối ngày (không dấu cách)
  hotlinePhu:     '0988 252 979',

  /* --- Bảng điều khiển chủ quán --- */
  // Mã PIN để mở xem báo cáo cuối ngày. ĐỔI SỐ NÀY để bảo mật.
  matKhauChuQuan: '1985',

  /* --- Giờ gửi báo cáo tổng kết hằng ngày --- */
  gioBaoCao: 20,                    // 20 = 8 giờ tối

  /* --- Kết nối AI thật (tuỳ chọn, mặc định TẮT) ---
     Để null  → Gia An dùng bộ não tích hợp sẵn, chạy được ngay,
                không cần internet, không bao giờ báo lỗi.
     Để '/.netlify/functions/giaan' → dùng AI thật (xem README.md).
     Kể cả khi bật AI thật, nếu AI gặp sự cố trang vẫn tự động
     quay về bộ não tích hợp, khách không bao giờ thấy lỗi.      */
  apiUrl: null

};
