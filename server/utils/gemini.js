const { GoogleGenerativeAI } = require('@google/generative-ai');

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

const analyzeResume = async (resumeText, jobDescription, jobTitle) => {
  const model = genAI.getGenerativeModel({
  model: "gemini-2.5-flash",
});


  const prompt = `You are an expert ATS (Applicant Tracking System) analyzer and career coach.

Analyze the following resume against the provided job description.

Job Title: ${jobTitle || 'Not specified'}

Job Description:
${jobDescription}

Resume Text:
${resumeText}

Provide a detailed analysis and return ONLY a valid JSON object. No markdown, no extra text.
Use this exact structure:
{
  "atsScore": <integer from 0 to 100 based on how well resume matches the job>,
  "matchedSkills": [<skills and keywords present in BOTH the resume and job description>],
  "missingSkills": [<important skills/keywords in job description that are NOT in resume>],
  "suggestions": [
    <5 specific, actionable suggestions to improve the resume for this job>
  ],
  "optimizedKeywords": [<12-15 high-value keywords from job description to incorporate in resume>],
  "summary": "<A concise 2-3 sentence assessment of the candidate's fit for this role>"
}`;

  const result = await model.generateContent(prompt);
  const responseText = result.response.text();

  // Clean response and parse JSON
  const cleaned = responseText.replace(/```json|```/g, '').trim();
  const parsed = JSON.parse(cleaned);

  return parsed;
};

module.exports = { analyzeResume };
