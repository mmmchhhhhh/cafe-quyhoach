/* ============================================================
   AI CHAT GIA AN — trợ lý tư vấn của Cafe Quy Hoạch
   ------------------------------------------------------------
   Gia An là MỘT CHỨC NĂNG của website Cafe Quy Hoạch.

   CÁCH HOẠT ĐỘNG:
   • Mặc định dùng "bộ não tích hợp" ngay trong file này —
     chạy được ngay, không cần internet, không bao giờ báo lỗi.
   • Nếu bật AI thật (xem js/config.js), sẽ ưu tiên gọi AI;
     AI gặp sự cố thì tự động quay về bộ não tích hợp.

   MUỐN SỬA NỘI DUNG TƯ VẤN?
   Sửa trong đối tượng CHU_DE bên dưới. Mỗi lĩnh vực gồm:
     open  — lời mở đầu, phần kiến thức Gia An chia sẻ trước
     qs    — danh sách câu hỏi khai thác (mỗi lượt hỏi 1 câu)
     close — lời chốt, tóm tắt và dặn dò trước khi xin liên hệ
   ============================================================ */


/* ---------- Trạng thái cuộc trò chuyện hiện tại ---------- */
const S = {
  name:  '',   // tên khách
  topic: '',   // lĩnh vực đang tư vấn
  step:  0,    // đang ở câu hỏi thứ mấy
  slots: {},   // các thông tin khách đã cung cấp
  phone: '',   // số điện thoại khách để lại
  asked: false,// đã xin số điện thoại chưa
  turns: 0     // số lượt khách đã nhắn
};


/* ============================================================
   NỘI DUNG TƯ VẤN THEO 9 LĨNH VỰC
   ============================================================ */
const CHU_DE = {

  /* ---------- 1. CHECK QUY HOẠCH ---------- */
  quyhoach:{
    label:'Check quy hoạch',
    open:`Việc đầu tiên nên làm trước khi xuống tiền, anh/chị làm vậy là rất cẩn thận ạ. 👏

Nói ngắn gọn thì "dính quy hoạch" có mấy dạng khác nhau, và mức độ ảnh hưởng rất khác nhau:
• <b>Dính chỉ giới đường đỏ</b> — phần đất nằm trong lộ giới mở đường, sẽ bị thu hồi khi làm đường.
• <b>Đất quy hoạch cây xanh, công cộng, trường học</b> — thường khó xây dựng, khó chuyển mục đích.
• <b>Nằm trong ranh dự án</b> — bị hạn chế giao dịch, xây dựng.
• <b>Quy hoạch treo</b> — có trong bản đồ nhưng chưa triển khai, vẫn ở được nhưng khó bán, khó vay.

Để tra được chính xác, mình cần vài thông tin trên sổ đỏ ạ.`,
    qs:[
      {k:'thua', q:`Anh/chị cho mình xin <b>số tờ – số thửa</b> và <b>địa chỉ</b> (phường/xã, quận/huyện) ghi trên sổ đỏ nhé?`},
      {k:'muc',  q:`Cảm ơn anh/chị. Thửa này anh/chị đang <b>định mua</b>, hay là <b>đất nhà mình đang ở</b> và muốn kiểm tra lại ạ?`},
      {k:'nghi', q:`Có ai nói với anh/chị là thửa này dính quy hoạch chưa, hay mình chỉ muốn kiểm tra cho chắc trước khi quyết định?`}
    ],
    close:() => `Mình ghi nhận đầy đủ rồi ạ.

Có một điều mình phải nói thật với anh/chị: <b>mình không dám khẳng định thửa này có dính hay không khi chưa tra hồ sơ gốc</b> — nói bừa là hại anh/chị. Các app tra quy hoạch trên mạng chỉ mang tính tham khảo, sai lệch ranh giới rất nhiều.

Muốn chắc chắn thì chỉ có 2 nguồn đáng tin:
• Xin <b>trích lục thông tin quy hoạch</b> tại Văn phòng đăng ký đất đai / bộ phận một cửa quận huyện — có văn bản trả lời chính thức.
• Đối chiếu bản đồ quy hoạch phân khu đã được duyệt tại phòng Quản lý đô thị.

Bên quán có chuyên gia làm việc trực tiếp với hồ sơ này hàng ngày, tra giúp anh/chị <b>miễn phí</b>.`
  },

  /* ---------- 2. TƯ VẤN LUẬT SƯ ---------- */
  luatsu:{
    label:'Tư vấn luật sư',
    open:`Mình hiểu ạ — dính đến tranh chấp đất đai thì mệt mỏi và lo lắng lắm, nhất là khi liên quan đến người thân hoặc hàng xóm. Anh/chị cứ bình tĩnh, mình cùng gỡ từng bước.

Trước hết có <b>hai mốc thời gian cực kỳ quan trọng</b> mà nhiều người để lỡ mất rồi mới đi hỏi:
• Khiếu nại quyết định hành chính (thu hồi đất, phương án bồi thường): thường <b>90 ngày</b> kể từ ngày nhận quyết định.
• Khởi kiện vụ án hành chính: thường <b>1 năm</b>.
Vậy nên anh/chị giữ nguyên bản mọi quyết định, thông báo, biên bản — đừng để mất và nhớ ghi lại ngày nhận.

Ngoài ra với tranh chấp đất đai, <b>hòa giải tại UBND cấp xã/phường là bước bắt buộc</b> trước khi kiện ra tòa.`,
    qs:[
      {k:'loai', q:`Vụ việc của anh/chị thuộc dạng nào ạ: tranh chấp <b>ranh giới/lối đi chung</b>, <b>thừa kế – di sản</b>, <b>hợp đồng đặt cọc/mua bán</b>, hay <b>khiếu nại quyết định thu hồi – bồi thường</b>?`},
      {k:'gd',   q:`Hiện vụ việc đang ở giai đoạn nào rồi ạ — mới phát sinh, đã hòa giải ở phường, hay đã có quyết định/đơn từ gì gửi đi?`},
      {k:'gt',   q:`Anh/chị đang giữ những giấy tờ nào liên quan (sổ đỏ, hợp đồng, biên bản hòa giải, quyết định...)? Cái này quyết định rất nhiều đến hướng xử lý.`}
    ],
    close:() => `Cảm ơn anh/chị đã chia sẻ. Với tình huống này, mình nói thẳng: <b>hướng xử lý đúng hay sai phụ thuộc vào chữ trong giấy tờ gốc</b>, chứ không thể tư vấn chắc chắn qua vài dòng chat được — mình không muốn anh/chị đi sai đường rồi mất quyền lợi.

Việc anh/chị nên làm ngay:
• Photo/scan toàn bộ giấy tờ, sắp theo thứ tự thời gian.
• Ghi lại mốc ngày nhận từng văn bản (để tính thời hiệu).
• Chưa ký thêm bất cứ giấy tờ gì khi chưa hỏi luật sư.

Luật sư cộng tác của quán sẽ xem hồ sơ và cho anh/chị hướng đi cụ thể — <b>buổi tư vấn đầu miễn phí</b>.`
  },

  /* ---------- 3. CÔNG CHỨNG · SANG TÊN SỔ ĐỎ ---------- */
  sangten:{
    label:'Công chứng · sang tên sổ đỏ',
    open:`Việc này quán làm thường xuyên nên anh/chị yên tâm ạ. Quy trình đầy đủ gồm <b>4 bước</b>:

<b>1.</b> Công chứng hợp đồng (mua bán / tặng cho / thừa kế) tại tổ chức công chứng <b>nơi có đất</b>.
<b>2.</b> Kê khai thuế thu nhập cá nhân và lệ phí trước bạ tại chi cục thuế.
<b>3.</b> Nộp hồ sơ đăng ký biến động tại Văn phòng đăng ký đất đai / bộ phận một cửa.
<b>4.</b> Nhận sổ đã sang tên.

Giấy tờ cần chuẩn bị: sổ đỏ bản gốc, CCCD và giấy tờ hôn nhân của cả hai bên, hợp đồng công chứng, tờ khai thuế.

Về chi phí, mình <b>không nêu con số bừa</b> vì thuế và lệ phí tính theo giá trị hợp đồng và quy định hiện hành — nói sai là anh/chị dự trù sai tiền.`,
    qs:[
      {k:'hinhthuc', q:`Trường hợp của anh/chị là <b>mua bán</b>, <b>tặng cho</b> hay <b>thừa kế</b> ạ? Vì mỗi loại thủ tục và thuế khác nhau khá nhiều.`},
      {k:'so',       q:`Sổ đỏ hiện đứng tên ai, và <b>có đang thế chấp ngân hàng</b> hay có tranh chấp gì không ạ?`},
      {k:'tt',       q:`Hai bên đã thống nhất xong giá và đặt cọc chưa, hay còn đang thương lượng ạ?`}
    ],
    close:() => `Rõ rồi ạ. Có mấy điểm mình muốn dặn trước để anh/chị không bị vướng:
• Nếu sổ <b>đang thế chấp</b>, phải giải chấp xong mới công chứng chuyển nhượng được.
• Nếu người đứng tên đã kết hôn, thường cần <b>chữ ký của cả vợ và chồng</b>.
• Hợp đồng đặt cọc nên công chứng, đừng viết tay suông — mất cọc là chuyện rất hay xảy ra.
• Tuyệt đối tránh mua bán giấy tay, đất chưa có sổ.

Bên quán hỗ trợ trọn gói từ công chứng đến khi cầm sổ mới đứng tên anh/chị, báo rõ từng khoản chi phí và thời gian trước khi làm.`
  },

  /* ---------- 4. KẾT NỐI MUA BÁN ---------- */
  ketnoi:{
    label:'Kết nối mua bán',
    open:`Rất vui được hỗ trợ anh/chị ạ. Điểm khác của quán là <b>kết nối trực tiếp người mua với người bán</b> — nhà đất trong mạng lưới đều đã được kiểm tra quy hoạch và pháp lý trước, không thổi giá, không lòng vòng qua nhiều tầng môi giới.`,
    qs:[
      {k:'vaitro',   q:`Anh/chị đang <b>cần mua</b> hay <b>muốn bán</b> ạ?`},
      {k:'ct',       q:`Anh/chị cho mình biết <b>khu vực</b> và <b>tầm giá</b> mong muốn nhé? Nếu là bán thì cho mình xin diện tích, số tầng và tình trạng sổ ạ.`},
      {k:'mucdich',  q:`Anh/chị mua để <b>ở</b> hay để <b>đầu tư</b>? Và khoảng bao lâu nữa thì anh/chị muốn chốt được ạ?`}
    ],
    close:() => `Mình nắm được rồi ạ. Mình sẽ chuyển thông tin này cho bộ phận kết nối để rà trong danh sách của quán và các mối quen.

Dặn nhỏ anh/chị mấy điều trước khi đặt cọc bất kỳ căn nào:
• Kiểm tra quy hoạch trước — quán làm miễn phí.
• Kiểm tra sổ có <b>đang thế chấp</b> hoặc <b>tranh chấp</b> không.
• Xem nhà có <b>hoàn công</b> chưa (nhà xây không phép sẽ bị trừ giá và thiệt khi thu hồi đất).
• Hợp đồng đặt cọc nên công chứng.`
  },

  /* ---------- 5. ĐỀN BÙ GIẢI PHÓNG MẶT BẰNG ---------- */
  gpmb:{
    label:'Đền bù GPMB',
    open:`Mình rất hiểu tâm trạng của anh/chị lúc này — nhà đang yên ổn tự nhiên nằm trong diện thu hồi, ai cũng lo. Mình sẽ giải thích rõ để anh/chị biết tiền đền bù của mình được tính ra sao, khỏi bị thiệt.

Tổng tiền đền bù gồm <b>5 phần</b>:
<b>1. Tiền đất</b> = Diện tích × (Giá đất theo bảng giá UBND × <b>Hệ số K</b>)
<b>2. Công trình trên đất</b> = Diện tích sàn × đơn giá xây mới × chất lượng còn lại × tình trạng pháp lý
<b>3. Hỗ trợ tái định cư / tạm cư</b> — theo nhân khẩu hợp lệ
<b>4. Cây cối, vật kiến trúc khác</b>
<b>5. Lãi chậm thanh toán</b> — nếu nhà nước trả chậm

Điều quan trọng nhất: <b>Hệ số K do UBND Thành phố quyết định riêng cho từng dự án</b>, nằm trong quyết định phê duyệt phương án bồi thường. Không ai được tự đặt ra con số này.`,
    qs:[
      {k:'duan',     q:`Nhà anh/chị thuộc dự án nào ạ (ví dụ Vành đai 1, Vành đai 2,5, đường nội đô...)? Và đã nhận được <b>thông báo thu hồi đất</b> hay <b>quyết định phê duyệt phương án bồi thường</b> chưa?`},
      {k:'dt',       q:`Anh/chị cho mình biết <b>diện tích bị thu hồi</b> khoảng bao nhiêu m², và nhà mình <b>mấy tầng</b>, <b>xây năm nào</b> ạ?`},
      {k:'phaply',   q:`Phần nhà đó <b>có giấy phép xây dựng</b> và <b>đã hoàn công vào sổ</b> chưa ạ? Đây là yếu tố ảnh hưởng lớn nhất đến tiền bồi thường công trình.`},
      {k:'thacmac',  q:`Anh/chị đang băn khoăn nhất điều gì — <b>số tiền có đúng không</b>, <b>bị trả chậm</b>, hay <b>chỗ tái định cư</b> ạ?`}
    ],
    close:() => `Cảm ơn anh/chị đã chia sẻ chi tiết. Mình tóm lại mấy điểm quan trọng cho trường hợp của anh/chị:

• Nhà <b>có phép + đã hoàn công</b> được bồi thường mức cao nhất. Nhà <b>không phép nhưng xây trước ngày có thông báo thu hồi</b> thường vẫn được <b>hỗ trợ một phần</b> — nhiều người không biết nên tự bỏ quyền lợi này. Xây <b>sau</b> thông báo thu hồi thì không được bồi thường.
• Anh/chị nên đối chiếu kỹ <b>biên bản kiểm đếm</b>: thiếu một tầng, thiếu cái sân, thiếu cây cối là mất tiền thật.
• Nếu bị <b>trả chậm</b>, anh/chị có quyền yêu cầu tính lãi chậm thanh toán.

Anh/chị có thể dùng ngay <b>công cụ Ước tính đền bù GPMB</b> trên trang này để ra con số tham khảo. Nhưng để tính đúng, chuyên gia cần xem <b>quyết định phê duyệt phương án</b> (để lấy hệ số K), <b>sổ đỏ</b> và <b>ảnh công trình</b>.`
  },

  /* ---------- 6. MUA · BÁN · ĐẦU TƯ BĐS ---------- */
  muaban:{
    label:'Mua · bán · đầu tư BĐS',
    open:`Mua nhà là việc lớn cả đời, anh/chị cẩn thận là đúng ạ. Mình sẽ giúp anh/chị nhìn rõ trước khi xuống tiền.`,
    qs:[
      {k:'mucdich', q:`Anh/chị mua để <b>ở lâu dài</b> hay để <b>đầu tư sinh lời</b> ạ? Hai hướng này cách chọn khác nhau khá nhiều.`},
      {k:'kv',      q:`Anh/chị đang nhắm <b>khu vực nào</b>, và <b>ngân sách</b> khoảng bao nhiêu ạ?`},
      {k:'tc',      q:`Tiền anh/chị đã có sẵn hay dự tính <b>vay ngân hàng</b> một phần? Nếu có vay, trang này có công cụ tính lãi để anh/chị xem trước khả năng trả nợ.`}
    ],
    close:() => `Mình ghi nhận rồi ạ. Ba điều mình luôn dặn khách trước khi đặt cọc:
• <b>Kiểm tra quy hoạch</b> thửa đất — quán tra miễn phí, đừng bỏ qua bước này.
• Kiểm tra sổ có đang <b>thế chấp</b>, <b>tranh chấp</b>, hay <b>đồng sở hữu</b> không.
• Xem nhà đã <b>hoàn công</b> chưa, và giá đang cao hay thấp so với mặt bằng khu vực.

Bên quán có cả danh sách nhà đất đã lọc pháp lý sẵn, chuyên gia sẽ tư vấn cụ thể theo đúng ngân sách của anh/chị.`
  },

  /* ---------- 7. XIN CẤP PHÉP XÂY DỰNG ---------- */
  capphep:{
    label:'Cấp phép xây dựng',
    open:`Mình hỗ trợ anh/chị ạ. Hồ sơ xin phép xây dựng cơ bản gồm: đơn đề nghị cấp phép, bản sao sổ đỏ, và bộ bản vẽ thiết kế theo quy định.

Một điều rất quan trọng mà nhiều người bỏ qua: <b>xây xong phải làm hoàn công để cập nhật vào sổ đỏ</b>. Nhà không hoàn công thì khi bán bị ép giá, khi vay ngân hàng khó định giá, và đặc biệt <b>khi bị thu hồi đất thì phần công trình có thể không được bồi thường đầy đủ</b>.`,
    qs:[
      {k:'loai', q:`Anh/chị định <b>xây mới</b>, <b>cải tạo</b> hay <b>nâng tầng</b> ạ?`},
      {k:'dd',   q:`Nhà ở địa chỉ nào (quận/huyện) và <b>diện tích đất</b> khoảng bao nhiêu m² ạ?`},
      {k:'so',   q:`Đất đã có <b>sổ đỏ</b> chưa, và có nằm trong khu vực nào bị hạn chế xây dựng không ạ?`}
    ],
    close:() => `Rõ rồi ạ. Lưu ý thêm: cải tạo mà <b>thay đổi kết cấu chịu lực</b> hoặc <b>nâng tầng</b> đều phải xin phép, không phải cứ sửa trong nhà là được tự làm. Xây sai phép bị phạt và buộc tháo dỡ thì thiệt hại rất lớn.

Chuyên gia của quán sẽ xem hiện trạng và hướng dẫn anh/chị làm hồ sơ đúng ngay từ đầu, tránh phải bổ sung nhiều lần.`
  },

  /* ---------- 8. THIẾT KẾ · SỬA CHỮA NHÀ ---------- */
  suanha:{
    label:'Thiết kế · sửa chữa nhà',
    open:`Mình rất thích những dự định kiểu này ạ 😊 Sửa nhà làm không khí gia đình khác hẳn. Để tư vấn sát nhất, mình hỏi anh/chị vài điều nhé.`,
    qs:[
      {k:'loai', q:`Anh/chị định <b>xây mới hoàn toàn</b>, <b>cải tạo lại</b>, hay <b>nâng thêm tầng</b> ạ?`},
      {k:'dt',   q:`Nhà mình <b>diện tích bao nhiêu</b>, <b>mấy tầng</b>, và xây từ khoảng năm nào rồi ạ?`},
      {k:'ns',   q:`Anh/chị dự trù <b>ngân sách</b> khoảng bao nhiêu, và mong muốn <b>phong cách</b> thế nào (hiện đại, tân cổ điển, tối giản...)?`},
      {k:'tg',   q:`Anh/chị muốn bắt đầu vào khoảng thời gian nào ạ?`}
    ],
    close:() => `Cảm ơn anh/chị. Vài điều mình muốn lưu ý trước:
• Nhà cũ trên 15–20 năm nên <b>kiểm tra kết cấu móng, cột</b> trước khi tính chuyện nâng tầng — đây là khoản dễ phát sinh chi phí nhất.
• Cải tạo thay đổi kết cấu hoặc nâng tầng <b>phải xin phép</b>.
• Nên có <b>dự toán chi tiết theo hạng mục</b> và hợp đồng rõ ràng với nhà thầu, tránh phát sinh vô tội vạ giữa chừng.
• Xong việc nhớ <b>hoàn công</b> để cập nhật vào sổ.

Bên quán có kiến trúc sư và nhà thầu quen làm nhiều năm, sẽ khảo sát và lên dự toán cụ thể cho anh/chị.`
  },

  /* ---------- 9. TÀI CHÍNH · VAY NGÂN HÀNG ---------- */
  vay:{
    label:'Vay ngân hàng',
    open:`Mình hỗ trợ anh/chị ạ. Có <b>2 cách tính lãi</b> phổ biến, khác nhau rất nhiều về tổng tiền phải trả:

• <b>Dư nợ giảm dần</b>: gốc chia đều, lãi tính trên dư nợ còn lại → tháng đầu trả nhiều, sau nhẹ dần. Tổng lãi thường thấp hơn.
• <b>Trả đều (niên kim)</b>: mỗi tháng trả một số cố định, dễ tính toán chi tiêu nhưng tổng lãi thường cao hơn.

Anh/chị có thể dùng ngay <b>công cụ Tính lãi vay</b> trên trang này — nó cho ra bảng kê từng tháng và đảm bảo tổng gốc + tổng lãi khớp tuyệt đối với tổng thanh toán.`,
    qs:[
      {k:'sotien',  q:`Anh/chị dự tính vay khoảng <b>bao nhiêu</b> và trong <b>bao nhiêu năm</b> ạ?`},
      {k:'thunhap', q:`Thu nhập hàng tháng của gia đình khoảng bao nhiêu ạ? Mình hỏi để ước lượng mức trả nợ an toàn — thường không nên vượt quá 40% thu nhập.`},
      {k:'vande',   q:`Anh/chị đang cần <b>chọn ngân hàng và phương án vay</b>, hay đang muốn <b>đối chiếu lại bảng kê ngân hàng đã gửi</b> vì thấy có gì đó chưa đúng ạ?`}
    ],
    close:() => `Rõ rồi ạ. Mình lưu ý anh/chị: nhiều bảng kê có <b>lãi suất ưu đãi năm đầu</b> rồi sau đó thả nổi theo công thức "lãi suất cơ sở + biên độ" — con số sau ưu đãi mới là con số anh/chị sống chung lâu dài, phải hỏi rõ ngay từ đầu.

Nếu bảng kê ngân hàng gửi mà <b>tổng gốc + tổng lãi không khớp tổng thanh toán</b>, anh/chị chụp lại gửi cho quán, chuyên gia đối chiếu miễn phí.`
  }
};


/* ============================================================
   NHẬN DIỆN Ý ĐỊNH CỦA KHÁCH QUA TỪ KHÓA
   ------------------------------------------------------------
   Muốn Gia An hiểu thêm cách nói khác, chỉ cần thêm từ khóa
   vào danh sách tương ứng bên dưới.
   ============================================================ */
const TU_KHOA = [
  ['quyhoach', ['quy hoạch','quyhoach','dính quy','lộ giới','chỉ giới','giải tỏa hành lang','kiểm tra đất','tra cứu']],
  ['gpmb',     ['giải phóng mặt bằng','gpmb','đền bù','bồi thường','thu hồi đất','tái định cư','hệ số k','vành đai','kiểm đếm']],
  ['luatsu',   ['luật sư','luat su','tranh chấp','kiện','khiếu nại','thừa kế','di chúc','lấn chiếm','đòi đất','hòa giải']],
  ['sangten',  ['sang tên','công chứng','sổ đỏ','sang ten','chuyển nhượng','thuế trước bạ','trước bạ','tặng cho','biến động']],
  ['ketnoi',   ['kết nối','môi giới','cần bán','cần mua','ký gửi','tìm khách','giới thiệu nhà']],
  ['vay',      ['vay','lãi suất','ngân hàng','trả góp','tín dụng','dư nợ','niên kim']],
  ['capphep',  ['cấp phép','giấy phép xây','xin phép','hoàn công','phép xây dựng']],
  ['suanha',   ['sửa nhà','sửa chữa','cải tạo','thiết kế','nâng tầng','xây nhà','kiến trúc','nội thất','dự toán']],
  ['muaban',   ['mua nhà','bán nhà','mua đất','bán đất','đầu tư','bất động sản','bđs','mua bán']]
];

/** Đoán khách đang hỏi lĩnh vực nào */
function detect(text){
  const s = text.toLowerCase();
  for(const [key, words] of TU_KHOA){
    if(words.some(w => s.includes(w))) return key;
  }
  return '';
}

/** Nhận ra tên khách trong câu ("tôi là Hùng", hoặc chỉ gõ "Hùng") */
function catchName(text){
  const s = text.trim();
  const m = s.match(/(?:tôi là|mình là|tên (?:tôi|mình) là|gọi (?:tôi|mình) là|em là|anh là|chị là)\s+([A-Za-zÀ-ỹ\s]{2,28})/i);
  if(m) return clean(m[1]);
  // Câu ngắn, chỉ toàn chữ, không chứa từ khóa lĩnh vực → coi là tên
  if(/^[A-Za-zÀ-ỹ\s]{2,24}$/.test(s) && s.split(/\s+/).length <= 4 && !detect(s)) return clean(s);
  return '';
}

/** Viết hoa chữ cái đầu mỗi từ trong tên */
function clean(name){
  return name.trim().replace(/\s+/g,' ').split(' ')
    .map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(' ');
}

/** Nhận ra số điện thoại trong câu */
function catchPhone(text){
  const m = text.replace(/[.\-\s]/g,'').match(/(0|\+84)\d{8,10}/);
  return m ? m[0] : '';
}

/** Cách xưng hô với khách */
const you = () => S.name ? ('anh/chị ' + S.name) : 'anh/chị';


/* ============================================================
   BỘ NÃO — quyết định Gia An trả lời gì
   ============================================================ */
function brain(text){
  S.turns++;
  const low = text.toLowerCase();

  /* --- Ưu tiên 1: khách vừa để lại số điện thoại --- */
  const ph = catchPhone(text);
  if(ph && !S.phone){
    S.phone = ph;
    const linhVuc = CHU_DE[S.topic] ? CHU_DE[S.topic].label : 'lĩnh vực này';
    return `Mình đã ghi lại số <b>${ph}</b> rồi ạ. Mình xác nhận lại giúp ${you()}: số này đúng chưa ạ?

Mình chuyển ngay hồ sơ sang chuyên gia phụ trách <b>${linhVuc}</b>. Chuyên gia sẽ gọi lại cho ${you()} <b>trong vòng 2 giờ</b> (nếu ngoài giờ làm việc thì đầu giờ sáng hôm sau ạ). Thông tin của ${you()} được bảo mật tuyệt đối và <b>tư vấn hoàn toàn miễn phí</b>.

Trong lúc chờ, ${you()} có thể nhắn thêm bất cứ điều gì băn khoăn, mình vẫn ở đây ạ. ☕`;
  }

  /* --- Ưu tiên 2: khách vừa cho biết tên --- */
  if(!S.name){
    const nm = catchName(text);
    if(nm){
      S.name = nm;
      const tp = detect(text) || S.topic;
      if(tp){
        S.topic = tp; S.step = 0;
        return `Dạ vâng, chào ${you()}! 😊 Rất vui được đồng hành cùng ${you()} hôm nay.\n\n` + startTopic(tp);
      }
      return `Dạ vâng, chào ${you()}! 😊 Rất vui được làm quen.

Hôm nay ${you()} đang quan tâm chuyện gì ạ — kiểm tra quy hoạch, đền bù giải phóng mặt bằng, sang tên sổ đỏ, mua bán nhà đất, hay xây sửa nhà? ${you()} cứ kể tự nhiên, mình nghe ạ.`;
    }
  }

  /* --- Khách cảm ơn / chào tạm biệt --- */
  if(/(cảm ơn|cám ơn|thanks|thank)/.test(low) && S.turns > 1){
    return `Dạ không có gì đâu ạ, ${you()} khách sáo quá! 😊 Đây là việc mình vui khi được giúp.

Có bất cứ điều gì băn khoăn về nhà đất, ${you()} cứ quay lại nhắn mình bất cứ lúc nào, hoặc ghé quán ngồi uống ly cà phê rồi trao đổi trực tiếp cho thoải mái. Hotline/Zalo của quán: <b>${CQH_CONFIG.hotline}</b>.

Chúc ${you()} mọi việc suôn sẻ ạ! ☕`;
  }

  /* --- Khách chuyển sang lĩnh vực khác --- */
  const tp = detect(text);
  if(tp && tp !== S.topic){
    S.topic = tp; S.step = 0;
    return startTopic(tp);
  }

  /* --- Đang trong luồng tư vấn: hỏi tiếp câu kế --- */
  if(S.topic && CHU_DE[S.topic]){
    const t = CHU_DE[S.topic];

    // Lưu câu trả lời của khách cho câu hỏi trước đó
    const cur = t.qs[S.step - 1];
    if(cur) S.slots[cur.k] = text;

    // Còn câu hỏi → hỏi tiếp
    if(S.step < t.qs.length){
      const q = t.qs[S.step];
      S.step++;
      return ack() + q.q;
    }

    // Hết câu hỏi → chốt tư vấn, LÚC NÀY mới xin số điện thoại
    if(!S.asked){
      S.asked = true;
      return t.close(S.slots) + `

———
Đến đây thì mình đã hiểu tương đối rõ trường hợp của ${you()} rồi ạ. Để chuyên gia xem hồ sơ cụ thể và tư vấn chính xác, ${you()} <b>để lại số điện thoại (Zalo)</b> giúp mình nhé? Chuyên gia phụ trách sẽ gọi lại trong vòng 2 giờ, hoàn toàn miễn phí và không làm phiền ${you()} ạ.`;
    }

    // Đã xin số rồi mà khách vẫn nhắn tiếp
    return `Mình vẫn nghe ${you()} đây ạ. ${you()} cứ chia sẻ thêm chi tiết, càng cụ thể mình càng tư vấn sát.

Còn nếu ${you()} muốn được hỗ trợ nhanh hơn, để lại <b>số điện thoại</b> giúp mình, hoặc nhắn thẳng Zalo <b>${CQH_CONFIG.hotline}</b> — chuyên gia của quán trực từ 8h đến 21h hàng ngày ạ.`;
  }

  /* --- Khách chào hỏi --- */
  if(/(chào|xin chào|hello|hi|alo)/.test(low) && S.turns <= 2){
    return `Dạ em chào ${you()} ạ! 😊 Mình là Gia An.

${you()} cho mình xin cái tên để tiện xưng hô nhé? Và hôm nay điều gì đang khiến ${you()} bận tâm — chuyện quy hoạch, đền bù, sổ đỏ hay xây sửa nhà ạ?`;
  }

  /* --- Chưa rõ khách hỏi gì → gợi ý các lĩnh vực --- */
  return `Mình chưa nắm rõ ý ${you()} lắm, ${you()} nói rõ thêm giúp mình được không ạ?

Bên quán đang hỗ trợ những việc này, ${you()} thấy gần với trường hợp của mình nhất là mục nào ạ:
🗺️ Kiểm tra thửa đất có dính quy hoạch không
📐 Tính tiền đền bù giải phóng mặt bằng
⚖️ Tranh chấp, thừa kế, khiếu nại — cần luật sư
📜 Công chứng, sang tên sổ đỏ
🤝 Kết nối mua bán nhà đất
🛠️ Xin phép xây dựng, thiết kế – sửa chữa nhà
💰 Vay ngân hàng

${you()} cứ kể tự nhiên như đang ngồi nói chuyện ở quán vậy ạ. ☕`;
}

/** Bắt đầu một lĩnh vực tư vấn: chia sẻ kiến thức rồi hỏi câu đầu tiên */
function startTopic(key){
  const t = CHU_DE[key];
  S.step = 1; S.slots = {}; S.asked = false;
  return t.open + `\n\n${t.qs[0].q}`;
}

/** Lời đáp từ ngắn cho tự nhiên, tránh giống bảng khảo sát */
const ACKS = ['Dạ, mình ghi nhận rồi ạ. ', 'CAM_ON', 'Mình hiểu rồi ạ. ', 'Vâng ạ. '];
function ack(){
  const a = ACKS[Math.floor(Math.random() * ACKS.length)];
  return a === 'CAM_ON' ? `Cảm ơn ${you()} đã chia sẻ. ` : a;
}


/* ============================================================
   KHUNG CHAT — hiển thị và gửi tin nhắn
   ============================================================ */
const gaMessages = document.getElementById('gaMessages');
const gaInput    = document.getElementById('gaInput');
const gaSendBtn  = document.getElementById('gaSend');

// Lịch sử hội thoại (dùng cho AI thật và cho báo cáo cuối ngày)
let gaHistory = [];

/** Thêm một bong bóng tin nhắn vào khung chat */
function addMsg(role, html){
  const d = document.createElement('div');
  d.className = 'msg ' + (role === 'user' ? 'user' : 'ga');
  // Tin nhắn khách dùng textContent để an toàn, tin của Gia An cho phép thẻ <b>
  if(role === 'user') d.textContent = html; else d.innerHTML = html;
  gaMessages.appendChild(d);
  gaMessages.scrollTop = gaMessages.scrollHeight;
  return d;
}

/* --- Lời chào mở đầu --- */
const GREET = `Xin chào! 👋 Mình là <b>Gia An</b> — trợ lý tư vấn của Cafe Quy Hoạch.

Chuyện nhà đất vốn nhiều thứ rối: tra quy hoạch, đền bù giải phóng mặt bằng, sang tên sổ đỏ, tranh chấp cần luật sư, hay xây sửa nhà... Anh/chị cứ kể tự nhiên như ngồi nói chuyện ở quán, mình nghe và gỡ dần từng việc ạ. ☕

Mình có thể gọi anh/chị là gì cho thân mật ạ?`;

addMsg('ga', GREET);
gaHistory.push({ role:'assistant', content: GREET.replace(/<[^>]+>/g,'') });

/**
 * Sinh câu trả lời cho khách.
 * Ưu tiên AI thật nếu đã bật; lỗi thì tự động dùng bộ não tích hợp.
 */
async function respond(text){
  const typing = addMsg('ga', 'Gia An đang soạn câu trả lời…');
  typing.classList.add('typing');
  gaSendBtn.disabled = true;

  let reply = '';

  // Thử gọi AI thật (nếu đã cấu hình trong js/config.js)
  if(CQH_CONFIG.apiUrl){
    try{
      const res = await fetch(CQH_CONFIG.apiUrl, {
        method:'POST',
        headers:{ 'Content-Type':'application/json' },
        body: JSON.stringify({ messages: gaHistory })
      });
      const data = await res.json();
      reply = (data.content || []).map(b => b.type === 'text' ? b.text : '').join('\n').trim();
    }catch(e){
      reply = '';   // lỗi thì bỏ qua, dùng bộ não tích hợp bên dưới
    }
  }

  // Bộ não tích hợp — LUÔN có câu trả lời, không bao giờ để khách chờ vô ích
  if(!reply) reply = brain(text);

  // Chờ một nhịp ngắn cho tự nhiên như người đang gõ
  await new Promise(r => setTimeout(r, 420 + Math.random() * 380));

  typing.remove();
  addMsg('ga', reply);
  gaHistory.push({ role:'assistant', content: reply.replace(/<[^>]+>/g,'') });
  logTurn('assistant', reply.replace(/<[^>]+>/g,''));

  gaSendBtn.disabled = false;
  gaInput.focus();
}

/** Gửi tin nhắn khách vừa gõ */
function sendMsg(){
  const t = gaInput.value.trim();
  if(!t) return;
  gaInput.value = '';
  addMsg('user', t);
  gaHistory.push({ role:'user', content:t });
  logTurn('user', t);
  respond(t);
}

// Nhấn Enter để gửi (Shift+Enter để xuống dòng)
gaInput.addEventListener('keydown', e => {
  if(e.key === 'Enter' && !e.shiftKey){ e.preventDefault(); sendMsg(); }
});

/** Bấm nút gợi ý chủ đề nhanh */
function quickAsk(t){
  addMsg('user', t);
  gaHistory.push({ role:'user', content:t });
  logTurn('user', t);
  respond(t);
}

/** Cuộn tới khung chat, có thể kèm câu hỏi sẵn */
function openGiaAn(preset){
  document.getElementById('gia-an').scrollIntoView({ behavior:'smooth' });
  setTimeout(() => { preset ? quickAsk(preset) : gaInput.focus(); }, 500);
}
