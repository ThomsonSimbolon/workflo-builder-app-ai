import { Request, Response } from 'express';
import { generateWorkflowWithGemini } from '../services/aiService';

/**
 * Generate a complete workflow graph from natural language prompt using Gemini 2.5 Flash
 */
export const generateWorkflow = async (req: Request, res: Response) => {
  try {
    const { prompt } = req.body;

    if (!prompt || typeof prompt !== 'string' || prompt.trim().length === 0) {
      res.status(400).json({
        success: false,
        error: { code: 'INVALID_PROMPT', message: 'Please provide a valid text prompt for AI generation' },
      });
      return;
    }

    const userId = req.user?.id;
    console.log(`[AI] Generating workflow using Gemini 2.5 Flash for prompt: "${prompt}"`);

    const graph = await generateWorkflowWithGemini(prompt.trim(), userId);

    res.json({
      success: true,
      message: 'Workflow generated successfully by Gemini 2.5 Flash',
      graph,
    });
  } catch (error: any) {
    console.error('AI Generation Error:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'AI_GENERATION_FAILED',
        message: error.message || 'Failed to generate workflow with Gemini 2.5 Flash',
      },
    });
  }
};

/**
 * AI Copilot assistance for modifying existing canvas workflow
 */
export const copilotAssist = async (req: Request, res: Response) => {
  try {
    const { instruction, currentGraph } = req.body;

    if (!instruction) {
      res.status(400).json({
        success: false,
        error: { code: 'INVALID_INSTRUCTION', message: 'Instruction is required for AI Copilot' },
      });
      return;
    }

    const userId = req.user?.id;
    const combinedPrompt = `Modify the following workflow graph based on user instruction: "${instruction}".
Current Graph Context: ${JSON.stringify(currentGraph || {})}`;

    const graph = await generateWorkflowWithGemini(combinedPrompt, userId);

    res.json({
      success: true,
      message: 'Workflow updated by AI Copilot',
      graph,
    });
  } catch (error: any) {
    console.error('AI Copilot Error:', error);
    res.status(500).json({
      success: false,
      error: { code: 'AI_COPILOT_FAILED', message: error.message || 'Failed to apply AI Copilot modifications' },
    });
  }
};
