import express from 'express';
import { execSync, spawnSync } from 'child_process';
import path from 'path';
import fs from 'fs';
import os from 'os';

const router = express.Router();

/**
 * Language to command mapping
 */
const LANGUAGE_MAP = {
  python: 'python',
  javascript: 'javascript',
  cpp: 'cpp',
  java: 'java',
  c: 'c'
};

/**
 * Get file extension for each language
 */
function getFileExtension(language) {
  const extensions = {
    python: 'py',
    javascript: 'js',
    cpp: 'cpp',
    java: 'java',
    c: 'c'
  };
  return extensions[language] || '';
}

/**
 * Execute code using Node's child_process (local execution, no external API)
 * Safe for simple scripts with timeout protection
 */
function executeCodeLocally(language, code, input = '', timeout = 30000) {
  // Create temp file
  const tempDir = os.tmpdir();
  const filename = `code_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  const ext = getFileExtension(language);
  const filepath = path.join(tempDir, `${filename}.${ext}`);

  try {
    // Write code to temp file
    fs.writeFileSync(filepath, code, 'utf8');

    let result;
    let command, args;
    let compiledFile = null;

    switch (language) {
      case 'python':
        command = 'python';
        args = [filepath];
        break;
      case 'javascript':
        command = 'node';
        args = [filepath];
        break;
      case 'cpp':
        compiledFile = path.join(tempDir, `${filename}.exe`);
        try {
          execSync(`g++ "${filepath}" -o "${compiledFile}"`, { 
            timeout: timeout,
            encoding: 'utf8',
            stdio: 'pipe'
          });
        } catch (compileError) {
          const errorMsg = compileError.stderr || compileError.stdout || compileError.message || 'Compilation failed';
          return {
            stdout: '',
            stderr: errorMsg,
            error: 'Compilation error'
          };
        }
        command = compiledFile;
        args = [];
        break;
      case 'c':
        compiledFile = path.join(tempDir, `${filename}.exe`);
        try {
          execSync(`gcc "${filepath}" -o "${compiledFile}"`, { 
            timeout: timeout,
            encoding: 'utf8',
            stdio: 'pipe'
          });
        } catch (compileError) {
          const errorMsg = compileError.stderr || compileError.stdout || compileError.message || 'Compilation failed';
          return {
            stdout: '',
            stderr: errorMsg,
            error: 'Compilation error'
          };
        }
        command = compiledFile;
        args = [];
        break;
      case 'java':
        const className = 'Main';
        const javaFile = path.join(tempDir, `${className}.java`);
        fs.writeFileSync(javaFile, code, 'utf8');
        try {
          execSync(`javac "${javaFile}"`, {
            timeout: timeout,
            cwd: tempDir,
            encoding: 'utf8',
            stdio: 'pipe'
          });
        } catch (compileError) {
          const errorMsg = compileError.stderr || compileError.stdout || compileError.message || 'Compilation failed';
          return {
            stdout: '',
            stderr: errorMsg,
            error: 'Compilation error'
          };
        }
        command = 'java';
        args = ['-cp', tempDir, className];
        break;
      default:
        throw new Error(`Unsupported language: ${language}`);
    }

    // Execute code
    try {
      result = spawnSync(command, args, {
        input: input,
        encoding: 'utf8',
        timeout: timeout,
        maxBuffer: 10 * 1024 * 1024, // 10MB buffer
        stdio: ['pipe', 'pipe', 'pipe']
      });

      if (result.error && result.error.code === 'ETIMEDOUT') {
        return {
          stdout: result.stdout || '',
          stderr: 'Execution timeout exceeded',
          error: 'Timeout'
        };
      }

      return {
        stdout: result.stdout || '',
        stderr: result.stderr || '',
        error: result.error ? result.error.message : null
      };
    } catch (execError) {
      return {
        stdout: '',
        stderr: execError instanceof Error ? execError.message : String(execError),
        error: 'Execution failed'
      };
    }
  } finally {
    // Cleanup temp files
    try {
      if (fs.existsSync(filepath)) {
        fs.unlinkSync(filepath);
      }
      if (language === 'cpp' || language === 'c') {
        const exePath = filepath.replace(ext, 'exe');
        if (fs.existsSync(exePath)) {
          fs.unlinkSync(exePath);
        }
      }
      if (language === 'java') {
        const javaFile = path.join(os.tmpdir(), 'Main.java');
        const classFile = path.join(os.tmpdir(), 'Main.class');
        if (fs.existsSync(javaFile)) fs.unlinkSync(javaFile);
        if (fs.existsSync(classFile)) fs.unlinkSync(classFile);
      }
    } catch (cleanupError) {
      // Ignore cleanup errors
      console.warn('Cleanup error:', cleanupError.message);
    }
  }
}

/**
 * POST /api/execute/code
 * 
 * Executes code against multiple test cases using local execution
 * 
 * Request body:
 * {
 *   language: string (python|javascript|cpp|java|c)
 *   code: string (source code)
 *   testCases: [
 *     { input: string, expectedOutput: string },
 *     ...
 *   ]
 * }
 * 
 * Response:
 * {
 *   success: boolean
 *   results: [
 *     {
 *       testCaseNumber: number
 *       input: string
 *       expectedOutput: string
 *       actualOutput: string
 *       passed: boolean
 *       error?: string (if execution failed)
 *     },
 *     ...
 *   ]
 *   totalPassed: number
 *   totalTests: number
 * }
 */
router.post('/code', async (req, res) => {
  try {
    const { language, code, testCases } = req.body;

    // Validate input
    if (!language || !code || !testCases || !Array.isArray(testCases)) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields: language, code, and testCases array'
      });
    }

    if (!LANGUAGE_MAP[language]) {
      return res.status(400).json({
        success: false,
        error: `Unsupported language: ${language}. Supported: ${Object.keys(LANGUAGE_MAP).join(', ')}`
      });
    }

    if (testCases.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'At least one test case is required'
      });
    }

    console.log(`\n📝 Executing ${language} code with ${testCases.length} test case(s) using local execution`);
    console.log(`Code length: ${code.length} characters`);

    // Execute code for each test case
    const results = [];
    let totalPassed = 0;

    for (let i = 0; i < testCases.length; i++) {
      const testCase = testCases[i];
      console.log(`\n--- Test Case ${i + 1} ---`);
      console.log('Input:', testCase.input);
      console.log('Expected:', testCase.expectedOutput);

      try {
        // Execute code with this test case's input
        const result = executeCodeLocally(language, code, testCase.input, 30000);

        console.log('Execution result:', result);

        // Extract output
        let actualOutput = '';
        let hasError = false;
        let errorMessage = '';

        // Check for errors - check error AND stderr for detailed messages
        if (result.error) {
          hasError = true;
          // Include both error and stderr details if available
          const details = result.stderr ? `${result.error}: ${result.stderr}` : result.error;
          errorMessage = details;
          console.error('Execution error:', errorMessage);
        } else if (result.stderr && result.stderr.trim()) {
          hasError = true;
          errorMessage = result.stderr;
          console.error('Runtime/Compilation error:', errorMessage);
        } else if (result.stdout) {
          actualOutput = result.stdout.trim();
          console.log('Output:', actualOutput);
        } else {
          hasError = true;
          errorMessage = 'No output produced by the code';
          console.warn('No output');
        }

        // Compare with expected output
        const expectedOutput = testCase.expectedOutput.trim();
        const passed = !hasError && actualOutput === expectedOutput;

        if (passed) {
          totalPassed++;
          console.log('✅ PASSED');
        } else {
          console.log('❌ FAILED');
          console.log(`Expected: "${expectedOutput}"`);
          console.log(`Got: "${actualOutput}"`);
        }

        // Add result
        results.push({
          testCaseNumber: i + 1,
          input: testCase.input,
          expectedOutput: expectedOutput,
          actualOutput: actualOutput,
          passed: passed,
          error: errorMessage || undefined
        });
      } catch (error) {
        console.error(`Test case ${i + 1} execution error:`, error.message);

        results.push({
          testCaseNumber: i + 1,
          input: testCase.input,
          expectedOutput: testCase.expectedOutput.trim(),
          actualOutput: '',
          passed: false,
          error: error instanceof Error ? error.message : String(error)
        });
      }
    }

    console.log(`\n✅ Execution complete: ${totalPassed}/${testCases.length} tests passed\n`);

    // Return structured response
    res.json({
      success: true,
      results: results,
      totalPassed: totalPassed,
      totalTests: testCases.length
    });
  } catch (error) {
    console.error('❌ Code execution error:', error);
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Code execution failed'
    });
  }
});



/**
 * GET /api/execute/languages
 * 
 * Returns list of supported programming languages
 * 
 * Response:
 * {
 *   languages: ['python', 'javascript', 'cpp', 'java', 'c']
 * }
 */
router.get('/languages', (req, res) => {
  res.json({
    languages: Object.keys(LANGUAGE_MAP)
  });
});

/**
 * POST /api/execute/single
 * 
 * Executes code once with a single input (for quick testing)
 * 
 * Request body:
 * {
 *   language: string
 *   code: string
 *   input: string (optional)
 * }
 * 
 * Response:
 * {
 *   success: boolean
 *   stdout: string
 *   stderr: string
 *   error?: string
 * }
 */
router.post('/single', async (req, res) => {
  try {
    const { language, code, input } = req.body;

    if (!language || !code) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields: language and code'
      });
    }

    if (!LANGUAGE_MAP[language]) {
      return res.status(400).json({
        success: false,
        error: `Unsupported language: ${language}`
      });
    }

    console.log(`\n🔧 Quick execution of ${language} code using local execution`);

    const result = executeCodeLocally(language, code, input || '', 30000);
    console.log('Execution result:', result);

    res.json({
      success: true,
      stdout: result.stdout || '',
      stderr: result.stderr || '',
      error: result.error || undefined
    });
  } catch (error) {
    console.error('❌ Single execution error:', error);
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Execution failed'
    });
  }
});

export default router;

