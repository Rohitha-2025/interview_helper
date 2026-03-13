// Load questions from dataset
let cachedData: any = null;
let cachedAptitudeData: any = null;
let cachedTechnicalData: any = null;

export const loadQuestionsDataset = async () => {
  if (cachedData) return cachedData;
  
  try {
    const response = await fetch('/datasets/questions.json');
    cachedData = await response.json();
    return cachedData;
  } catch (error) {
    console.error('Error loading questions dataset:', error);
    return [];
  }
};

export const loadAptitudeDataset = async () => {
  if (cachedAptitudeData) return cachedAptitudeData;
  
  try {
    const response = await fetch('/datasets/aptitude_questions.json');
    cachedAptitudeData = await response.json();
    return cachedAptitudeData;
  } catch (error) {
    console.error('Error loading aptitude dataset:', error);
    return {};
  }
};

export const loadTechnicalDataset = async () => {
  if (cachedTechnicalData) return cachedTechnicalData;
  
  try {
    const response = await fetch('/datasets/technical_questions.json');
    cachedTechnicalData = await response.json();
    return cachedTechnicalData;
  } catch (error) {
    console.error('Error loading technical dataset:', error);
    return {};
  }
};

export const getAptitudeQuestions = async (limit = 5) => {
  const data = await loadQuestionsDataset();
  const questions: any[] = [];
  
  // Collect aptitude questions from all companies and difficulties
  for (let i = 0; i < data.length && questions.length < limit; i++) {
    const company = data[i];
    if (company.aptitude) {
      // Try easy first, then medium, then hard
      for (const difficulty of ['easy', 'medium', 'hard']) {
        if (questions.length >= limit) break;
        if (company.aptitude[difficulty]) {
          for (const q of company.aptitude[difficulty]) {
            if (questions.length >= limit) break;
            const answerIndex = q.options.indexOf(q.answer);
            questions.push({
              q: q.question,
              options: q.options,
              answer: answerIndex >= 0 ? answerIndex : 0,
              company: company.company,
              difficulty: difficulty
            });
          }
        }
      }
    }
  }
  
  console.log(`Loaded ${questions.length} aptitude questions`);
  return questions.length > 0 ? questions : getDefaultAptitudeQuestions();
};

// Get all 20 aptitude questions for a specific company
export const getAptitudeQuestionsByCompany = async (companyName: string) => {
  const allData = await loadAptitudeDataset();
  
  // Try exact match first
  let companyData = allData[companyName];
  
  // If not found, try case-insensitive match
  if (!companyData) {
    const matchedCompany = Object.keys(allData).find(
      key => key.toLowerCase() === companyName.toLowerCase()
    );
    if (matchedCompany) {
      companyData = allData[matchedCompany];
      console.log(`Found company with case-insensitive match: ${matchedCompany}`);
    }
  }
  
  if (!companyData || !companyData.questions) {
    console.warn(`No aptitude questions found for company: ${companyName}`);
    console.log('Available companies:', Object.keys(allData));
    return getDefaultAptitudeQuestions();
  }
  
  const questions = companyData.questions.map((q: any) => ({
    q: q.q,
    options: q.options,
    answer: q.answer,
    company: companyName
  }));
  
  console.log(`Loaded ${questions.length} aptitude questions for ${companyName}`);
  return questions;
};

// Get all 3 technical questions for a specific company
export const getTechnicalQuestionsByCompany = async (companyName: string) => {
  const allData = await loadTechnicalDataset();
  
  // Try exact match first
  let companyData = allData[companyName];
  
  // If not found, try case-insensitive match
  if (!companyData) {
    const matchedCompany = Object.keys(allData).find(
      key => key.toLowerCase() === companyName.toLowerCase()
    );
    if (matchedCompany) {
      companyData = allData[matchedCompany];
      console.log(`Found company with case-insensitive match: ${matchedCompany}`);
    }
  }
  
  if (!companyData || !companyData.questions) {
    console.warn(`No technical questions found for company: ${companyName}`);
    console.log('Available companies:', Object.keys(allData));
    return getDefaultTechnicalQuestions();
  }
  
  const questions = companyData.questions.map((q: any) => ({
    question: q.question,
    difficulty: q.difficulty,
    input_format: q.input_format,
    output_format: q.output_format,
    testcases: q.testcases,
    company: companyName
  }));
  
  console.log(`Loaded ${questions.length} technical questions for ${companyName}`);
  return questions;
};

export const getTechnicalQuestions = async (limit = 5) => {
  const data = await loadQuestionsDataset();
  const questions: any[] = [];
  
  // Collect technical questions from all companies and difficulties
  for (let i = 0; i < data.length && questions.length < limit; i++) {
    const company = data[i];
    if (company.technical) {
      // Try easy first, then medium, then hard
      for (const difficulty of ['easy', 'medium', 'hard']) {
        if (questions.length >= limit) break;
        if (company.technical[difficulty]) {
          for (const q of company.technical[difficulty]) {
            if (questions.length >= limit) break;
            const answerIndex = q.options.indexOf(q.answer);
            questions.push({
              q: q.question,
              options: q.options,
              answer: answerIndex >= 0 ? answerIndex : 0,
              company: company.company,
              difficulty: difficulty
            });
          }
        }
      }
    }
  }
  
  console.log(`Loaded ${questions.length} technical questions`);
  return questions.length > 0 ? questions : getDefaultTechnicalQuestions();
};

// Fallback defaults if dataset fails to load
const getDefaultAptitudeQuestions = () => [
  { q: "If a train travels 360 km in 4 hours, what is its speed?", options: ["80 km/h", "90 km/h", "100 km/h", "70 km/h"], answer: 1 },
  { q: "What is 25% of 240?", options: ["50", "60", "70", "80"], answer: 1 },
  { q: "A clock shows 3:15. What is the angle between the hands?", options: ["0°", "7.5°", "15°", "22.5°"], answer: 1 },
  { q: "If 5x + 3 = 28, what is x?", options: ["3", "4", "5", "6"], answer: 2 },
  { q: "Find the next number: 2, 6, 12, 20, ?", options: ["28", "30", "32", "36"], answer: 1 },
];

const getDefaultTechnicalQuestions = () => [
  { q: "What is the time complexity of binary search?", options: ["O(n)", "O(log n)", "O(n²)", "O(1)"], answer: 1 },
  { q: "Which data structure uses LIFO principle?", options: ["Queue", "Stack", "Array", "Linked List"], answer: 1 },
  { q: "What does REST stand for?", options: ["Remote End State Transfer", "Representational State Transfer", "Request End String Transfer", "Remote External String Transfer"], answer: 1 },
  { q: "Which sorting algorithm is most efficient for large datasets?", options: ["Bubble Sort", "Quick Sort", "Insertion Sort", "Selection Sort"], answer: 1 },
  { q: "What is the purpose of middleware in Express.js?", options: ["Database connection", "Processing requests/responses", "CSS styling", "HTML templating"], answer: 1 },
];
