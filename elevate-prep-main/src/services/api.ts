const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:5000/api';

// Auth Service
export const authService = {
  signup: async (email: string, password: string, username: string) => {
    try {
      console.log('Making signup request to:', `${API_BASE_URL}/auth/signup`);
      const response = await fetch(`${API_BASE_URL}/auth/signup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, username }),
      });

      if (!response.ok) {
        console.error('Signup response not ok:', response.status);
      }

      const data = await response.json();
      console.log('Signup response:', data);
      return data;
    } catch (error) {
      console.error('Signup fetch error:', error);
      return { error: error.message || 'Failed to connect to server' };
    }
  },

  signin: async (email: string, password: string) => {
    try {
      console.log('Making signin request to:', `${API_BASE_URL}/auth/signin`);
      const response = await fetch(`${API_BASE_URL}/auth/signin`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      if (!response.ok) {
        console.error('Signin response not ok:', response.status);
      }

      const data = await response.json();
      console.log('Signin response:', data);
      return data;
    } catch (error) {
      console.error('Signin fetch error:', error);
      return { error: error.message || 'Failed to connect to server' };
    }
  },

  signout: async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/signout`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });
      return response.json();
    } catch (error) {
      console.error('Signout fetch error:', error);
      return { error: error.message || 'Failed to connect to server' };
    }
  },
};

// Quiz Service
export const quizService = {
  saveResult: async (user_id: string, quiz_type: string, score: number, total_questions: number) => {
    try {
      console.log('Saving quiz result:', { user_id, quiz_type, score, total_questions });
      if (!user_id) {
        throw new Error('user_id is required');
      }
      const response = await fetch(`${API_BASE_URL}/quiz/save-result`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user_id, quiz_type, score, total_questions }),
      });

      const data = await response.json();
      console.log('Backend response status:', response.status);
      console.log('Backend response data:', data);

      if (!response.ok) {
        console.error('Save result error (not ok):', response.status, data);
        throw new Error(data.error || `Error ${response.status}: Failed to save result`);
      }
      console.log('Quiz result saved successfully:', data);
      return data;
    } catch (error) {
      console.error('Error in saveResult:', error);
      return { error: error instanceof Error ? error.message : String(error) };
    }
  },

  getResults: async (user_id: string) => {
    const response = await fetch(`${API_BASE_URL}/quiz/results/${user_id}`);
    return response.json();
  },

  getStats: async (user_id: string) => {
    const response = await fetch(`${API_BASE_URL}/quiz/stats/${user_id}`);
    return response.json();
  },
};

// Profile Service
export const profileService = {
  getProfile: async (user_id: string) => {
    const response = await fetch(`${API_BASE_URL}/profile/${user_id}`);
    return response.json();
  },

  updateProfile: async (user_id: string, data: any) => {
    const response = await fetch(`${API_BASE_URL}/profile/${user_id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return response.json();
  },

  saveSetup: async (user_id: string, setup: any) => {
    const response = await fetch(`${API_BASE_URL}/profile/${user_id}/setup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(setup),
    });
    return response.json();
  },
};

// Interview Service
export const interviewService = {
  saveResponse: async (user_id: string, question: string, response: string, category: string = 'gd') => {
    const apiResponse = await fetch(`${API_BASE_URL}/interview/save-response`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ user_id, question, response, category }),
    });
    return apiResponse.json();
  },

  getResponses: async (user_id: string, category?: string) => {
    let url = `${API_BASE_URL}/interview/responses/${user_id}`;
    if (category) {
      url += `?category=${category}`;
    }
    const response = await fetch(url);
    return response.json();
  },

  getStats: async (user_id: string) => {
    const response = await fetch(`${API_BASE_URL}/interview/stats/${user_id}`);
    return response.json();
  },

  deleteResponse: async (response_id: string) => {
    const response = await fetch(`${API_BASE_URL}/interview/${response_id}`, {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
    });
    return response.json();
  },
};
// Code Execution Service
export const executeService = {
  /**
   * Execute code against multiple test cases
   * @param language Programming language (python|javascript|cpp|java|c)
   * @param code Source code to execute
   * @param testCases Array of {input, expectedOutput}
   */
  executeCode: async (
    language: string,
    code: string,
    testCases: Array<{ input: string; expectedOutput: string }>
  ) => {
    try {
      const response = await fetch(`${API_BASE_URL}/execute/code`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          language,
          code,
          testCases
        })
      });

      if (!response.ok) {
        return {
          success: false,
          error: `HTTP ${response.status}: Failed to execute code`
        };
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error("Execution error:", error);
      return {
        success: false,
        error: error instanceof Error ? error.message : "Failed to execute code"
      };
    }
  },

  /**
   * Quick code execution with single input
   */
  executeSingle: async (
    language: string,
    code: string,
    input: string = ''
  ) => {
    try {
      const response = await fetch(`${API_BASE_URL}/execute/single`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          language,
          code,
          input
        })
      });

      if (!response.ok) {
        return {
          success: false,
          error: `HTTP ${response.status}`
        };
      }

      return await response.json();
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to execute code'
      };
    }
  },

  /**
   * Get list of supported languages
   */
  getSupportedLanguages: async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/execute/languages`);
    } catch (error) {
      return { languages: ['python', 'javascript', 'cpp', 'java', 'c'] };
    }
  }
};

// Stats Service
export const statsService = {
  getUserStats: async (userId: string) => {
    try {
      if (!userId) throw new Error('user_id is required');
      const response = await fetch(`${API_BASE_URL}/stats/${userId}`);
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || `Error ${response.status}: Failed to fetch stats`);
      }
      return await response.json();
    } catch (error) {
      console.error('Error in getUserStats:', error);
      return { error: error instanceof Error ? error.message : String(error) };
    }
  },

  updateUserStats: async (userId: string, statsData: any) => {
    try {
      if (!userId) throw new Error('user_id is required');
      const response = await fetch(`${API_BASE_URL}/stats/update`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: userId,
          tests_taken: statsData.testsTaken,
          current_streak: statsData.currentStreak,
          best_aptitude_time: statsData.bestAptitudeTime,
          questions_solved: statsData.questionsSolved,
          credits_available: statsData.creditsAvailable,
          last_test_date: statsData.lastTestDate
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || `Error ${response.status}: Failed to update stats`);
      }
      return await response.json();
    } catch (error) {
      console.error('Error in updateUserStats:', error);
      return { error: error instanceof Error ? error.message : String(error) };
    }
  }
};