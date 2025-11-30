const CONFIG = {
  spreadsheetId: '16CVnNfR2Td-zJ5lFf2KPCdizdY4opzlfLc9lDw_NB-E',
  classPasswords: {
    '1반': '1',
    '2반': '2',
    '3반': '3'
  },
  survey: {
    // Width of one student block (A-K = 11 columns)
    blockWidth: 11,
    // Row number that contains the column labels inside each block.
    headerRow: 1,
    // Rows that hold the summary fields for the card view. Update these to match the sheet.
    summaryRows: {
      numberRow: 2,
      nameRow: 2,
      valueRow: 5,
      keywordRow: 6,
      departmentRow: 5,
      dreamRow: 5,
      roleModelRow: 6
    },
    // Column offsets inside a student block. Adjust these to your layout.
    summaryColumns: {
      classOffset: 0,
      numberOffset: 1,
      nameOffset: 2,
      valueOffset: 0,
      keywordOffset: 0,
      departmentOffset: 1,
      dreamOffset: 2,
      roleModelOffset: 1
    },
    // Where detailed Q/A pairs start.
    detailStartRow: 7,
    // Column offsets for detail question text and answers.
    detailColumns: {
      questionOffset: 0,
      answerOffset: 0
    }
  },
  ankete: {
    responseSheetName: '응답 시트',
    classColumn: 'B',
    numberColumn: 'C',
    nameColumn: 'D',
    // Update the labels and columns to match AT:DK in your sheet.
    fields: [
      { key: 'role', label: '1인1역', column: 'AT' },
      { key: 'care', label: '배려심', column: 'AU' },
      { key: 'attitude', label: '수업태도', column: 'AV' },
      { key: 'service', label: '봉사심', column: 'AW' },
      { key: 'moodMaker', label: '분위기메이커', column: 'AX' },
      { key: 'moodDown', label: '분위기저해', column: 'AY' },
      { key: 'rude', label: '예의없음', column: 'AZ' }
    ]
  }
};

function doGet() {
  const template = HtmlService.createTemplateFromFile('index');
  template.classes = Object.keys(CONFIG.classPasswords);
  template.anketeFields = CONFIG.ankete.fields;
  return template
    .evaluate()
    .setTitle('학생 설문 & 앙케이트 뷰어')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

function include(filename) {
  return HtmlService.createHtmlOutputFromFile(filename).getContent();
}

function getSurveyStudents(className) {
  const sheet = getClassSheet(className);
  const values = sheet.getDataRange().getValues();
  const students = buildSurveyStudents(values);
  const sorted = students.sort((a, b) => (a.number || 0) - (b.number || 0));
  return sorted.map(({ card }) => card);
}

function getSurveyDetail(request) {
  const sheet = getClassSheet(request.className);
  const values = sheet.getDataRange().getValues();
  const students = buildSurveyStudents(values);
  const target = students.find((s) => String(s.card.id) === String(request.studentId));
  if (!target) {
    throw new Error('학생을 찾을 수 없습니다.');
  }
  return target;
}

function createStudentPdf(request) {
  const detail = getSurveyDetail(request);
  const template = HtmlService.createTemplateFromFile('print');
  template.student = detail;
  const html = template.evaluate().getContent();
  const blob = Utilities.newBlob(html, 'text/html', `${detail.card.name}.html`);
  const pdfBlob = blob.getAs('application/pdf');
  const file = DriveApp.createFile(pdfBlob).setName(`${detail.card.name}.pdf`);
  return file.getUrl();
}

function getAnketeSummary(className) {
  const { rows, headers } = getAnketeRows(className);
  const students = buildAnketeTallies(rows, headers);
  const topPicks = buildTopPicks(students);
  return { students, topPicks };
}

function getClassSheet(className) {
  const ss = SpreadsheetApp.openById(CONFIG.spreadsheetId);
  const sheet = ss.getSheetByName(className);
  if (!sheet) {
    throw new Error(`시트 '${className}' 를 찾을 수 없습니다.`);
  }
  return sheet;
}

function buildSurveyStudents(values) {
  const layout = CONFIG.survey;
  const students = [];
  const headerRow = layout.headerRow - 1;
  const labelRow = values[headerRow] || [];

  for (let startCol = 0; startCol < values[0].length; startCol += layout.blockWidth) {
    const card = buildSurveyCard(values, startCol, layout, labelRow, students.length + 1);
    const detail = buildSurveyDetail(values, startCol, layout, labelRow);
    students.push({ card, detail });
  }
  return students;
}

function buildSurveyCard(values, startCol, layout, labelRow, id) {
  const getCell = (row, offset) => values[row - 1]?.[startCol + offset] ?? '';
  const summaryColumns = layout.summaryColumns;
  const card = {
    id,
    className: getCell(layout.summaryRows.numberRow, summaryColumns.classOffset),
    number: Number(getCell(layout.summaryRows.numberRow, summaryColumns.numberOffset)) || 0,
    name: getCell(layout.summaryRows.nameRow, summaryColumns.nameOffset),
    value: getCell(layout.summaryRows.valueRow, summaryColumns.valueOffset),
    keyword: getCell(layout.summaryRows.keywordRow, summaryColumns.keywordOffset),
    department: getCell(layout.summaryRows.departmentRow, summaryColumns.departmentOffset),
    dream: getCell(layout.summaryRows.dreamRow, summaryColumns.dreamOffset),
    roleModel: getCell(layout.summaryRows.roleModelRow, summaryColumns.roleModelOffset)
  };

  return card;
}

function buildSurveyDetail(values, startCol, layout, labelRow) {
  const detail = [];
  for (let row = layout.detailStartRow - 1; row < values.length; row++) {
    const question = values[row]?.[startCol + layout.detailColumns.questionOffset];
    const answer = values[row]?.[startCol + layout.detailColumns.answerOffset];
    if (!question && !answer) {
      continue;
    }
    detail.push({ question: question || `Q${detail.length + 1}`, answer: answer || '' });
  }
  return detail;
}

function getAnketeRows(className) {
  const ss = SpreadsheetApp.openById(CONFIG.spreadsheetId);
  const sheet = ss.getSheetByName(CONFIG.ankete.responseSheetName);
  if (!sheet) {
    throw new Error(`시트 '${CONFIG.ankete.responseSheetName}' 를 찾을 수 없습니다.`);
  }
  const values = sheet.getDataRange().getValues();
  const headers = values[0];
  const classCol = columnToIndex(CONFIG.ankete.classColumn);
  const filtered = values.slice(1).filter((row) => String(row[classCol]) === String(className));
  return { rows: filtered, headers };
}

function buildAnketeTallies(rows, headers) {
  const cfg = CONFIG.ankete;
  const nameCol = columnToIndex(cfg.nameColumn);
  const numberCol = columnToIndex(cfg.numberColumn);
  const tallies = {};

  rows.forEach((row) => {
    const voter = { number: row[numberCol], name: row[nameCol] };
    cfg.fields.forEach((field) => {
      const pick = row[columnToIndex(field.column)];
      if (!pick) return;
      const key = normalizeKey(pick);
      if (!tallies[key]) {
        tallies[key] = {
          student: pick,
          votes: {},
          voters: {}
        };
      }
      tallies[key].votes[field.key] = (tallies[key].votes[field.key] || 0) + 1;
      if (!tallies[key].voters[field.key]) {
        tallies[key].voters[field.key] = [];
      }
      tallies[key].voters[field.key].push(voter);
    });
  });

  return Object.values(tallies).map((entry) => ({
    student: entry.student,
    votes: cfg.fields.reduce((acc, field) => {
      acc[field.key] = entry.votes[field.key] || 0;
      return acc;
    }, {}),
    voters: entry.voters
  }));
}

function buildTopPicks(students) {
  const cfg = CONFIG.ankete;
  const top = {};
  cfg.fields.forEach((field) => {
    const ranked = students
      .map((s) => ({ student: s.student, count: s.votes[field.key] || 0 }))
      .filter((s) => s.count > 0)
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);
    top[field.key] = ranked;
  });
  return top;
}

function columnToIndex(column) {
  let index = 0;
  column.toUpperCase().split('').forEach((char) => {
    index = index * 26 + (char.charCodeAt(0) - 64);
  });
  return index - 1;
}

function normalizeKey(value) {
  return String(value).trim();
}

function validateClassPassword(payload) {
  const correct = CONFIG.classPasswords[payload.className];
  if (!correct) {
    throw new Error('등록되지 않은 반입니다.');
  }
  return String(payload.password).trim() === String(correct);
}
