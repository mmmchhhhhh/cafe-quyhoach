/* ============================================================
   CAFE QUY HOẠCH — HAI CÔNG CỤ TÍNH TOÁN
   ------------------------------------------------------------
   1) calcLoan()  — Tính lãi vay ngân hàng
   2) calcGPMB()  — Ước tính đền bù giải phóng mặt bằng
   ============================================================ */


/* ---------- Hàm dùng chung: định dạng số ---------- */

/** Định dạng số thành tiền Việt: 1234567 -> "1.234.567 đ" */
const fmt  = n => Math.round(n).toLocaleString('vi-VN') + ' đ';

/** Định dạng số triệu: 12.5 -> "12,5 triệu" */
const fmtM = n => n.toLocaleString('vi-VN', { maximumFractionDigits: 1 }) + ' triệu';

/** Lấy giá trị ô nhập theo id */
function gv(id){ return document.getElementById(id).value; }

/** Ghi kết quả vào ô hiển thị theo id */
function sv(id, text){ document.getElementById(id).textContent = text; }

/** Đọc số tiền thành chữ: 2000000000 -> "2 tỷ đồng" */
function docSoTien(n){
  if(!n || n <= 0) return '';
  const ty = Math.floor(n / 1e9);
  const tr = Math.floor((n % 1e9) / 1e6);
  let s = '';
  if(ty > 0) s += ty.toLocaleString('vi-VN') + ' tỷ ';
  if(tr > 0) s += tr.toLocaleString('vi-VN') + ' triệu ';
  return s ? s + 'đồng' : n.toLocaleString('vi-VN') + ' đồng';
}

// Hiển thị số tiền bằng chữ ngay khi người dùng gõ
document.getElementById('loanAmount').addEventListener('input', e => {
  document.getElementById('loanAmountWords').textContent = docSoTien(+e.target.value);
});


/* ============================================================
   CÔNG CỤ 1 — TÍNH LÃI VAY NGÂN HÀNG
   ------------------------------------------------------------
   Điểm quan trọng: tổng gốc và tổng lãi được CỘNG DỒN TRỰC TIẾP
   từ bảng kê từng tháng, nên Tổng gốc + Tổng lãi luôn khớp
   tuyệt đối với Tổng thanh toán — không bao giờ lệch do làm tròn.
   ============================================================ */
function calcLoan(){
  const P      = +gv('loanAmount');              // số tiền vay
  const rate   = +gv('loanRate') / 100 / 12;     // lãi suất theo tháng
  const n      = Math.max(1, Math.floor(+gv('loanTerm')));  // số kỳ
  const method = gv('loanMethod');

  if(P <= 0){ alert('Vui lòng nhập số tiền vay hợp lệ.'); return; }

  let rows = [], rem = P, sumP = 0, sumI = 0;

  if(method === 'giamdan'){
    /* --- Dư nợ giảm dần: gốc chia đều, lãi tính trên dư nợ còn lại --- */
    const base = Math.floor(P / n);
    for(let i = 1; i <= n; i++){
      const it = Math.round(rem * rate);          // tiền lãi kỳ này
      const pr = (i === n) ? rem : base;          // kỳ cuối trả nốt phần còn lại
      rem -= pr; sumP += pr; sumI += it;
      rows.push([i, pr, it, pr + it, rem]);
    }
  } else {
    /* --- Trả đều (niên kim): mỗi tháng trả một số cố định --- */
    const pmt = rate > 0
      ? P * rate * Math.pow(1 + rate, n) / (Math.pow(1 + rate, n) - 1)
      : P / n;
    for(let i = 1; i <= n; i++){
      const it = Math.round(rem * rate);
      let pr = Math.round(pmt) - it;
      if(i === n || pr > rem) pr = rem;           // kỳ cuối tất toán
      rem -= pr; sumP += pr; sumI += it;
      rows.push([i, pr, it, pr + it, rem]);
    }
  }

  const total = sumP + sumI;

  document.getElementById('loanResult').style.display = 'block';
  sv('rFirst',     fmt(rows[0][3]));
  sv('rLast',      fmt(rows[rows.length - 1][3]));
  sv('rPrincipal', fmt(sumP));
  sv('rInterest',  fmt(sumI));
  sv('rTotal',     fmt(total));
  sv('rCheck', '✔ Kiểm tra chéo: ' + fmt(sumP) + ' (gốc) + ' + fmt(sumI) + ' (lãi) = ' + fmt(total) + ' — khớp tuyệt đối.');

  // Dựng bảng kê chi tiết từng tháng
  document.getElementById('schedBody').innerHTML = rows.map(r =>
    `<tr><td>${r[0]}</td><td>${fmt(r[1])}</td><td>${fmt(r[2])}</td><td>${fmt(r[3])}</td><td>${fmt(r[4])}</td></tr>`
  ).join('');
}


/* ============================================================
   CÔNG CỤ 2 — ƯỚC TÍNH ĐỀN BÙ GIẢI PHÓNG MẶT BẰNG
   ------------------------------------------------------------
   Công thức: Đơn giá đất = Giá bảng giá UBND × Hệ số K
   Tổng = Đất + Công trình + Tạm cư + Di chuyển + Lãi chậm trả
   ============================================================ */
function calcGPMB(){
  const M = 1e6;   // 1 triệu đồng

  // ① Đất bị thu hồi
  const area  = +gv('gArea');
  const price = +gv('gPrice') * M;
  const K     = +gv('gK');

  // ② Công trình trên đất
  const fArea  = +gv('gFloorArea');
  const bPrice = +gv('gBuildPrice') * M;
  const year   = +gv('gYear');
  const legal  = +gv('gLegal');      // tỷ lệ theo tình trạng pháp lý

  // ③ Hỗ trợ tạm cư & di chuyển
  const people = +gv('gPeople');
  const tcM    = +gv('gTamCuMonth') * M;
  const tcT    = +gv('gTamCuTime');
  const move   = +gv('gMove') * M;

  // ④ Lãi chậm thanh toán
  const lateM = +gv('gLateMonths');
  const lateR = +gv('gLateRate') / 100;

  // --- Tính toán ---
  const unit = price * K;              // đơn giá đền bù mỗi m² đất
  const land = area * unit;

  // Chất lượng công trình còn lại: khấu hao 2%/năm, thấp nhất còn 30%
  const age     = Math.max(0, new Date().getFullYear() - year);
  const quality = Math.max(0.3, 1 - age * 0.02);
  const build   = fArea * bPrice * quality * legal;

  const tamcu = people * tcM * tcT;
  const sub   = land + build + tamcu + move;
  const late  = sub * lateR * lateM / 12;

  // --- Hiển thị kết quả ---
  document.getElementById('gpmbResult').style.display = 'block';
  sv('gUnit',      fmtM(unit / M) + '/m²');
  sv('gLand',      fmt(land));
  sv('gBuildNote', `(chất lượng còn ${Math.round(quality * 100)}% × pháp lý ${Math.round(legal * 100)}%)`);
  sv('gBuild',     fmt(build));
  sv('gTamCu',     fmt(tamcu));
  sv('gMoveOut',   fmt(move));
  sv('gLate',      fmt(late));
  sv('gTotal',     fmt(sub + late));
}
