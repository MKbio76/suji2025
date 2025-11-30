/**
 * 2학년부 설문조사 웹앱 - 백엔드 코드
 */

// ===== 설정 =====
const SPREADSHEET_ID = '1Tl7jUUmOehZLRYVwxr5JFpYD50UETU_I1EFdKhY6qQE';
const SHEET_NAME = '응답';  // 시트명 변경

// 헤더 정의 (A~Y열: 설문 응답)
const SURVEY_HEADERS = [
  { key: 'timestamp', label: '타임스탬프', col: 0 },
  { key: 'ban', label: '반', col: 1 },
  { key: 'number', label: '번호', col: 2 },
  { key: 'name', label: '이름', col: 3 },
  { key: 'values', label: '인생에서 중요하게 생각하는 가치', col: 4 },
  { key: 'description', label: '나를 표현하는 키워드', col: 5 },
  { key: 'department', label: '진학을 원하는 학과', col: 6 },
  { key: 'career', label: '진로희망(직업)', col: 7 },
  { key: 'futureSelf', label: '진로희망(되고싶은 사람)', col: 8 },
  { key: 'activity1', label: '의미있는 활동 [1]', col: 9 },
  { key: 'activity2', label: '의미있는 활동 [2]', col: 10 },
  { key: 'activity3', label: '의미있는 활동 [3]', col: 11 },
  { key: 'activity4', label: '의미있는 활동 [4]', col: 12 },
  { key: 'activity5', label: '의미있는 활동 [5]', col: 13 },
  { key: 'regret', label: '아쉬웠던 일', col: 14 },
  { key: 'consideration', label: '[행발] 배려', col: 15 },
  { key: 'majorFit', label: '[행발] 전공적합성', col: 16 },
  { key: 'cooperation', label: '[행발] 협력', col: 17 },
  { key: 'conflictMgmt', label: '[행발] 갈등관리', col: 18 },
  { key: 'selfMgmt', label: '[행발] 자기관리', col: 19 },
  { key: 'safetyEdu1', label: '안전교육 [1]', col: 20 },
  { key: 'safetyEdu2', label: '안전교육 [2]', col: 21 },
  { key: 'safetyEdu3', label: '안전교육 [3]', col: 22 },
  { key: 'safetyEdu4', label: '안전교육 [4]', col: 23 },
  { key: 'safetyEdu5', label: '안전교육 [5]', col: 24 }
];

// 앙케이트 질문 정의
const ANKETE_QUESTIONS_7 = [
  { key: 'role', label: '1인1역 열심히', type: 'positive' },
  { key: 'care', label: '배려심', type: 'positive' },
  { key: 'attitude', label: '수업태도', type: 'positive' },
  { key: 'service', label: '봉사심', type: 'positive' },
  { key: 'mood', label: '분위기 메이커', type: 'positive' },
  { key: 'disturbance', label: '수업 지장', type: 'negative' },
  { key: 'rude', label: '예의 부족', type: 'negative' }
];

const ANKETE_QUESTIONS_5 = [
  { key: 'role', label: '1인1역 열심히', type: 'positive' },
  { key: 'care', label: '배려심', type: 'positive' },
  { key: 'attitude', label: '수업태도', type: 'positive' },
  { key: 'service', label: '봉사심', type: 'positive' },
  { key: 'mood', label: '분위기 메이커', type: 'positive' }
];

// 반별 앙케이트 열 시작 인덱스 (0-based)
const ANKETE_BAN_COLS = {
  1: { start: 26, count: 7 },   // AA~AG
  2: { start: 33, count: 5 },   // AH~AL (고발 없음)
  3: { start: 38, count: 7 },   // AM~AS
  4: { start: 45, count: 7 },   // AT~AZ
  5: { start: 52, count: 7 },   // BA~BG
  6: { start: 59, count: 7 },   // BH~BN
  7: { start: 66, count: 7 },   // BO~BU
  8: { start: 73, count: 7 },   // BV~CB
  9: { start: 80, count: 7 },   // CC~CI
  10: { start: 87, count: 7 },  // CJ~CP
  11: { start: 94, count: 7 },  // CQ~CW
  12: { start: 101, count: 7 }, // CX~DD
  13: { start: 108, count: 7 }  // DE~DK
};

/**
 * 웹앱 진입점
 */
function doGet() {
  const template = HtmlService.createTemplateFromFile('index');
  template.classes = getBanList();
  template.anketeFields = ANKETE_QUESTIONS_7;

  return template
    .evaluate()
    .setTitle('2학년부 설문조사 뷰어')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

/**
 * HTML 파일 include 함수
 * - Apps Script 파일 이름이 `index`, `styles`, `scripts`, `print`인지 확인합니다.
 * - 일부 편집기에서 확장자를 이름에 포함해 만들었을 때도 동작하도록 방어 로직을 넣었습니다.
 */
function include(filename) {
  const baseName = String(filename || '').replace(/\.html$/i, '');

  try {
    return HtmlService.createHtmlOutputFromFile(baseName).getContent();
  } catch (err) {
    // 확장자가 포함된 이름으로 생성된 경우 한 번 더 시도
    try {
      return HtmlService.createHtmlOutputFromFile(baseName + '.html').getContent();
    } catch (err2) {
      throw new Error(
        "HTML 파일을 찾을 수 없습니다: '" +
          filename +
          "'. 프로젝트에 index/styles/scripts/print 파일이 모두 있는지, 이름과 대소문자가 일치하는지 확인하세요."
      );
    }
  }
}

/**
 * 반 비밀번호 검증 (예: 1반 → "1")
 */
function validateClassPassword(params) {
  const ban = Number(params && params.className);
  const password = String((params && params.password) || '').trim();
  if (!ban || !password) return false;
  return password === String(ban);
}

/**
 * 반 학생 목록 (카드용 요약)
 */
function getSurveyStudents(className) {
  const ban = Number(className);
  if (!ban) return [];

  const data = getAllData();
  return data.students
    .filter(s => s.ban === ban)
    .sort((a, b) => a.number - b.number)
    .map(s => ({
      id: `${s.ban}-${s.number}-${s.name}`,
      number: s.number,
      name: s.name,
      value: s.values,
      keyword: s.description,
      department: s.department,
      dream: s.career,
      roleModel: s.futureSelf,
    }));
}

/**
 * 특정 학생 설문 상세
 */
function getSurveyDetail(params) {
  const ban = Number(params && params.className);
  const studentId = params && params.studentId;
  if (!ban || !studentId) throw new Error('반 또는 학생 식별자가 없습니다.');

  const students = getAllData().students.filter(s => s.ban === ban);
  const target = students.find(s => `${s.ban}-${s.number}-${s.name}` === studentId);
  if (!target) throw new Error('학생을 찾을 수 없습니다.');

  const detail = SURVEY_HEADERS
    .filter(h => h.col >= 4) // 설문 내용만
    .map(h => ({ question: h.label, answer: target[h.key] || '' }));

  return {
    card: { id: studentId, number: target.number, name: target.name },
    detail: detail,
  };
}

/**
 * 설문 PDF 생성
 */
function createStudentPdf(params) {
  const student = getSurveyDetail(params);
  const template = HtmlService.createTemplateFromFile('print');
  template.student = student;

  const html = template.evaluate().setWidth(800).setHeight(1200);
  const blob = html.getAs('application/pdf').setName(`${student.card.number}번_${student.card.name}.pdf`);
  const file = DriveApp.createFile(blob);
  return file.getUrl();
}

/**
 * 앙케이트 요약
 */
function getAnketeSummary(className) {
  const ban = Number(className);
  if (!ban) throw new Error('반 정보가 없습니다.');

  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  const sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) throw new Error('시트를 찾을 수 없습니다: ' + SHEET_NAME);

  const data = sheet.getDataRange().getValues();

  let headerRowIndex = 0;
  for (let i = 0; i < Math.min(5, data.length); i++) {
    const row = data[i];
    if (row[0] && String(row[0]).includes('타임스탬프')) {
      headerRowIndex = i;
      break;
    }
  }

  const rows = data.slice(headerRowIndex + 1);
  const questions = ban === 2 ? ANKETE_QUESTIONS_5 : ANKETE_QUESTIONS_7;
  const banConfig = ANKETE_BAN_COLS[ban];
  if (!banConfig) throw new Error('해당 반의 앙케이트 구성이 없습니다.');

  // 학생 기본 정보 맵 (이름 -> {number, name})
  const studentMap = {};
  getAllData().students
    .filter(s => s.ban === ban)
    .forEach(s => {
      studentMap[s.name] = { number: s.number, name: s.name };
    });

  const counts = {}; // questionKey -> name -> count
  const voters = {}; // questionKey -> name -> [{number,name}]
  questions.forEach(q => {
    counts[q.key] = {};
    voters[q.key] = {};
  });

  rows.forEach(row => {
    const selectedBan = row[25]; // Z열: "몇 반인가요?"
    if (Number(selectedBan) !== ban) return;

    const voterNumber = row[2];
    const voterName = row[3];

    for (let qIdx = 0; qIdx < banConfig.count; qIdx++) {
      const colIdx = banConfig.start + qIdx;
      const answer = row[colIdx];
      if (!answer || String(answer).trim() === '') continue;

      const questionKey = questions[qIdx] && questions[qIdx].key;
      if (!questionKey) continue;

      const names = String(answer)
        .split(',')
        .map(n => n.trim())
        .filter(n => n);

      names.forEach(name => {
        counts[questionKey][name] = (counts[questionKey][name] || 0) + 1;
        if (!voters[questionKey][name]) voters[questionKey][name] = [];
        voters[questionKey][name].push({ number: voterNumber, name: voterName });
      });
    }
  });

  // 상위 5명 카드
  const topPicks = {};
  questions.forEach(q => {
    const sorted = Object.entries(counts[q.key])
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([student, count]) => ({ student, count }));
    topPicks[q.key] = sorted;
  });

  // 학생별 전체 표 수
  const studentKeys = new Set();
  Object.values(counts).forEach(obj => Object.keys(obj).forEach(name => studentKeys.add(name)));
  Object.values(studentMap).forEach(info => studentKeys.add(info.name));

  const students = Array.from(studentKeys)
    .map(name => {
      const base = studentMap[name] || { name };
      const votes = {};
      const votedBy = {};
      questions.forEach(q => {
        votes[q.key] = counts[q.key][name] || 0;
        votedBy[q.key] = voters[q.key][name] || [];
      });
      return {
        student: `${base.number ? base.number + '번 ' : ''}${base.name}`,
        votes: votes,
        voters: votedBy,
        sortNumber: base.number || 999,
      };
    })
    .sort((a, b) => a.sortNumber - b.sortNumber || a.student.localeCompare(b.student));

  return { topPicks, students, fields: questions };
}

/**
 * 전체 데이터 가져오기 (설문 응답 A~Y열)
 */
function getAllData() {
  try {
    const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
    const sheet = ss.getSheetByName(SHEET_NAME);
    
    if (!sheet) {
      throw new Error('시트를 찾을 수 없습니다: ' + SHEET_NAME);
    }

    const data = sheet.getDataRange().getValues();
    
    // 헤더 행 찾기 (타임스탬프, 반, 번호, 이름이 있는 행)
    let headerRowIndex = 0;
    for (let i = 0; i < Math.min(5, data.length); i++) {
      const row = data[i];
      if (row[0] && String(row[0]).includes('타임스탬프')) {
        headerRowIndex = i;
        break;
      }
    }
    
    const rows = data.slice(headerRowIndex + 1);

    // 데이터 정제
    const students = rows
      .filter(row => row[1] && row[2] && row[3])
      .map(row => {
        const student = {
          timestamp: row[0] ? String(row[0]) : '',
          ban: Number(row[1]),
          number: Number(row[2]),
          name: String(row[3] || ''),
          // 모든 설문 항목
          values: String(row[4] || ''),
          description: String(row[5] || ''),
          department: String(row[6] || ''),
          career: String(row[7] || ''),
          futureSelf: String(row[8] || ''),
          activity1: String(row[9] || ''),
          activity2: String(row[10] || ''),
          activity3: String(row[11] || ''),
          activity4: String(row[12] || ''),
          activity5: String(row[13] || ''),
          regret: String(row[14] || ''),
          consideration: String(row[15] || ''),
          majorFit: String(row[16] || ''),
          cooperation: String(row[17] || ''),
          conflictMgmt: String(row[18] || ''),
          selfMgmt: String(row[19] || ''),
          safetyEdu1: String(row[20] || ''),
          safetyEdu2: String(row[21] || ''),
          safetyEdu3: String(row[22] || ''),
          safetyEdu4: String(row[23] || ''),
          safetyEdu5: String(row[24] || '')
        };
        return student;
      });

    return {
      students: students,
      totalCount: students.length,
      headers: SURVEY_HEADERS
    };
  } catch (error) {
    console.error('getAllData 오류:', error);
    throw error;
  }
}

/**
 * 반 목록 가져오기
 */
function getBanList() {
  try {
    const data = getAllData();
    const banSet = new Set(data.students.map(s => s.ban));
    return Array.from(banSet).sort((a, b) => a - b);
  } catch (error) {
    console.error('getBanList 오류:', error);
    throw error;
  }
}

/**
 * 앙케이트 데이터 가져오기 (Z열 이후)
 * 반별로 가장 많이 추천받은 학생을 집계
 */
function getAnketeData() {
  try {
    const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
    const sheet = ss.getSheetByName(SHEET_NAME);
    
    if (!sheet) {
      throw new Error('시트를 찾을 수 없습니다: ' + SHEET_NAME);
    }

    const data = sheet.getDataRange().getValues();
    
    // 헤더 행 찾기
    let headerRowIndex = 0;
    for (let i = 0; i < Math.min(5, data.length); i++) {
      const row = data[i];
      if (row[0] && String(row[0]).includes('타임스탬프')) {
        headerRowIndex = i;
        break;
      }
    }
    
    const rows = data.slice(headerRowIndex + 1);
    
    // 반별 결과 초기화
    const results = {};
    for (let ban = 1; ban <= 13; ban++) {
      results[ban] = {};
      const questions = ban === 2 ? ANKETE_QUESTIONS_5 : ANKETE_QUESTIONS_7;
      questions.forEach(q => {
        results[ban][q.key] = {};
      });
    }
    
    // 데이터 집계
    rows.forEach(row => {
      const selectedBan = row[25]; // Z열: "몇 반인가요?"
      if (!selectedBan || isNaN(Number(selectedBan))) return;
      
      const ban = Number(selectedBan);
      if (ban < 1 || ban > 13) return;
      
      const banConfig = ANKETE_BAN_COLS[ban];
      if (!banConfig) return;
      
      const questions = ban === 2 ? ANKETE_QUESTIONS_5 : ANKETE_QUESTIONS_7;
      
      // 해당 반의 각 질문에 대해 집계
      for (let qIdx = 0; qIdx < banConfig.count; qIdx++) {
        const colIdx = banConfig.start + qIdx;
        const answer = row[colIdx];
        
        if (!answer || String(answer).trim() === '') continue;
        
        const questionKey = questions[qIdx].key;
        
        // 쉼표로 구분된 여러 학생 처리
        const names = String(answer).split(',').map(n => n.trim()).filter(n => n);
        
        names.forEach(name => {
          if (!results[ban][questionKey][name]) {
            results[ban][questionKey][name] = 0;
          }
          results[ban][questionKey][name]++;
        });
      }
    });
    
    // 결과를 테이블 형태로 변환
    const tableData = {};
    
    for (let ban = 1; ban <= 13; ban++) {
      const questions = ban === 2 ? ANKETE_QUESTIONS_5 : ANKETE_QUESTIONS_7;
      
      tableData[ban] = questions.map(q => {
        const counts = results[ban][q.key] || {};
        
        // 득표수로 정렬
        const sorted = Object.entries(counts)
          .sort((a, b) => b[1] - a[1])
          .slice(0, 5); // 상위 5명만
        
        return {
          question: q.label,
          type: q.type,
          topStudents: sorted.map(([name, count]) => ({ name, count }))
        };
      });
    }
    
    return {
      data: tableData,
      banList: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13]
    };
  } catch (error) {
    console.error('getAnketeData 오류:', error);
    throw error;
  }
}

/**
 * 특정 반의 학생 목록 가져오기 (인쇄용)
 */
function getStudentsByBan(ban) {
  try {
    const data = getAllData();
    return data.students
      .filter(s => s.ban === ban)
      .sort((a, b) => a.number - b.number);
  } catch (error) {
    console.error('getStudentsByBan 오류:', error);
    throw error;
  }
}

/**
 * 통계 데이터
 */
function getStatistics() {
  try {
    const data = getAllData();
    const students = data.students;
    
    const banCounts = {};
    students.forEach(s => {
      banCounts[s.ban] = (banCounts[s.ban] || 0) + 1;
    });
    
    return {
      totalCount: students.length,
      banCounts: banCounts
    };
  } catch (error) {
    console.error('getStatistics 오류:', error);
    throw error;
  }
}

// ===== 디버깅 =====
function debugTestGetAllData() {
  const result = getAllData();
  console.log('학생 수:', result.totalCount);
  if (result.students.length > 0) {
    console.log('첫 번째 학생:', JSON.stringify(result.students[0], null, 2));
  }
}

function debugTestAnkete() {
  const result = getAnketeData();
  console.log('반 목록:', result.banList);
  console.log('3반 결과:', JSON.stringify(result.data[3], null, 2));
}
/**
 * B열이 1인 C열의 값들을 오름차순으로 정렬하여 쉼표로 구분해 반환합니다.
 *
 * @param {range} range B열과 C열을 포함하는 범위
 * @return {string} 오름차순으로 정렬된, 쉼표로 구분된 C열 값들
 * @customfunction
 */
function GET_SORTED_C_VALUES_WHERE_B_IS_1(range) {
  var result = [];
  for (var i = 0; i < range.length; i++) {
    if (range[i][0] == 1) {
      result.push(range[i][1]);
    }
  }
  result.sort(function(a, b) {return a - b});
  return result.join(',');
}
function getSheetName() {
  return SpreadsheetApp.getActiveSpreadsheet().getActiveSheet().getName();
}
