// ─── Default Configuration ───────────────────────────────────────────────────
const defaultConfig = {
    form_title: 'Healthy Week',
    company_name: 'ลงทะเบียนกิจกรรม',
    primary_color: '#f26924',
    secondary_color: '#17b69f',
    text_color: '#374151',
    background_color: '#f9fafb',
    surface_color: '#ffffff'
};

// ─── App State ────────────────────────────────────────────────────────────────
let config = { ...defaultConfig };
let allRecords = [];

// ─── Persisted Data (localStorage) ───────────────────────────────────────────
const storedBranches = localStorage.getItem('hw_branches');
const storedActivities = localStorage.getItem('hw_activities');

let branches = storedBranches ? JSON.parse(storedBranches) : [
    "H001 SS BTS อุดมสุข", "H002 DP โฟซั่นเฮ้าส์", "H003 HU สำโรง", "H004 DP ลาดพร้าว", "H006 SS อุดมสุข", "H010 HU Sun Towers", "H011 กิจกรรมพิเศษ", "H015 HU Lotus บ้านโป่ง", "H016 HU Lotus ศรีนครินทร์", "H023 HU Lotus โคราช", "H025 HU Lotus อุตรดิตถ์", "H026 HU Lotus เชียงใหม่", "H029 HU Lotus อุดร หมากแข้ง", "H035 HU Lotus คลอง 2", "H037 HU Lotus อมตะนคร", "H039 HU Lotus อุดร นาดี", "H040 HU Lotus อรัญประเทศ", "H044 HU Lotus สุขาภิบาล 3", "H050 HU Sahathai ทุ่งสง", "H058 HU Lotus ถลาง", "H060 HU CPF ฟอร์จูน", "H061 HU MaxValu ราชพฤกษ์", "H063 HU Lotus บ้านบึง", "H069 HU BigC บางพลี", "H071 HU Tops Central สุราษฎร์", "H074 HU Tops Central ลำปาง", "H080 HU Tops Robinson กาญจนบุรี", "H084 HU Lotus บางปะกง", "H085 HU Tops สกลนคร", "H093 HU UD Town อุดรพลาซ่า", "H094 HU Tops Central หาดใหญ่", "H096 HU Tops Robinson สุรินทร์", "H098 HU Ital Thai Tower", "H100 HU Ayutthaya Park", "H104 SS Outdoor Plaza ศรีนครินทร์", "H108 SS Lotus ชุมพร", "H109 SS เจริญสินธานี บ่อวิน", "H110 HU Robinson ศรีราชา", "H112 SS Suk-Anan Park สระบุรี", "H115 HU Robinson ราชบุรี", "H116 HU Tops Robinson ฉะเชิงเทรา", "H118 HU Robinson ร้อยเอ็ด", "H120 HU Tops Robinson สมุทรปราการ", "H122 HU Lotus แม่สอด", "H123 HU Paseo กาญจนาภิเษก", "H124 SS Asawann2 หนองคาย", "H127 HU Lotus สุขุมวิท 50", "H129 HU อัศวรรณ1 หนองคาย", "H131 HU Lotus สังขะ สุรินทร์", "H132 HU Gateway เอกมัย", "H133 HU Sermthai Cpx มหาสารคาม", "H135 HU Mega บางนา", "H138 HU Sermthai Cpx มหาสารคาม สาขา2", "H139 HU Lotus ปราสาท สุรินทร์", "H142 HU Tops Robinson แม่สอด", "H145 HU Big C ลพบุรี 1", "H147 SY Lotus เชียงยืน", "H148 HU Lotus ฟอร์จูน", "H149 HU Lotus บ่อวิน", "H150 SS ด่านโรงเกลือ อรัญประเทศ", "H151 HU Lotus โรจนะ", "H155 SS SeaconSquare ศรีนครินทร์", "H158 HU Robinson บ่อวิน", "H160 HU แพทชั่นระยอง", "H161 HU Lotus พัฒนาการ", "H162 HU โลตัสสุพรรณบุรี", "H164 HU Lotus บางใหญ่", "H165 HU Lotus นครนายก", "H166 HU Big C รังสิต", "H167 HU Central จันทบุรี", "H169 HU Lotus บางพลี", "H170 HU Lotus นวนคร", "H172 HU Big C ลำปาง", "H173 HU Tops ราษฎร์พัฒนา", "H174 HU Robinson ชัยภูมิ", "H175 HU All Seasons Place", "H176 HU Robinson กำแพงเพชร", "H177 HU Robinson บ้านฉาง", "H178 SS Makro ศรีอยุธยา", "H179 HU Lotus ระยอง", "H180 SS Makro เชียงใหม่ หางดง", "H181 HU JAS Green Village คู้บอน", "H182 SS ตลาดรุ่งโรจน์ คลอง 4", "H183 HU โลตัส รามอินทรา", "H184 SS Makro จอหอ (นครราชสีมา)", "H185 SS CJ ลาดพร้าว 101", "H186 HU เดอะสตรีท รัชดา"
];

let activities = storedActivities ? JSON.parse(storedActivities) : [
    'ตรวจวัด ค่ามวลกาย',
    'ตรวจวัด ค่าความดันโลหิต',
    'ตรวจวัด ค่าระดับน้ำตาลในเลือด',
    'ตรวจวัด มวลกล้ามเนื้อ',
    'ตรวจวัด มวลกระดูก',
    'อื่นๆ'
];

function saveConfigToLocal() {
    localStorage.setItem('hw_branches', JSON.stringify(branches));
    localStorage.setItem('hw_activities', JSON.stringify(activities));
}

// ─── Misc State ───────────────────────────────────────────────────────────────
let uploadedImages = [];
let deleteTarget = null;
let deleteType = null;

// Combobox State
let focusedBranchIndex = -1;
let filteredBranches = [];
