import { anthropic } from '@ai-sdk/anthropic';
import { google } from '@ai-sdk/google';
import { Injectable, Logger } from '@nestjs/common';
import {
	generateObject,
	generateText,
	hasToolCall,
	isStepCount,
	type LanguageModel,
	type ModelMessage,
	type ToolSet,
} from 'ai';
import { config } from 'src/common/env-config';
import type { z } from 'zod';

const DEFAULT_MAX_STEPS = 8;

export type LlmFilePart = {
	data: Buffer;
	mediaType: string;
	filename?: string;
};

type ToolAgentParams = {
	system: string;
	prompt: string;
	tools: ToolSet;
	stopToolName: string;
	maxSteps?: number;
};

@Injectable()
export class LlmService {
	private readonly logger = new Logger(LlmService.name);
	private readonly model: LanguageModel | null = this.resolveModel();

	get isConfigured(): boolean {
		if (!this.model) {
			return false;
		}
		switch (config.llm.provider) {
			case 'google':
				return Boolean(config.llm.googleApiKey);
			case 'anthropic':
				return Boolean(config.llm.anthropicApiKey);
			case 'openai':
				return Boolean(config.llm.openaiApiKey);
			default:
				return false;
		}
	}

	async runToolAgent(
		params: ToolAgentParams
	): Promise<Record<string, unknown> | null> {
		if (!this.model) {
			return null;
		}

		const { steps } = await generateText({
			model: this.model,
			system: params.system,
			prompt: params.prompt,
			tools: params.tools,
			stopWhen: [
				isStepCount(params.maxSteps ?? DEFAULT_MAX_STEPS),
				hasToolCall(params.stopToolName),
			],
		});

		const submitted = steps
			.flatMap((step) => step.toolCalls)
			.find((call) => call.toolName === params.stopToolName);

		return submitted ? (submitted.input as Record<string, unknown>) : null;
	}

	async generateStructured<T>(params: {
		system: string;
		prompt: string;
		schema: z.ZodType<T>;
		files?: LlmFilePart[];
	}): Promise<T | null> {
		if (!this.model) {
			return null;
		}

		const hasFiles = Boolean(params.files?.length);
		const messages: ModelMessage[] | undefined = hasFiles
			? [
					{
						role: 'user',
						content: [
							{ type: 'text', text: params.prompt },
							...(params.files ?? []).map((file) => ({
								type: 'file' as const,
								data: file.data,
								mediaType: file.mediaType,
								filename: file.filename,
							})),
						],
					},
				]
			: undefined;

		const { object } = await generateObject({
			model: this.model,
			system: params.system,
			schema: params.schema,
			...(messages ? { messages } : { prompt: params.prompt }),
		});

		return object;
	}

	private resolveModel(): LanguageModel | null {
		switch (config.llm.provider) {
			case 'anthropic':
				return anthropic(config.llm.modelId);
			case 'google':
				return google(config.llm.modelId);
			default:
				this.logger.error(
					`LLM provider "${config.llm.provider}" is not wired — install its @ai-sdk package and add a case in resolveModel().`
				);
				return null;
		}
	}
}
