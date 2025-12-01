import { AnalysisSettings } from "./types";

export const ANALYSIS_STEPS: string[] = [
    "接收成片并建立分析框架...",
    "创意总监进行全局审阅...",
    "各专业角色首次完整审阅...",
    "正在进行人设美观度分析...",
    "正在进行画风美学分析...",
    "正在进行剧情连贯性分析...",
    "正在进行分镜设计分析...",
    "正在进行剪辑技巧分析...",
    "正在进行配音质感分析...",
    "正在进行音效质感分析...",
    "正在进行情绪节奏分析...",
    "各维度修改方案制定中...",
    "质量保证专员验证方案可行性...",
    "整合各维度分析结果...",
    "分析报告生成完毕！"
];

export const PROJECT_TYPES = ["动画短片", "vlog", "剧情短片", "广告宣传片", "游戏实录", "教学视频"];
export const TARGET_AUDIENCES = ["大众观众", "Z世代", "儿童与家庭", "行业专家", "女性观众"];
export const ANALYSIS_DEPTH_OPTIONS = [
    { label: "快速分析 (3-5分钟)", value: "快速分析" },
    { label: "标准分析 (10-15分钟)", value: "标准分析" },
    { label: "深度分析 (20-30分钟)", value: "深度分析" },
];

export const DIMENSION_GROUPS = {
    '视觉表现': ['画风美学', '人设美型', '分镜设计'],
    '叙事节奏': ['剧情连贯', '情绪节奏'],
    '技术质感': ['剪辑技巧', '配音质感', '音效质感']
};

export const DIMENSION_DETAILS: Record<string, { icon: string }> = {
    '画风美学': { icon: `<svg xmlns="http://www.w3.org/2000/svg" class="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.5L15.232 5.232z" /></svg>` },
    '人设美型': { icon: `<svg xmlns="http://www.w3.org/2000/svg" class="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>` },
    '分镜设计': { icon: `<svg xmlns="http://www.w3.org/2000/svg" class="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" /><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" /></svg>` },
    '剧情连贯': { icon: `<svg xmlns="http://www.w3.org/2000/svg" class="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" /></svg>` },
    '情绪节奏': { icon: `<svg xmlns="http://www.w3.org/2000/svg" class="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" /><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M1 12h.01M23 12h.01" /></svg>` },
    '剪辑技巧': { icon: `<svg xmlns="http://www.w3.org/2000/svg" class="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14.121 14.121L19 19m-7-7l7-7m-7 7l-2.879 2.879M12 12L9.121 9.121M12 12l2.879-2.879M12 12L9.121 15.121M4 4v5h5" /><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 20v-5h5" /></svg>` },
    '配音质感': { icon: `<svg xmlns="http://www.w3.org/2000/svg" class="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" /></svg>` },
    '音效质感': { icon: `<svg xmlns="http://www.w3.org/2000/svg" class="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.636 5.636a9 9 0 0112.728 0m-12.728 0a5 5 0 017.072 0" /></svg>` }
};

export const ANALYSIS_DIMENSIONS = Object.values(DIMENSION_GROUPS).flat();

const ALL_DIMS_TRUE = ANALYSIS_DIMENSIONS.reduce((acc, dim) => ({ ...acc, [dim]: true }), {});
const ALL_DIMS_FALSE = ANALYSIS_DIMENSIONS.reduce((acc, dim) => ({ ...acc, [dim]: false }), {});

export const RECOMMENDATION_PRESETS = {
    quick: {
        title: "快速优化方案",
        description: "基于动画短片特点，重点优化分镜和节奏。",
        icon: "🚀",
        getSettings: (dims: Record<string, boolean>) => ({ ...dims, '分镜设计': true, '情绪节奏': true, '剪辑技巧': true }),
    },
    quality: {
        title: "专业品质提升",
        description: "全面分析所有维度，提供专业级改进建议。",
        icon: "⭐",
        getSettings: () => ALL_DIMS_TRUE,
    },
    audience: {
        title: "受众适配优化",
        description: "针对大众观众喜好，优化视觉和叙事表现。",
        icon: "🎁",
        getSettings: (dims: Record<string, boolean>) => ({ ...dims, '人设美型': true, '剧情连贯': true }),
    }
};

export const DEFAULT_SETTINGS: AnalysisSettings = {
    projectType: "动画短片",
    targetAudience: "大众观众",
    analysisDepth: "标准分析",
    dimensions: {
        ...ALL_DIMS_FALSE,
        '画风美学': true,
        '人设美型': true,
        '分镜设计': true,
        '剧情连贯': true,
        '情绪节奏': true,
        '剪辑技巧': true,
        '配音质感': false,
        '音效质感': false,
    },
};