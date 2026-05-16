const express = require('express');
const multer = require('multer');
const pdfParse = require('pdf-parse');
const authMiddleware = require('../middleware/auth');
const Analysis = require('../models/Analysis');
const { analyzeResume } = require('../utils/gemini');

const router = express.Router();

// Multer config - store in memory, only accept PDFs, max 5MB
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf') {
      cb(null, true);
    } else {
      cb(new Error('Only PDF files are accepted'), false);
    }
  },
});

// POST /api/resume/analyze
// Upload PDF + job description → get AI analysis
router.post('/analyze', authMiddleware, upload.single('resume'), async (req, res) => {
  try {
    const { jobDescription, jobTitle } = req.body;

    if (!req.file) {
      return res.status(400).json({ message: 'Please upload your resume as a PDF' });
    }
    if (!jobDescription || jobDescription.trim().length < 50) {
      return res.status(400).json({ message: 'Please provide a proper job description (min 50 characters)' });
    }

    // Extract text from the uploaded PDF
    const pdfData = await pdfParse(req.file.buffer);
    const resumeText = pdfData.text.trim();

    if (!resumeText || resumeText.length < 100) {
      return res.status(400).json({
        message: 'Could not extract text from this PDF. Please use a text-based PDF (not a scanned image).',
      });
    }

    // Call Gemini API for analysis
    const aiResult = await analyzeResume(resumeText, jobDescription, jobTitle);

    // Save analysis to database
    const analysis = new Analysis({
      userId: req.user.id,
      jobTitle: jobTitle || 'Not specified',
      jobDescription: jobDescription.trim(),
      resumeText,
      atsScore: aiResult.atsScore,
      matchedSkills: aiResult.matchedSkills || [],
      missingSkills: aiResult.missingSkills || [],
      suggestions: aiResult.suggestions || [],
      optimizedKeywords: aiResult.optimizedKeywords || [],
      summary: aiResult.summary || '',
    });

    await analysis.save();

    res.json({ success: true, data: analysis });
  } catch (err) {
    console.error('Analysis error:', err);
    if (err.message.includes('JSON')) {
      return res.status(500).json({ message: 'AI response parsing failed. Please try again.' });
    }
    res.status(500).json({ message: err.message || 'Analysis failed. Please try again.' });
  }
});

// GET /api/resume/history
// Get logged-in user's past analyses
router.get('/history', authMiddleware, async (req, res) => {
  try {
    const analyses = await Analysis.find({ userId: req.user.id })
      .select('jobTitle atsScore matchedSkills missingSkills createdAt')
      .sort({ createdAt: -1 });

    res.json(analyses);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to fetch history' });
  }
});

// GET /api/resume/recruiter/all
// Recruiter only - see all candidates ranked by ATS score
router.get('/recruiter/all', authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== 'recruiter') {
      return res.status(403).json({ message: 'Access denied. Recruiter only.' });
    }

    const analyses = await Analysis.find()
      .select('-resumeText')
      .populate('userId', 'name email')
      .sort({ atsScore: -1 });

    res.json(analyses);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to fetch candidate data' });
  }
});

// GET /api/resume/:id
// Get a single analysis by ID
router.get('/:id', authMiddleware, async (req, res) => {
  try {
    const analysis = await Analysis.findOne({
      _id: req.params.id,
      userId: req.user.id,
    });

    if (!analysis) {
      return res.status(404).json({ message: 'Analysis not found' });
    }

    res.json(analysis);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to fetch analysis' });
  }
});

// DELETE /api/resume/:id
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const analysis = await Analysis.findOneAndDelete({
      _id: req.params.id,
      userId: req.user.id,
    });

    if (!analysis) {
      return res.status(404).json({ message: 'Analysis not found' });
    }

    res.json({ message: 'Analysis deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete analysis' });
  }
});

module.exports = router;
