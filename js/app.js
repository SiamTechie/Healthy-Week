// ─── App Entry Point ──────────────────────────────────────────────────────────

document.addEventListener('DOMContentLoaded', () => {
    renderBranches();
    setupBranchCombobox();
    renderActivities();
    updateUI();

    const auth = firebase.auth();
    const toggleBtn = document.getElementById('back-to-form');
    const toggleBtnText = document.getElementById('back-btn-text');

    function showAdminView() {
        window.location.hash = 'admin';
        document.getElementById('form-view').classList.add('hidden');
        document.getElementById('admin-view').classList.remove('hidden');
        toggleBtnText.textContent = '← กลับไปหน้าฟอร์ม';
    }

    function showFormView() {
        window.location.hash = '';
        document.getElementById('admin-view').classList.add('hidden');
        document.getElementById('form-view').classList.remove('hidden');
        toggleBtnText.textContent = '→ ไปหน้า Admin';
    }

    // Auth state
    auth.onAuthStateChanged(user => {
        const emailBadge = document.getElementById('admin-email-badge');
        if (user) {
            toggleBtn.classList.remove('hidden');
            if (emailBadge) {
                emailBadge.textContent = user.email;
                emailBadge.classList.remove('hidden');
            }
            const shouldOpenAdmin = sessionStorage.getItem('openAdmin') === '1' || window.location.hash === '#admin';
            if (shouldOpenAdmin) { sessionStorage.removeItem('openAdmin'); showAdminView(); }
            else { toggleBtnText.textContent = '→ ไปหน้า Admin'; }
        } else {
            toggleBtn.classList.add('hidden');
            if (emailBadge) { emailBadge.classList.add('hidden'); emailBadge.textContent = ''; }
        }
    });

    // Logout
    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', async () => {
            await auth.signOut();
            showFormView();
            toggleBtn.classList.add('hidden');
            showToast('ออกจากระบบแล้ว');
        });
    }

    // Admin toggle button
    document.getElementById('admin-toggle').addEventListener('click', () => {
        auth.currentUser ? showAdminView() : (window.location.href = '/login.html');
    });

    // Back-to-form / go-to-admin toggle
    toggleBtn.addEventListener('click', () => {
        const isOnAdmin = !document.getElementById('admin-view').classList.contains('hidden');
        isOnAdmin ? showFormView() : showAdminView();
    });

    // Admin tabs
    document.querySelectorAll('.admin-tab').forEach(tab => {
        tab.addEventListener('click', () => {
            document.querySelectorAll('.admin-tab').forEach(t => { t.classList.remove('tab-active'); t.classList.add('text-gray-500'); });
            tab.classList.add('tab-active');
            tab.classList.remove('text-gray-500');
            document.querySelectorAll('.admin-tab-content').forEach(c => c.classList.add('hidden'));
            document.getElementById(`tab-${tab.dataset.tab}`).classList.remove('hidden');
        });
    });

    // Image upload
    const uploadZone = document.getElementById('upload-zone');
    const imageInput = document.getElementById('image-input');

    uploadZone.addEventListener('click', () => imageInput.click());
    uploadZone.addEventListener('dragover', (e) => { e.preventDefault(); uploadZone.classList.add('bg-teal-100'); });
    uploadZone.addEventListener('dragleave', () => uploadZone.classList.remove('bg-teal-100'));
    uploadZone.addEventListener('drop', async (e) => {
        e.preventDefault();
        uploadZone.classList.remove('bg-teal-100');
        await handleImageFiles(Array.from(e.dataTransfer.files).filter(f => f.type.startsWith('image/')));
    });
    imageInput.addEventListener('change', async (e) => await handleImageFiles(Array.from(e.target.files)));

    async function handleImageFiles(files) {
        const remaining = 3 - uploadedImages.length;
        if (remaining <= 0) { showToast('อัพโหลดได้สูงสุด 3 รูป', 'error'); return; }
        const overlay = document.getElementById('upload-overlay');
        overlay.classList.remove('hidden');
        overlay.classList.add('flex');
        for (const file of files.slice(0, remaining)) {
            uploadedImages.push(await processImage(file));
        }
        overlay.classList.add('hidden');
        overlay.classList.remove('flex');
        renderImagePreviews();
    }

    document.getElementById('image-previews').addEventListener('click', (e) => {
        const btn = e.target.closest('.remove-image');
        if (btn) { uploadedImages.splice(parseInt(btn.dataset.index), 1); renderImagePreviews(); }
    });

    // Purchase status toggle
    document.querySelectorAll('input[name="purchaseStatus"]').forEach(radio => {
        radio.addEventListener('change', (e) => {
            document.getElementById('purchase-details').classList.toggle('hidden', e.target.value !== 'purchased');
        });
    });

    // Form submission
    document.getElementById('registration-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        if (allRecords.length >= 999) { showToast('ข้อมูลเต็มแล้ว (999 รายการ)', 'error'); return; }

        const submitBtn = document.getElementById('submit-btn');
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<svg class="animate-spin w-5 h-5" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg> กำลังบันทึก...';

        const sys = document.getElementById('bloodPressureSys').value;
        const dia = document.getElementById('bloodPressureDia').value;
        const record = {
            branch: document.getElementById('branch').value,
            fullName: document.getElementById('fullName').value,
            phone: document.getElementById('phone').value,
            activities: Array.from(document.querySelectorAll('input[name="activities"]:checked')).map(cb => cb.value).join(','),
            otherActivity: document.getElementById('otherActivity').value,
            bloodPressure: (sys && dia) ? `${sys}/${dia}` : '',
            bloodSugar: document.getElementById('bloodSugar').value,
            weight: document.getElementById('weight').value,
            bmi: document.getElementById('bmi').value,
            bodyFat: document.getElementById('bodyFat').value,
            visceralFat: document.getElementById('visceralFat').value,
            muscleMass: document.getElementById('muscleMass').value,
            boneMass: document.getElementById('boneMass').value,
            image1: uploadedImages[0] || '',
            image2: uploadedImages[1] || '',
            image3: uploadedImages[2] || '',
            purchaseStatus: document.querySelector('input[name="purchaseStatus"]:checked')?.value || '',
            productCodes: document.getElementById('productCodes').value,
            totalValue: document.getElementById('totalValue').value,
            otherActivities: document.getElementById('otherActivities').value,
            createdAt: new Date().toISOString()
        };

        try {
            const result = await window.dataSdk.create(record);
            if (result.isOk) {
                showToast('บันทึกข้อมูลสำเร็จ!');
                showHealthSummary(record);
                e.target.reset();
                uploadedImages = [];
                renderImagePreviews();
                document.getElementById('other-activity-container').classList.add('hidden');
                document.getElementById('purchase-details').classList.add('hidden');
            } else {
                showToast('เกิดข้อผิดพลาด กรุณาลองใหม่', 'error');
            }
        } catch {
            showToast('เกิดข้อผิดพลาด กรุณาลองใหม่', 'error');
        }

        submitBtn.disabled = false;
        submitBtn.innerHTML = '<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/></svg><span>บันทึกข้อมูล</span>';
    });

    // Search & Filters (records tab)
    ['search-records', 'filter-branch', 'filter-activity'].forEach(id => {
        document.getElementById(id).addEventListener(id === 'search-records' ? 'input' : 'change', renderRecordsList);
    });

    // Dashboard date filter
    window.dashboardFilter = { startDate: '', endDate: '' };
    function setDashboardPreset(days, btn) {
        const fmt = d => d.toISOString().split('T')[0];
        if (days > 0) {
            const end = new Date();
            const start = new Date();
            start.setDate(start.getDate() - days + 1);
            window.dashboardFilter = { startDate: fmt(start), endDate: fmt(end) };
            document.getElementById('dash-start-date').value = fmt(start);
            document.getElementById('dash-end-date').value = fmt(end);
        } else {
            window.dashboardFilter = { startDate: '', endDate: '' };
            document.getElementById('dash-start-date').value = '';
            document.getElementById('dash-end-date').value = '';
        }
        document.querySelectorAll('.dash-preset-btn').forEach(b => {
            b.classList.remove('border-teal-500', 'text-teal-600', 'bg-teal-50', 'font-medium');
            b.classList.add('border-gray-200');
        });
        btn.classList.remove('border-gray-200');
        btn.classList.add('border-teal-500', 'text-teal-600', 'bg-teal-50', 'font-medium');
        updateStats();
    }
    document.getElementById('dash-filter-7d').addEventListener('click', (e) => setDashboardPreset(7, e.target));
    document.getElementById('dash-filter-30d').addEventListener('click', (e) => setDashboardPreset(30, e.target));
    document.getElementById('dash-filter-all').addEventListener('click', (e) => setDashboardPreset(0, e.target));
    // Custom date range on dashboard
    ['dash-start-date', 'dash-end-date'].forEach(id => {
        document.getElementById(id).addEventListener('change', () => {
            window.dashboardFilter = {
                startDate: document.getElementById('dash-start-date').value,
                endDate: document.getElementById('dash-end-date').value
            };
            document.querySelectorAll('.dash-preset-btn').forEach(b => {
                b.classList.remove('border-teal-500', 'text-teal-600', 'bg-teal-50', 'font-medium');
                b.classList.add('border-gray-200');
            });
            updateStats();
        });
    });

    // Export Excel
    document.getElementById('export-excel').addEventListener('click', () => {
        if (allRecords.length === 0) { showToast('ไม่มีข้อมูลให้ส่งออก', 'error'); return; }
        const headers = ['วันที่', 'สาขา', 'ชื่อ-นามสกุล', 'เบอร์โทร', 'กิจกรรม', 'ความดันโลหิต', 'น้ำตาลในเลือด', 'น้ำหนัก(Kg)', 'BMI', '% ไขมัน', 'ไขมันในช่องท้อง', 'มวลกล้ามเนื้อ', 'มวลกระดูก', 'สถานะการซื้อ', 'รหัสสินค้า', 'มูลค่ารวม', 'กิจกรรมอื่นๆ'];
        const rows = allRecords.map(r => [
            r.createdAt ? new Date(r.createdAt).toLocaleString('th-TH') : '', r.branch || '', r.fullName || '', r.phone || '',
            r.activities || '', r.bloodPressure || '', Number(r.bloodSugar) || '', Number(r.weight) || '', Number(r.bmi) || '',
            Number(r.bodyFat) || '', Number(r.visceralFat) || '', Number(r.muscleMass) || '', Number(r.boneMass) || '',
            r.purchaseStatus === 'purchased' ? 'ซื้อ' : 'ไม่ซื้อ', r.productCodes || '', Number(r.totalValue) || '', r.otherActivities || ''
        ]);
        const wb = XLSX.utils.book_new();
        const ws = XLSX.utils.aoa_to_sheet([headers, ...rows]);
        ws['!cols'] = Array(headers.length).fill({ wch: 15 });
        XLSX.utils.book_append_sheet(wb, ws, "HealthRecords");
        XLSX.writeFile(wb, `healthy-week-data-${new Date().toISOString().split('T')[0]}.xlsx`);
        showToast('ดาวน์โหลดไฟล์ Excel สำเร็จ!');
    });

    // Export CSV
    document.getElementById('export-csv').addEventListener('click', exportToCSV);

    // Add branch
    document.getElementById('add-branch').addEventListener('click', () => {
        const input = document.getElementById('new-branch');
        const name = input.value.trim();
        if (name && !branches.includes(name)) { branches.push(name); saveConfigToLocal(); renderBranches(); input.value = ''; showToast('เพิ่มสาขาสำเร็จ!'); }
    });

    // Add activity
    document.getElementById('add-activity').addEventListener('click', () => {
        const input = document.getElementById('new-activity');
        const name = input.value.trim();
        if (name && !activities.includes(name)) { activities.splice(activities.length - 1, 0, name); saveConfigToLocal(); renderActivities(); input.value = ''; showToast('เพิ่มกิจกรรมสำเร็จ!'); }
    });

    // Delete handlers (branch / activity / record)
    document.getElementById('branch-list').addEventListener('click', (e) => {
        const btn = e.target.closest('.delete-branch');
        if (btn) { deleteTarget = btn.dataset.branch; deleteType = 'branch'; document.getElementById('delete-message').textContent = `ต้องการลบสาขา "${deleteTarget}" หรือไม่?`; document.getElementById('delete-modal').classList.remove('hidden'); document.getElementById('delete-modal').classList.add('flex'); }
    });
    document.getElementById('activity-list').addEventListener('click', (e) => {
        const btn = e.target.closest('.delete-activity');
        if (btn) { deleteTarget = btn.dataset.activity; deleteType = 'activity'; document.getElementById('delete-message').textContent = `ต้องการลบกิจกรรม "${deleteTarget}" หรือไม่?`; document.getElementById('delete-modal').classList.remove('hidden'); document.getElementById('delete-modal').classList.add('flex'); }
    });
    document.getElementById('records-list').addEventListener('click', async (e) => {
        const btn = e.target.closest('.delete-record');
        if (btn) { e.stopPropagation(); deleteTarget = btn.dataset.id; deleteType = 'record'; const record = allRecords.find(r => r.__backendId === deleteTarget); document.getElementById('delete-message').textContent = `ต้องการลบข้อมูลของ "${record?.fullName || 'รายการนี้'}" หรือไม่?`; document.getElementById('delete-modal').classList.remove('hidden'); document.getElementById('delete-modal').classList.add('flex'); }
    });

    // Confirm delete
    document.getElementById('confirm-delete').addEventListener('click', async () => {
        if (deleteType === 'branch') { branches = branches.filter(b => b !== deleteTarget); saveConfigToLocal(); renderBranches(); showToast('ลบสาขาสำเร็จ!'); }
        else if (deleteType === 'activity') { activities = activities.filter(a => a !== deleteTarget); saveConfigToLocal(); renderActivities(); showToast('ลบกิจกรรมสำเร็จ!'); }
        else if (deleteType === 'record') {
            const record = allRecords.find(r => r.__backendId === deleteTarget);
            if (record) {
                const result = await window.dataSdk.delete(record);
                showToast(result.isOk ? 'ลบข้อมูลสำเร็จ!' : 'เกิดข้อผิดพลาด', result.isOk ? 'success' : 'error');
            }
        }
        document.getElementById('delete-modal').classList.add('hidden');
        document.getElementById('delete-modal').classList.remove('flex');
        deleteTarget = null; deleteType = null;
    });

    // Cancel delete
    document.getElementById('cancel-delete').addEventListener('click', () => {
        document.getElementById('delete-modal').classList.add('hidden');
        document.getElementById('delete-modal').classList.remove('flex');
        deleteTarget = null; deleteType = null;
    });

    // Close modals
    document.getElementById('close-detail').addEventListener('click', () => {
        document.getElementById('detail-modal').classList.add('hidden');
        document.getElementById('detail-modal').classList.remove('flex');
    });
    document.getElementById('close-summary').addEventListener('click', () => {
        document.getElementById('health-summary-modal').classList.add('hidden');
        document.getElementById('health-summary-modal').classList.remove('flex');
    });
});
