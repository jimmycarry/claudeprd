import { tool, createSdkMcpServer } from '@anthropic-ai/claude-agent-sdk';
import { z } from 'zod/v4';

/**
 * Custom MCP tools for the agent
 */
export const customTools = createSdkMcpServer({
    name: 'custom-tools',
    version: '1.0.0',
    tools: [
        tool(
            'get_current_time',
            '获取当前日期和时间',
            {
                timezone: z
                    .string()
                    .optional()
                    .describe('时区，例如 Asia/Shanghai，默认为系统时区'),
            },
            async (args) => {
                const now = new Date();
                const options: Intl.DateTimeFormatOptions = {
                    timeZone: args.timezone || undefined,
                    year: 'numeric',
                    month: '2-digit',
                    day: '2-digit',
                    hour: '2-digit',
                    minute: '2-digit',
                    second: '2-digit',
                    hour12: false,
                };
                const formatted = new Intl.DateTimeFormat('zh-CN', options).format(now);
                return {
                    content: [
                        {
                            type: 'text',
                            text: `当前时间: ${formatted}`,
                        },
                    ],
                };
            },
        ),
        tool(
            'calculate',
            '执行简单的数学计算',
            {
                expression: z.string().describe('要计算的数学表达式，例如 "2 + 2" 或 "10 * 5"'),
            },
            async (args) => {
                try {
                    // Simple and safe expression evaluation
                    const sanitized = args.expression.replace(/[^0-9+\-*/().%\s]/g, '');
                    // eslint-disable-next-line no-eval
                    const result = eval(sanitized);
                    return {
                        content: [
                            {
                                type: 'text',
                                text: `${args.expression} = ${result}`,
                            },
                        ],
                    };
                } catch (error) {
                    return {
                        content: [
                            {
                                type: 'text',
                                text: `计算错误: ${error instanceof Error ? error.message : '未知错误'}`,
                            },
                        ],
                        isError: true,
                    };
                }
            },
        ),
        tool(
            'web_search_mock',
            '模拟网络搜索功能（演示用）',
            {
                query: z.string().describe('搜索查询'),
            },
            async (args) => {
                // Mock search results for demonstration
                return {
                    content: [
                        {
                            type: 'text',
                            text: `搜索 "${args.query}" 的模拟结果:\n\n1. 这是第一个搜索结果\n2. 这是第二个搜索结果\n3. 这是第三个搜索结果\n\n(这是演示工具，实际应用中可连接真实搜索API)`,
                        },
                    ],
                };
            },
        ),
    ],
});
