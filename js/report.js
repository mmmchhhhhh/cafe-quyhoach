/* ============================================================
   NHẬT KÝ KHÁCH & BÁO CÁO TỔNG KẾT CUỐI NGÀY
   ------------------------------------------------------------
   • Ghi lại mọi cuộc trò chuyện của khách với Gia An trong ngày.
   • Tự đánh dấu khách "quan tâm sâu" (để lại SĐT hoặc hỏi ≥4 lượt).
   • Đúng giờ đã cấu hình (mặc định 20h) tự mở báo cáo tổng kết.
   • Chủ quán cũng có thể mở bất cứ lúc nào qua nút ở chân trang.

   LƯU Ý: dữ liệu lưu trong trình duyệt của khách (localStorage).
   Báo cáo tự động chỉ hiện khi có tab web đang mở.
   ============================================================ */


/** Ngày hôm nay dạng YYYY-MM-DD */
const TODAY = () => new Date().toLocaleDateString('sv-SE');

/** Mã phiên trò chuyện hiện tại (mỗi lần mở trang là một phiên) */
let SID = 'S' + Date.now();

/* ---------- Đọc / ghi nhật ký ---------- */
function loadLog(){
  try{ return JSON.parse(localStorage.getItem('cqh_log') || '{}'); }
  catch(e){ return {}; }
}
function saveLog(log){
  try{ localStorage.setItem('cqh_log', JSON.stringify(log)); }
  catch(e){ /* trình duyệt chặn lưu trữ — bỏ qua, không ảnh hưởng chat */ }
}

/**
 * Ghi lại một lượt trò chuyện.
 * Được gọi tự động từ js/gia-an.js sau mỗi tin nhắn.
 */
function logTurn(role, text){
  try{
    const log = loadLog(), d = TODAY();
    log[d] = log[d] || [];

    let s = log[d].find(x => x.id === SID);
    if(!s){
      s = {
        id: SID,
        start: new Date().toLocaleTimeString('vi-VN'),
        name: '', topic: '', phone: '',
        msgs: [], userTurns: 0, deep: false
      };
      log[d].push(s);
    }

    s.msgs.push({ r: role, t: text });

    if(role === 'user'){
      s.userTurns++;
      const p = catchPhone(text);
      if(p) s.phone = p;
    }

    s.name  = S.name;
    s.topic = CHU_DE[S.topic] ? CHU_DE[S.topic].label : '';
    // Quan tâm sâu = đã để lại SĐT HOẶC đã hỏi từ 4 lượt trở lên
    s.deep  = !!s.phone || s.userTurns >= 4;
    s.last  = new Date().toLocaleTimeString('vi-VN');

    saveLog(log);
  }catch(e){ /* không để lỗi ghi log làm hỏng trải nghiệm chat */ }
}


/* ============================================================
   SOẠN NỘI DUNG BÁO CÁO
   ============================================================ */
function buildReport(){
  const log = loadLog(), d = TODAY(), ss = log[d] || [];

  // Cập nhật 3 ô thống kê nổi bật
  document.getElementById('stTotal').textContent = ss.length;
  document.getElementById('stDeep').textContent  = ss.filter(s => s.deep).length;
  document.getElementById('stPhone').textContent = ss.filter(s => s.phone).length;

  if(!ss.length) return '';

  const deep  = ss.filter(s => s.deep);
  const light = ss.filter(s => !s.deep);

  // Đếm số khách theo từng lĩnh vực
  const byTopic = {};
  ss.forEach(s => {
    const k = s.topic || 'Chưa xác định';
    byTopic[k] = (byTopic[k] || 0) + 1;
  });

  let r = `📊 BÁO CÁO CUỐI NGÀY — CAFE QUY HOẠCH\n🗓️ ${d} · ⏰ ${CQH_CONFIG.gioBaoCao}:00\n\n`;

  r += `TỔNG QUAN\n`;
  r += `• Tổng khách trò chuyện: ${ss.length}\n`;
  r += `• Khách quan tâm sâu: ${deep.length}\n`;
  r += `• Khách để lại SĐT: ${ss.filter(s => s.phone).length}\n\n`;

  r += `THEO LĨNH VỰC\n`
     + Object.entries(byTopic).map(([k,v]) => `• ${k}: ${v} khách`).join('\n')
     + `\n\n`;

  // Nhóm quan trọng nhất — nhấn mạnh riêng
  if(deep.length){
    r += `⭐ KHÁCH QUAN TÂM SÂU — CẦN GỌI LẠI\n`;
    deep.forEach((s, i) => {
      const f = (s.msgs.find(m => m.r === 'user') || {}).t || '(chưa rõ)';
      r += `\n${i+1}. ${s.name || '(chưa rõ tên)'} — ${s.phone ? ('📱 ' + s.phone) : '⚠️ chưa để lại SĐT'}\n`;
      r += `   Lĩnh vực: ${s.topic || '(chưa rõ)'}\n`;
      r += `   Nhu cầu: ${f.slice(0,150)}\n`;
      r += `   Trao đổi: ${s.userTurns} lượt · ${s.start}–${s.last}\n`;
      r += `   ➜ Ưu tiên: ${s.phone ? 'CAO — gọi lại ngay' : 'Trung bình — chưa có số liên hệ'}\n`;
    });
    r += '\n';
  }

  if(light.length){
    r += `KHÁCH GHÉ QUA\n`;
    light.forEach(s => {
      const f = (s.msgs.find(m => m.r === 'user') || {}).t || '(chỉ xem)';
      r += `• ${s.start} — ${s.topic || 'chưa rõ'} — ${f.slice(0,70)}\n`;
    });
    r += '\n';
  }

  // Gợi ý hành động cho chủ quán
  const soCoSDT  = ss.filter(s => s.phone).length;
  const noPhone  = deep.filter(s => !s.phone).length;
  r += `➜ GỢI Ý HÀNH ĐỘNG\n`;
  if(soCoSDT) r += `• Gọi lại ${soCoSDT} khách đã để số, ưu tiên trong sáng mai.\n`;
  if(noPhone) r += `• Có ${noPhone} khách quan tâm sâu nhưng chưa để lại SĐT — cân nhắc đẩy thêm ưu đãi tư vấn tại quán.\n`;
  r += `• Lĩnh vực được hỏi nhiều nhất hôm nay: ${Object.entries(byTopic).sort((a,b) => b[1]-a[1])[0][0]}.\n`;

  return r;
}


/* ============================================================
   HIỂN THỊ & GỬI BÁO CÁO
   ============================================================ */
let currentReport = '';

/** Soạn lại báo cáo và hiển thị trong hộp thoại */
async function rebuildReport(){
  const rt = document.getElementById('reportText');
  rt.textContent = 'Đang tổng hợp…';
  currentReport = buildReport();
  rt.textContent = currentReport || 'Hôm nay chưa có lượt chat nào.';
  // Sao chép sẵn để chủ quán chỉ việc dán vào Zalo
  if(currentReport){
    try{ await navigator.clipboard.writeText(currentReport); }catch(e){}
  }
}

/** Sao chép báo cáo và mở Zalo của chủ quán */
async function sendReportZalo(){
  if(!currentReport) await rebuildReport();
  if(!currentReport){ alert('Chưa có dữ liệu để gửi.'); return; }
  try{ await navigator.clipboard.writeText(currentReport); }catch(e){}
  alert('Đã sao chép báo cáo. Zalo sẽ mở ra — bạn dán (Ctrl/⌘+V) vào khung chat và gửi.');
  window.open('https://zalo.me/' + CQH_CONFIG.zaloChinh, '_blank');
}

/** Mở bảng điều khiển (yêu cầu mã PIN) */
function openAdmin(){
  const pin = prompt('Nhập mã PIN chủ quán để xem báo cáo:');
  if(pin === null) return;
  if(pin !== CQH_CONFIG.matKhauChuQuan){ alert('Mã PIN không đúng.'); return; }
  document.getElementById('modalTitle').textContent = 'Báo cáo cuối ngày';
  document.getElementById('modalSub').textContent   = 'Tổng hợp khách đã trò chuyện với Gia An hôm nay.';
  document.getElementById('modalBack').classList.add('show');
  rebuildReport();
}

function closeAdmin(){
  document.getElementById('modalBack').classList.remove('show');
}

// Bấm ra ngoài hộp thoại để đóng
document.getElementById('modalBack').addEventListener('click', e => {
  if(e.target.id === 'modalBack') closeAdmin();
});


/* ============================================================
   TỰ ĐỘNG MỞ BÁO CÁO ĐÚNG GIỜ (mặc định 20:00)
   Mỗi ngày chỉ hiện một lần.
   ============================================================ */
function checkGioBaoCao(){
  try{
    const now = new Date(), d = TODAY();
    const dungGio  = now.getHours() === CQH_CONFIG.gioBaoCao && now.getMinutes() < 10;
    const chuaHien = !localStorage.getItem('cqh_rep_' + d);

    if(dungGio && chuaHien){
      const log = loadLog();
      if(log[d] && log[d].length){
        localStorage.setItem('cqh_rep_' + d, '1');
        document.getElementById('modalTitle').textContent = `Báo cáo cuối ngày (tự động ${CQH_CONFIG.gioBaoCao}:00)`;
        document.getElementById('modalSub').textContent   = 'Gia An đã tổng kết ngày làm việc. Bấm để gửi về Zalo của bạn.';
        document.getElementById('modalBack').classList.add('show');
        rebuildReport();
      }
    }
  }catch(e){}
}

// Kiểm tra mỗi phút một lần
setInterval(checkGioBaoCao, 60000);
checkGioBaoCao();
