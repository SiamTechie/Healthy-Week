// ─── UI Functions ─────────────────────────────────────────────────────────────

function updateUI() {
    document.getElementById('nav-title').textContent = config.form_title || defaultConfig.form_title;
    document.getElementById('nav-company').textContent = config.company_name || defaultConfig.company_name;
    document.getElementById('form-header-title').textContent = `แบบฟอร์มลงทะเบียน ${config.form_title || defaultConfig.form_title}`;
    document.body.style.backgroundColor = config.background_color || defaultConfig.background_color;
    document.querySelectorAll('.bg-white').forEach(el => {
        el.style.backgroundColor = config.surface_color || defaultConfig.surface_color;
    });
}

function showToast(message, type = 'success') {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = `toast px-6 py-3 rounded-lg shadow-lg text-white font-medium ${type === 'success' ? 'bg-green-500' : 'bg-red-500'}`;
    toast.textContent = message;
    container.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
}

// ─── Branch Dropdown (Combobox) ───────────────────────────────────────────────

function renderBranches() {
    const filterBranch = document.getElementById('filter-branch');
    filterBranch.innerHTML = '<option value="">-- ทุกสาขา --</option>';
    branches.forEach(branch => {
        filterBranch.innerHTML += `<option value="${branch}">${branch}</option>`;
    });

    const branchList = document.getElementById('branch-list');
    branchList.innerHTML = branches.map(branch => `
        <div class="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
          <span class="text-sm">${branch}</span>
          <button type="button" class="delete-branch text-red-500 hover:text-red-700 p-1" data-branch="${branch}">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/>
            </svg>
          </button>
        </div>
    `).join('');
}

function setupBranchCombobox() {
    const input = document.getElementById('branch-input');
    const hiddenInput = document.getElementById('branch');
    const dropdown = document.getElementById('branch-dropdown');

    const updateDropdown = (searchValue) => {
        filteredBranches = branches.filter(b => b.toLowerCase().includes(searchValue.toLowerCase()));
        if (filteredBranches.length === 0) {
            dropdown.innerHTML = '<div class="p-3 text-sm text-gray-500">ไม่พบสาขาที่ค้นหา</div>';
        } else {
            dropdown.innerHTML = filteredBranches.map((b, i) => `
                <div class="p-3 text-sm hover:bg-teal-50 cursor-pointer transition-colors branch-option ${i === focusedBranchIndex ? 'bg-teal-50' : ''}" data-value="${b}">
                  ${b}
                </div>
            `).join('');
        }
    };

    const scrollToFocus = () => {
        const option = dropdown.children[focusedBranchIndex];
        if (option) {
            const dropdownRect = dropdown.getBoundingClientRect();
            const optionRect = option.getBoundingClientRect();
            if (optionRect.bottom > dropdownRect.bottom) dropdown.scrollTop += optionRect.bottom - dropdownRect.bottom;
            else if (optionRect.top < dropdownRect.top) dropdown.scrollTop -= dropdownRect.top - optionRect.top;
        }
    };

    const selectBranch = (val) => {
        input.value = val;
        hiddenInput.value = val;
        dropdown.classList.add('hidden');
        input.blur();
    };

    input.addEventListener('focus', () => { dropdown.classList.remove('hidden'); updateDropdown(input.value); });
    input.addEventListener('input', (e) => { hiddenInput.value = ''; focusedBranchIndex = -1; updateDropdown(e.target.value); dropdown.classList.remove('hidden'); });
    input.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowDown') { e.preventDefault(); if (focusedBranchIndex < filteredBranches.length - 1) focusedBranchIndex++; updateDropdown(input.value); scrollToFocus(); }
        else if (e.key === 'ArrowUp') { e.preventDefault(); if (focusedBranchIndex > 0) focusedBranchIndex--; updateDropdown(input.value); scrollToFocus(); }
        else if (e.key === 'Enter') { if (dropdown.classList.contains('hidden')) return; e.preventDefault(); if (focusedBranchIndex >= 0 && filteredBranches[focusedBranchIndex]) selectBranch(filteredBranches[focusedBranchIndex]); }
        else if (e.key === 'Escape') { dropdown.classList.add('hidden'); input.blur(); }
    });
    dropdown.addEventListener('click', (e) => { const option = e.target.closest('.branch-option'); if (option) selectBranch(option.dataset.value); });
    document.addEventListener('click', (e) => {
        if (!input.contains(e.target) && !dropdown.contains(e.target)) {
            dropdown.classList.add('hidden');
            if (!branches.includes(input.value)) { input.value = ''; hiddenInput.value = ''; }
            else { hiddenInput.value = input.value; }
        }
    });
}

// ─── Activities ───────────────────────────────────────────────────────────────

function renderActivities() {
    const container = document.getElementById('activities-container');
    container.innerHTML = activities.map(activity => `
        <label class="flex items-center gap-2 p-3 bg-gray-50 rounded-lg cursor-pointer hover:bg-gray-100 transition-colors">
          <input type="checkbox" name="activities" value="${activity}"
            class="w-5 h-5 rounded checkbox-custom" ${activity === 'อื่นๆ' ? 'id="other-checkbox"' : ''}>
          <span class="text-sm text-gray-700">${activity}</span>
        </label>
    `).join('');

    const activityList = document.getElementById('activity-list');
    activityList.innerHTML = activities.filter(a => a !== 'อื่นๆ').map(activity => `
        <div class="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
          <span class="text-sm">${activity}</span>
          <button class="delete-activity text-red-500 hover:text-red-700 p-1" data-activity="${activity}">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/>
            </svg>
          </button>
        </div>
    `).join('');

    const filterActivity = document.getElementById('filter-activity');
    filterActivity.innerHTML = '<option value="">-- ทุกกิจกรรม --</option>';
    activities.filter(a => a !== 'อื่นๆ').forEach(activity => {
        filterActivity.innerHTML += `<option value="${activity}">${activity}</option>`;
    });

    setTimeout(() => {
        const otherCheckbox = document.getElementById('other-checkbox');
        if (otherCheckbox) {
            otherCheckbox.addEventListener('change', (e) => {
                document.getElementById('other-activity-container').classList.toggle('hidden', !e.target.checked);
            });
        }
    }, 0);
}

// ─── Stats & Records ──────────────────────────────────────────────────────────

// window.dashboardFilter = { startDate: '', endDate: '' } — set by app.js
function getDashboardRecords() {
    const f = window.dashboardFilter;
    if (!f || (!f.startDate && !f.endDate)) return allRecords;
    return allRecords.filter(r => {
        if (!r.createdAt) return false;
        const d = r.createdAt.substring(0, 10);
        return (!f.startDate || d >= f.startDate) && (!f.endDate || d <= f.endDate);
    });
}

function updateStats() {
    const records = getDashboardRecords();
    const total = records.length;
    const purchased = records.filter(r => r.purchaseStatus === 'purchased').length;
    const sales = records.reduce((sum, r) => sum + (Number(r.totalValue) || 0), 0);
    const rate = total > 0 ? Math.round((purchased / total) * 100) : 0;

    document.getElementById('stat-total').textContent = total.toLocaleString();
    document.getElementById('stat-purchased').textContent = purchased.toLocaleString();
    document.getElementById('stat-sales').textContent = '฿' + sales.toLocaleString();
    document.getElementById('stat-rate').textContent = rate + '%';

    renderAdvancedStats();
}


function renderAdvancedStats() {
    const records = getDashboardRecords();
    // Top Activities
    const activityCounts = {};
    records.forEach(r => {
        if (r.activities) {
            r.activities.split(',').forEach(a => {
                const actName = a.trim();
                if (actName) activityCounts[actName] = (activityCounts[actName] || 0) + 1;
            });
        }
    });
    const sortedActivities = Object.entries(activityCounts).sort((a, b) => b[1] - a[1]).slice(0, 5);
    const topActivitiesContainer = document.getElementById('top-activities-stats');
    if (sortedActivities.length > 0) {
        const total = records.length || 1;
        topActivitiesContainer.innerHTML = sortedActivities.map(([name, count]) => `
            <div>
                <div class="flex justify-between text-sm mb-1">
                    <span class="text-gray-700 truncate pr-2">${name}</span>
                    <span class="font-medium text-teal-600">${count} (${Math.round(count / total * 100)}%)</span>
                </div>
                <div class="w-full bg-gray-200 rounded-full h-2">
                    <div class="bg-teal-500 h-2 rounded-full" style="width: ${Math.round(count / total * 100)}%"></div>
                </div>
            </div>
        `).join('');
    } else {
        topActivitiesContainer.innerHTML = '<p class="text-sm text-gray-500">ไม่มีข้อมูลกิจกรรม</p>';
    }

    // Daily Trends (by dashboard filter range, default 7 days)
    const dateCounts = {};
    const days = 7;
    for (let i = days - 1; i >= 0; i--) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        dateCounts[d.toISOString().substring(0, 10)] = 0;
    }
    records.forEach(r => {
        if (r.createdAt) {
            const dateStr = r.createdAt.substring(0, 10);
            if (dateCounts[dateStr] !== undefined) dateCounts[dateStr]++;
        }
    });
    const sortedDates = Object.entries(dateCounts).sort((a, b) => a[0].localeCompare(b[0]));
    const trendContainer = document.getElementById('daily-trend-stats');
    const maxCount = Math.max(...sortedDates.map(d => d[1]), 1);
    trendContainer.innerHTML = sortedDates.map(([date, count]) => {
        const [, m, d] = date.split('-');
        return `
            <div class="flex items-center gap-3">
                <span class="text-xs text-gray-500 w-12 shrink-0">${d}/${m}</span>
                <div class="flex-1 bg-gray-100 rounded-full h-4 relative">
                    <div class="bg-orange-400 h-4 rounded-full transition-all" style="width: ${Math.round(count / maxCount * 100)}%"></div>
                </div>
                <span class="text-xs font-medium w-8 text-right">${count}</span>
            </div>
        `;
    }).join('');

    // Top Products
    const productCounts = {};
    records.forEach(r => {
        if (r.purchaseStatus === 'purchased' && r.productCodes) {
            r.productCodes.split(/[, ]+/).forEach(c => {
                const code = c.trim().toUpperCase();
                if (code) productCounts[code] = (productCounts[code] || 0) + 1;
            });
        }
    });
    const sortedProducts = Object.entries(productCounts).sort((a, b) => b[1] - a[1]).slice(0, 5);
    const topProductsContainer = document.getElementById('top-products-stats');
    if (sortedProducts.length > 0) {
        const maxProd = Math.max(...sortedProducts.map(p => p[1]));
        topProductsContainer.innerHTML = sortedProducts.map(([code, count]) => `
            <div>
                <div class="flex justify-between text-sm mb-1">
                    <span class="text-gray-700 truncate pr-2 font-mono">${code}</span>
                    <span class="font-medium text-orange-600">${count} ชิ้น</span>
                </div>
                <div class="w-full bg-gray-200 rounded-full h-2">
                    <div class="bg-orange-500 h-2 rounded-full" style="width: ${Math.round(count / maxProd * 100)}%"></div>
                </div>
            </div>
        `).join('');
    } else {
        topProductsContainer.innerHTML = '<p class="text-sm text-gray-500">ยังไม่มีข้อมูลการขายสินค้า</p>';
    }
}

function renderRecordsList() {
    const container = document.getElementById('records-list');
    const searchTerm = document.getElementById('search-records').value.toLowerCase();
    const filterBranch = document.getElementById('filter-branch').value;
    const filterActivity = document.getElementById('filter-activity').value;

    let filtered = allRecords;
    if (searchTerm) filtered = filtered.filter(r => r.fullName?.toLowerCase().includes(searchTerm) || r.phone?.includes(searchTerm));
    if (filterBranch) filtered = filtered.filter(r => r.branch === filterBranch);
    if (filterActivity) filtered = filtered.filter(r => r.activities && r.activities.includes(filterActivity));



    document.getElementById('record-count-label').textContent = `(${filtered.length} รายการ)`;
    if (filtered.length === 0) {
        container.innerHTML = `
          <div class="p-8 text-center text-gray-500">
            <svg class="w-12 h-12 mx-auto mb-3 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
            </svg>
            <p>ยังไม่มีข้อมูลการลงทะเบียน</p>
          </div>`;
        return;
    }
    container.innerHTML = filtered.map(record => {
        const dateStr = record.createdAt
            ? new Date(record.createdAt).toLocaleDateString('th-TH', { day: '2-digit', month: '2-digit', year: '2-digit' })
            : '-';
        const isPurchased = record.purchaseStatus === 'purchased';
        return `
        <div class="px-3 py-2 hover:bg-gray-50 transition-colors flex items-center gap-2 text-sm">
          <div class="flex items-center gap-1.5 min-w-0 flex-1 cursor-pointer" onclick="showRecordDetail('${record.__backendId}')">
            <span class="font-medium text-gray-800 truncate max-w-[120px] sm:max-w-[160px]">${record.fullName || '-'}</span>
            <span class="shrink-0 text-xs px-1.5 py-0.5 rounded-full font-medium ${isPurchased ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}">
              ${isPurchased ? 'ซื้อ' : 'ไม่ซื้อ'}
            </span>
            <span class="text-gray-500 truncate hidden sm:block max-w-[130px]">${record.branch || '-'}</span>
            <span class="text-gray-400 shrink-0 hidden md:block">${record.phone || '-'}</span>
            <span class="text-gray-400 text-xs shrink-0 ml-auto pr-1">${dateStr}</span>
          </div>
          <button class="delete-record shrink-0 p-1.5 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors" data-id="${record.__backendId}">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/>
            </svg>
          </button>
        </div>`;
    }).join('');
}


function showRecordDetail(id) {
    const record = allRecords.find(r => r.__backendId === id);
    if (!record) return;
    const acts = record.activities ? record.activities.split(',').join(', ') : '-';
    const content = document.getElementById('detail-content');
    content.innerHTML = `
        <div class="grid grid-cols-2 gap-4">
          <div><p class="text-xs text-gray-500">ชื่อ-นามสกุล</p><p class="font-medium">${record.fullName || '-'}</p></div>
          <div><p class="text-xs text-gray-500">เบอร์โทร</p><p class="font-medium">${record.phone || '-'}</p></div>
          <div><p class="text-xs text-gray-500">สาขา</p><p class="font-medium">${record.branch || '-'}</p></div>
          <div><p class="text-xs text-gray-500">วันที่ลงทะเบียน</p><p class="font-medium">${record.createdAt ? new Date(record.createdAt).toLocaleString('th-TH') : '-'}</p></div>
        </div>
        <div class="border-t pt-4">
          <p class="text-xs text-gray-500 mb-2">กิจกรรมที่เข้าร่วม</p>
          <p class="text-sm">${acts}</p>
          ${record.otherActivity ? `<p class="text-sm text-gray-600 mt-1">อื่นๆ: ${record.otherActivity}</p>` : ''}
        </div>
        <div class="border-t pt-4 grid grid-cols-2 gap-3">
          <div class="text-center p-2 bg-orange-light rounded-lg"><p class="text-xs text-gray-500">ความดันโลหิต</p><p class="font-medium accent-orange">${record.bloodPressure || '-'}</p></div>
          <div class="text-center p-2 bg-teal-light rounded-lg"><p class="text-xs text-gray-500">น้ำตาลในเลือด</p><p class="font-medium accent-teal">${record.bloodSugar || '-'} mg/dl</p></div>
          <div class="text-center p-2 bg-orange-light rounded-lg"><p class="text-xs text-gray-500">น้ำหนัก</p><p class="font-medium accent-orange">${record.weight || '-'} Kg</p></div>
          <div class="text-center p-2 bg-teal-light rounded-lg"><p class="text-xs text-gray-500">BMI</p><p class="font-medium accent-teal">${record.bmi || '-'}</p></div>
          <div class="text-center p-2 bg-orange-light rounded-lg"><p class="text-xs text-gray-500">% ไขมัน</p><p class="font-medium accent-orange">${record.bodyFat || '-'}%</p></div>
          <div class="text-center p-2 bg-teal-light rounded-lg"><p class="text-xs text-gray-500">ไขมันในช่องท้อง</p><p class="font-medium accent-teal">${record.visceralFat || '-'}</p></div>
          <div class="text-center p-2 bg-orange-light rounded-lg"><p class="text-xs text-gray-500">มวลกล้ามเนื้อ</p><p class="font-medium accent-orange">${record.muscleMass || '-'}</p></div>
          <div class="text-center p-2 bg-teal-light rounded-lg"><p class="text-xs text-gray-500">มวลกระดูก</p><p class="font-medium accent-teal">${record.boneMass || '-'}</p></div>
        </div>
        ${(record.image1 || record.image2 || record.image3) ? `
        <div class="border-t pt-4">
          <p class="text-xs text-gray-500 mb-2">รูปภาพกิจกรรม</p>
          <div class="flex gap-2 flex-wrap">
            ${record.image1 ? `<img src="${record.image1}" class="image-preview">` : ''}
            ${record.image2 ? `<img src="${record.image2}" class="image-preview">` : ''}
            ${record.image3 ? `<img src="${record.image3}" class="image-preview">` : ''}
          </div>
        </div>` : ''}
        <div class="border-t pt-4">
          <p class="text-xs text-gray-500 mb-2">ข้อมูลการขาย</p>
          <div class="p-3 ${record.purchaseStatus === 'purchased' ? 'bg-green-50' : 'bg-gray-50'} rounded-lg">
            <p class="font-medium ${record.purchaseStatus === 'purchased' ? 'text-green-700' : 'text-gray-600'}">
              ${record.purchaseStatus === 'purchased' ? '✓ ลูกค้าซื้อสินค้า' : '✗ ยังไม่สนใจซื้อ'}
            </p>
            ${record.purchaseStatus === 'purchased' ? `
              <p class="text-sm text-gray-600 mt-2">รหัสสินค้า: ${record.productCodes || '-'}</p>
              <p class="text-sm text-gray-600">มูลค่ารวม: ฿${parseFloat(record.totalValue || 0).toLocaleString()}</p>
            ` : ''}
          </div>
        </div>
    `;
    document.getElementById('detail-modal').classList.remove('hidden');
    document.getElementById('detail-modal').classList.add('flex');
}

// ─── Image Processing ─────────────────────────────────────────────────────────

async function processImage(file) {
    return new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = (e) => {
            const img = new Image();
            img.onload = () => {
                const canvas = document.createElement('canvas');
                let width = img.width, height = img.height;
                const maxSize = 1200;
                if (width > maxSize || height > maxSize) {
                    if (width > height) { height = (height / width) * maxSize; width = maxSize; }
                    else { width = (width / height) * maxSize; height = maxSize; }
                }
                canvas.width = width;
                canvas.height = height;
                canvas.getContext('2d').drawImage(img, 0, 0, width, height);
                let quality = 0.8, dataUrl;
                do {
                    dataUrl = canvas.toDataURL('image/webp', quality);
                    quality -= 0.1;
                } while (dataUrl.length > 400 * 1024 * 1.37 && quality > 0.1);
                resolve(dataUrl);
            };
            img.src = e.target.result;
        };
        reader.readAsDataURL(file);
    });
}

function renderImagePreviews() {
    const container = document.getElementById('image-previews');
    container.innerHTML = uploadedImages.map((img, index) => `
        <div class="relative group">
          <img src="${img}" class="image-preview">
          <button type="button" class="remove-image absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center" data-index="${index}">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>
            </svg>
          </button>
        </div>
    `).join('');
}

// ─── Export ───────────────────────────────────────────────────────────────────

function exportToCSV() {
    if (allRecords.length === 0) { showToast('ไม่มีข้อมูลให้ส่งออก', 'error'); return; }
    const headers = ['วันที่', 'สาขา', 'ชื่อ-นามสกุล', 'เบอร์โทร', 'กิจกรรม', 'ความดันโลหิต', 'น้ำตาลในเลือด', 'น้ำหนัก', 'BMI', '% ไขมัน', 'ไขมันในช่องท้อง', 'มวลกล้ามเนื้อ', 'มวลกระดูก', 'สถานะการซื้อ', 'รหัสสินค้า', 'มูลค่ารวม', 'กิจกรรมอื่นๆ'];
    const rows = allRecords.map(r => [
        r.createdAt ? new Date(r.createdAt).toLocaleString('th-TH') : '', r.branch || '', r.fullName || '', r.phone || '',
        r.activities || '', r.bloodPressure || '', r.bloodSugar || '', r.weight || '', r.bmi || '', r.bodyFat || '',
        r.visceralFat || '', r.muscleMass || '', r.boneMass || '', r.purchaseStatus === 'purchased' ? 'ซื้อ' : 'ไม่ซื้อ',
        r.productCodes || '', r.totalValue || '', r.otherActivities || ''
    ]);
    const csvContent = '\uFEFF' + [headers, ...rows].map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(',')).join('\n');
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([csvContent], { type: 'text/csv;charset=utf-8;' }));
    link.download = `healthy-week-data-${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    showToast('ดาวน์โหลดไฟล์ CSV สำเร็จ!');
}
