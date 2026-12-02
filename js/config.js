// === 系統共用設定檔 (config.js) ===
// 請替換為您部署的 Cloudflare Worker 網址
const API_URL = "https://femh-transport-api.femhpwise.com"; 

async function callGAS(action, dataObj = {}, retries = 2) {
  const payload = { action, payload: dataObj };

  try {
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json;charset=utf-8' },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      if ((response.status === 502 || response.status === 503 || response.status === 429) && retries > 0) {
        await new Promise(resolve => setTimeout(resolve, 1000));
        return await callGAS(action, dataObj, retries - 1);
      }
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error(`[${action}] API 請求錯誤:`, error);

    if (error.name === 'TypeError' && String(error.message).includes('Failed to fetch')) {
      Swal.fire({
        icon: 'error',
        title: '網路連線異常',
        html: '系統無法連接至雲端伺服器。<br>請確認網路連線是否正常。',
        confirmButtonColor: '#2C5343'
      });
    } else {
      Swal.fire('系統錯誤', '伺服器忙碌或連線中斷，請稍後再試。', 'error');
    }
    return { success: false, message: '連線或伺服器異常' };
  }
}

const Toast = Swal.mixin({
  toast: true,
  position: 'top-end',
  showConfirmButton: false,
  timer: 2000,
  timerProgressBar: true,
  didOpen: (toast) => {
    toast.addEventListener('mouseenter', Swal.stopTimer);
    toast.addEventListener('mouseleave', Swal.resumeTimer);
  }
});
