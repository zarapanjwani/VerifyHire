const { GoogleGenerativeAI } = require('@google/generative-ai');

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

const getModel = () => genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

const parseJSON = (text) => {
  try {
    const cleaned = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    return JSON.parse(cleaned);
  } catch (e) {
    const match = text.match(/\{[\s\S]*\}/);
    if (match) return JSON.parse(match[0]);
    throw new Error('Failed to parse AI response as JSON');
  }
};

const analyzeJobDescription = async (jobText) => {
  const model = getModel();
  const prompt = `You are a job scam detection expert. Analyze the following job description and return ONLY a JSON object with no markdown formatting.

Job Description:
${jobText}

Return this exact JSON structure:
{
  "riskLevel": "Low|Medium|High|Critical",
  "trustScore": <number 0-100, higher means more trustworthy>,
  "redFlags": ["list of specific red flags found"],
  "positiveSignals": ["list of legitimate signals found"],
  "recommendations": ["actionable recommendations for the job seeker"],
  "summary": "2-3 sentence plain English summary of findings",
  "details": {
    "salaryRealistic": true/false,
    "companyMentioned": true/false,
    "contactEmailLegitimate": true/false,
    "requiresPayment": true/false,
    "requiresPersonalInfo": true/false,
    "jobRoleClarity": "clear|vague|misleading"
  }
}

Red flag indicators to check:
- Requests for registration fees, training fees, or any payment
- Unrealistic salary promises (e.g., $500/day for simple work)
- Gmail/Yahoo/Hotmail used as official company email
- Vague job description with no specific responsibilities
- Requires sharing bank details, SSN, or Aadhaar upfront
- "Work from home and earn lakhs" type language
- No company name, address, or website mentioned
- Urgent hiring with no interview process
- Requests for personal photos

Trust score: 0-30 = Critical scam risk, 31-50 = High risk, 51-70 = Medium risk, 71-85 = Low risk, 86-100 = Appears legitimate`;

  const result = await model.generateContent(prompt);
  const text = result.response.text();
  return parseJSON(text);
};

const verifyRecruiter = async (recruiterData) => {
  const model = getModel();
  const { name, email, company, linkedinUrl } = recruiterData;
  
  const emailDomain = email.split('@')[1] || '';
  const isFreeEmail = ['gmail.com', 'yahoo.com', 'hotmail.com', 'outlook.com', 'rediffmail.com', 'ymail.com'].includes(emailDomain);
  
  const prompt = `You are a recruiter verification expert. Analyze this recruiter's information and return ONLY a JSON object.

Recruiter Information:
- Name: ${name}
- Email: ${email}
- Email Domain: ${emailDomain}
- Uses free email provider: ${isFreeEmail}
- Company: ${company}
- LinkedIn: ${linkedinUrl || 'Not provided'}

Return this exact JSON structure:
{
  "trustScore": <number 0-100>,
  "verificationStatus": "verified|suspicious|unverified|flagged",
  "riskLevel": "Low|Medium|High|Critical",
  "redFlags": ["specific issues found"],
  "positiveSignals": ["legitimate signals"],
  "recommendations": ["what the job seeker should do"],
  "summary": "2-3 sentence assessment",
  "emailAnalysis": {
    "domain": "${emailDomain}",
    "isFreeProvider": ${isFreeEmail},
    "domainLooksLegitimate": true/false,
    "assessment": "brief email assessment"
  }
}

Verification criteria:
- Corporate email domain = positive signal
- Gmail/Yahoo for recruiter = major red flag
- Well-known company name = positive
- LinkedIn provided = positive signal
- Anonymous or vague company = red flag`;

  const result = await model.generateContent(prompt);
  const text = result.response.text();
  return parseJSON(text);
};

const analyzeOfferLetter = async (extractedText) => {
  const model = getModel();
  const prompt = `You are an offer letter fraud detection expert. Analyze this offer letter text and return ONLY a JSON object.

Offer Letter Text:
${extractedText}

Return this exact JSON structure:
{
  "trustScore": <number 0-100>,
  "riskLevel": "Low|Medium|High|Critical",
  "documentChecks": {
    "hasSalary": true/false,
    "hasJoiningDate": true/false,
    "hasCompanyAddress": true/false,
    "hasSignature": true/false,
    "hasRegistrationNumber": true/false,
    "hasEmployeeId": true/false,
    "hasNoticePeriod": true/false
  },
  "redFlags": ["specific issues found in the document"],
  "suspiciousClauses": ["any suspicious text or clauses found"],
  "positiveSignals": ["legitimate elements found"],
  "warnings": ["important warnings for the recipient"],
  "recommendations": ["what to do next"],
  "summary": "2-3 sentence assessment of this offer letter"
}

Check for:
- Missing salary or vague "competitive pay"
- No company address or registration number
- Requests for fees or deposits before joining
- Unusually high salary for the role
- Poor grammar and spelling errors
- Missing HR signature or company stamp
- Suspiciously short joining time (e.g., join tomorrow)
- Requests for bank details before official joining
- No mention of job role or responsibilities`;

  const result = await model.generateContent(prompt);
  const text = result.response.text();
  return parseJSON(text);
};

module.exports = {
  analyzeJobDescription,
  verifyRecruiter,
  analyzeOfferLetter
};
