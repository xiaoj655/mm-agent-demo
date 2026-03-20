// Monitor scenario definitions

export interface MonitorScenario {
	id: string;
	name: string;
	icon: string;
	prompt: string;
	description: string;
}

export const PRESET_SCENARIOS: MonitorScenario[] = [
	{
		id: 'general',
		name: '通用场景描述',
		icon: '🔍',
		prompt: '用中文一句话描述画面内容。只说最关键的信息，不超过30字。',
		description: '描述画面中看到的所有内容'
	},
	{
		id: 'safety',
		name: '安全监控',
		icon: '⚠️',
		prompt: '用中文判断画面是否安全。格式：「安全」或「风险：原因」。不超过15字。',
		description: '检测摔倒、受伤或危险状态'
	},
	{
		id: 'water',
		name: '水杯监控',
		icon: '💧',
		prompt: '用中文看画面中有没有杯子，水还剩多少。格式：「水位：满/多/半/少/空」或「无杯子」。不超过10字。',
		description: '检测杯中水位，提醒是否该去接水'
	},
	{
		id: 'focus',
		name: '专注度分析',
		icon: '🧠',
		prompt: '用中文判断画面中人的专注程度。只回答：「专注」「一般」「分心」三选一，加一个最短的理由。不超过15字。',
		description: '分析人物是否在专注工作/学习'
	},
	{
		id: 'count',
		name: '人数统计',
		icon: '👥',
		prompt: '用中文回答画面里有几个人。格式：「N人」。没有人就说「0人」。不超过5字。',
		description: '统计画面中的人数和位置'
	},
	{
		id: 'emotion',
		name: '情绪识别',
		icon: '🎭',
		prompt: '用中文判断画面中人的情绪。只回答一个词：开心/平静/疲倦/焦虑/专注/困惑。看不清就说「不确定」。不超过5字。',
		description: '分析画面中人物的表情和情绪'
	}
];
