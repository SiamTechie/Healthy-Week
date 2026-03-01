// ─── Health Assessment Functions ─────────────────────────────────────────────

function assessBMI(bmi) {
    const value = parseFloat(bmi);
    if (isNaN(value)) return { status: 'ไม่ทราบ', color: 'bg-gray-400', advice: 'ไม่มีข้อมูล' };
    if (value < 18.5) return { status: '🔵 น้อยไป', color: 'bg-blue-500', advice: 'ควรเพิ่มน้ำหนัก ปรึกษาแพทย์สำหรับแนวทาง' };
    if (value < 25) return { status: '🟢 ปกติ', color: 'bg-green-500', advice: 'ดีมาก! ให้ความสนใจตามปกติต่อไป' };
    if (value < 30) return { status: '🟡 น้อยสูงกว่าปกติ', color: 'bg-yellow-500', advice: 'ควรออกกำลังกาย ลด ความมันเค็ม' };
    return { status: '🔴 สูงเกินไป', color: 'bg-red-500', advice: 'ควรปรึกษาแพทย์ เพิ่มการออกกำลังกาย' };
}

function assessBloodSugar(sugar) {
    const value = parseFloat(sugar);
    if (isNaN(value)) return { status: 'ไม่ทราบ', color: 'bg-gray-400', advice: 'ไม่มีข้อมูล' };
    if (value < 100) return { status: '🟢 ปกติ', color: 'bg-green-500', advice: 'ระดับน้ำตาลดีเยี่ยม คงสภาพนี้ไว้' };
    if (value < 126) return { status: '🟡 สูงขึ้นกว่าปกติ', color: 'bg-yellow-500', advice: 'ควรเฝ้าระวัง ลดน้ำตาลและอาหารหวาน' };
    return { status: '🔴 สูงเกินไป', color: 'bg-red-500', advice: 'ควรปรึกษาแพทย์ เพื่อตรวจวินิจฉัย' };
}

function assessBloodPressure(bp) {
    if (!bp || !bp.includes('/')) return { status: 'ไม่ทราบ', color: 'bg-gray-400', advice: 'ไม่มีข้อมูล' };
    const [systolic, diastolic] = bp.split('/').map(x => parseInt(x));
    if (isNaN(systolic) || isNaN(diastolic)) return { status: 'ไม่ทราบ', color: 'bg-gray-400', advice: 'ไม่มีข้อมูล' };
    if (systolic < 120 && diastolic < 80) return { status: '🟢 ปกติ', color: 'bg-green-500', advice: 'ความดันโลหิตปกติ ดี!' };
    if (systolic < 130 && diastolic < 85) return { status: '🟡 ค่อนข้างสูง', color: 'bg-yellow-500', advice: 'เริ่มสูงกว่าปกติ ควรลดเค็มและลดความเครียด' };
    return { status: '🔴 สูงเกินไป', color: 'bg-red-500', advice: 'ความดันสูง ควรปรึกษาแพทย์' };
}

function assessBodyFat(fat) {
    const value = parseFloat(fat);
    if (isNaN(value)) return { status: 'ไม่ทราบ', color: 'bg-gray-400', advice: 'ไม่มีข้อมูล' };
    if (value < 10) return { status: '🔵 น้อย', color: 'bg-blue-500', advice: 'ไขมันต่ำ ระวังการขาดสารอาหาร' };
    if (value < 20) return { status: '🟢 ดี', color: 'bg-green-500', advice: 'สัดส่วนไขมันดี ทำให้ดีต่อไป' };
    if (value < 30) return { status: '🟡 อาจสูง', color: 'bg-yellow-500', advice: 'ควรออกกำลังกายเพิ่มเติม' };
    return { status: '🔴 สูง', color: 'bg-red-500', advice: 'ไขมันสูง ควรปรึกษาแพทย์' };
}

function calculateHealthScore(bmi, sugar, bp, fat) {
    let score = 100;
    if (bmi) {
        const bmiVal = parseFloat(bmi);
        if (bmiVal < 18.5 || bmiVal >= 30) score -= 20;
        else if (bmiVal < 20 || bmiVal >= 25) score -= 10;
    }
    if (sugar) {
        const sugarVal = parseFloat(sugar);
        if (sugarVal >= 126) score -= 25;
        else if (sugarVal >= 100) score -= 15;
    }
    if (bp) {
        const [sys, dia] = bp.split('/').map(x => parseInt(x));
        if (sys >= 140 || dia >= 90) score -= 25;
        else if (sys >= 130 || dia >= 85) score -= 15;
    }
    if (fat) {
        const fatVal = parseFloat(fat);
        if (fatVal >= 30) score -= 20;
        else if (fatVal >= 20) score -= 10;
    }
    return Math.max(0, Math.min(100, score));
}

function getHealthScoreMessage(score) {
    if (score >= 85) return '🌟 สุขภาพดีเยี่ยม! ทำให้ดีต่อไป';
    if (score >= 70) return '✨ สุขภาพดี ระวังบางด้านเล็กน้อย';
    if (score >= 50) return '⚠️ สุขภาพปานกลาง ต้องปรับปรุง';
    return '🚨 สุขภาพต้องการดูแลเพิ่มเติม ปรึกษาแพทย์';
}

function showHealthSummary(record) {
    const bmi = record.bmi || '-';
    const bmiAssess = assessBMI(bmi);
    document.getElementById('summary-bmi').textContent = bmi;
    document.getElementById('summary-bmi-status').textContent = bmiAssess.status;
    document.getElementById('summary-bmi-status').className = `status-badge inline-block px-3 py-1 rounded-full text-xs font-semibold text-white ${bmiAssess.color}`;
    document.getElementById('summary-bmi-advice').textContent = bmiAssess.advice;

    const sugar = record.bloodSugar || '-';
    const sugarAssess = assessBloodSugar(sugar);
    document.getElementById('summary-sugar').textContent = sugar;
    document.getElementById('summary-sugar-status').textContent = sugarAssess.status;
    document.getElementById('summary-sugar-status').className = `status-badge inline-block px-3 py-1 rounded-full text-xs font-semibold text-white ${sugarAssess.color}`;
    document.getElementById('summary-sugar-advice').textContent = sugarAssess.advice;

    const bp = record.bloodPressure || '-';
    const bpAssess = assessBloodPressure(bp);
    document.getElementById('summary-bp').textContent = bp;
    document.getElementById('summary-bp-status').textContent = bpAssess.status;
    document.getElementById('summary-bp-status').className = `status-badge inline-block px-3 py-1 rounded-full text-xs font-semibold text-white ${bpAssess.color}`;
    document.getElementById('summary-bp-advice').textContent = bpAssess.advice;

    const fat = record.bodyFat || '-';
    const fatAssess = assessBodyFat(fat);
    document.getElementById('summary-fat').textContent = fat;
    document.getElementById('summary-fat-status').textContent = fatAssess.status;
    document.getElementById('summary-fat-status').className = `status-badge inline-block px-3 py-1 rounded-full text-xs font-semibold text-white ${fatAssess.color}`;

    if (fat !== '-') {
        const fatVal = parseFloat(fat);
        const circumference = 283;
        const offset = circumference - (fatVal / 100) * circumference;
        const ring = document.getElementById('fat-progress-ring');
        ring.style.strokeDashoffset = offset;
        ring.style.stroke = fatVal < 20 ? '#14b8a6' : (fatVal < 30 ? '#eab308' : '#ef4444');
    }

    const score = calculateHealthScore(record.bmi, record.bloodSugar, record.bloodPressure, record.bodyFat);
    document.getElementById('health-score-text').textContent = `${Math.round(score)}/100`;
    document.getElementById('health-score-message').textContent = getHealthScoreMessage(score);

    setTimeout(() => {
        document.getElementById('health-score-bar').style.width = `${score}%`;
    }, 100);

    const modal = document.getElementById('health-summary-modal');
    modal.classList.remove('hidden');
    modal.classList.add('flex');
    createConfetti();
}

function createConfetti() {
    const colors = ['#f26924', '#17b69f', '#fbbf24', '#3b82f6', '#8b5cf6'];
    for (let i = 0; i < 50; i++) {
        const confetti = document.createElement('div');
        confetti.className = 'confetti';
        confetti.style.left = Math.random() * 100 + '%';
        confetti.style.top = '-10px';
        confetti.style.width = (Math.random() * 8 + 4) + 'px';
        confetti.style.height = (Math.random() * 8 + 4) + 'px';
        confetti.style.background = colors[Math.floor(Math.random() * colors.length)];
        confetti.style.borderRadius = '50%';
        confetti.style.opacity = Math.random() * 0.7 + 0.3;
        confetti.style.animationDelay = (i * 30) + 'ms';
        document.body.appendChild(confetti);
        setTimeout(() => confetti.remove(), 3000);
    }
}
