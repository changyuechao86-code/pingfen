import { GoogleGenAI, Type } from "@google/genai";
import type { AnalysisSettings } from '../types';
import { ANALYSIS_DIMENSIONS } from '../constants';

// Create the prompt for the Gemini API
const createAnalysisPrompt = (fileName: string, settings: AnalysisSettings) => {
    return `
You are a world-class, professional video production analyst. Your task is to analyze the provided video file ("${fileName}") and generate a detailed, actionable feedback report as a structured JSON object.

**Analysis Context:**
- Project Type: ${settings.projectType}
- Target Audience: ${settings.targetAudience}
- Requested Analysis Dimensions: All available dimensions (${ANALYSIS_DIMENSIONS.join(', ')})
- Requested Analysis Depth: ${settings.analysisDepth}. This dictates the level of detail.
  - "快速分析": Provide 2-3 concise points.
  - "标准分析": Provide 4-5 detailed points.
  - "深度分析": Provide 6-8 in-depth points with professional reasoning.

**Instructions:**
1.  Analyze the video based on the provided context for ALL requested dimensions.
2.  **Critical Applicability Rule:** For each dimension, first determine if it is applicable to the video. For example, '配音质感' is not applicable if there is no dialogue or voice-over, and '音效质感' is not applicable if there are no distinct sound effects.
    - If a dimension is applicable, set \`is_applicable\` to \`true\` in the JSON output.
    - If a dimension is NOT applicable, set \`is_applicable\` to \`false\`.
3.  For each dimension:
    - If \`is_applicable\` is \`true\`, provide a score from 0-100, identify problems, and give suggestions.
    - If \`is_applicable\` is \`false\`, you MUST set \`score\` to 0, set \`problems_found\` to \`["视频中未检测到相关内容。"]\`, and \`optimization_suggestions\` to \`[]\`.
4.  **Scoring Rule:** The final \`overall_score\` MUST be calculated as the average of ONLY the dimensions where \`is_applicable\` is \`true\`. Exclude non-applicable dimensions from the average.
5.  Provide a comprehensive summary of the analysis.
6.  You MUST generate a valid JSON object that strictly adheres to the provided schema. Do not output any text or markdown outside of the JSON structure.
`;
};

// Define the strict schema for the JSON output
const analysisReportSchema = {
    type: Type.OBJECT,
    properties: {
        overall_evaluation: {
            type: Type.OBJECT,
            properties: {
                overall_score: { type: Type.NUMBER, description: "综合评分 (0-100)" },
                summary: { type: Type.STRING, description: "对视频的综合评价和核心总结。" },
            },
            required: ["overall_score", "summary"],
        },
        detailed_analysis: {
            type: Type.ARRAY,
            items: {
                type: Type.OBJECT,
                properties: {
                    dimension: { type: Type.STRING, description: "分析维度, 例如 '角色刻画' 或 '动作指令'." },
                    score: { type: Type.NUMBER, description: "该维度的评分 (0-100)." },
                    is_applicable: { type: Type.BOOLEAN, description: "该维度是否适用于此视频。例如，如果没有配音，'配音质感'则不适用。" },
                    problems_found: {
                        type: Type.ARRAY,
                        items: { type: Type.STRING },
                        description: "发现的主要问题列表。"
                    },
                    optimization_suggestions: {
                        type: Type.ARRAY,
                        items: {
                            type: Type.OBJECT,
                            properties: {
                                title: { type: Type.STRING, description: "优化建议的概括性标题。" },
                                solution: { type: Type.STRING, description: "具体的解决方案或修改方法。" },
                                effect: { type: Type.STRING, description: "实施该方案后预期的积极效果。" },
                                difficulty: { type: Type.STRING, enum: ['低', '中', '高'], description: "实施该建议的难度。" },
                            },
                             required: ["title", "solution", "effect", "difficulty"],
                        },
                         description: "具体的优化建议列表。"
                    },
                },
                required: ["dimension", "score", "is_applicable", "problems_found", "optimization_suggestions"],
            },
        },
    },
    required: ["overall_evaluation", "detailed_analysis"],
};


// Helper function to convert a File object to a GoogleGenerativeAI.Part object.
async function fileToGenerativePart(file: File) {
  const base64EncodedDataPromise = new Promise<string>((resolve) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve((reader.result as string).split(',')[1]);
    reader.readAsDataURL(file);
  });
  return {
    inlineData: { data: await base64EncodedDataPromise, mimeType: file.type },
  };
}


export const analyzeVideo = async (
    videoFile: File, 
    settings: AnalysisSettings,
    onStreamUpdate: (streamedText: string) => void
): Promise<string> => {
  console.log(`Starting JSON analysis for: ${videoFile.name} with settings:`, settings);
  
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  try {
    const videoPart = await fileToGenerativePart(videoFile);
    const prompt = createAnalysisPrompt(videoFile.name, settings);
    
    // Using a more capable model for reliable complex JSON generation
    const stream = await ai.models.generateContentStream({
        model: 'gemini-2.5-pro',
        contents: { parts: [videoPart, {text: prompt}] },
        config: {
            responseMimeType: "application/json",
            responseSchema: analysisReportSchema,
        }
    });

    let fullResponseText = "";
    for await (const chunk of stream) {
        const chunkText = chunk.text;
        if (chunkText) {
            fullResponseText += chunkText;
            onStreamUpdate(fullResponseText);
        }
    }

    console.log("Gemini Final JSON Response:", fullResponseText);

    if (!fullResponseText) {
        throw new Error("API returned an empty response.");
    }
    
    return fullResponseText;

  } catch (error) {
    console.error("Error during Gemini API call:", error);
    if (error instanceof Error) {
        if (error.message.includes('SAFETY')) {
             throw new Error("分析被安全设置阻止。视频内容可能违反了相关政策。");
        }
    }
    throw new Error("AI分析失败。这可能是由于视频文件问题、网络连接或API限制。请稍后重试或检查控制台了解详情。");
  }
};