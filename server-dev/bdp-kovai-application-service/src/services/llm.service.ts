import { BDFLLMModelName, BDFLLMService, ChatRole, IBDFLLMConfig, IBDFProviderConfig, StopReason } from "@bd-framework/bdf-ai-core";
import { Utils } from "@bd-framework/bdf-core";

export const LLM_CONFIG: IBDFLLMConfig = {
  model_name: BDFLLMModelName.claude_sonnet_4_6,
  request_tokens_in_k: 8,
  response_tokens_in_k: 2,
  temperature: 1,
  reasoning: false,
  timeout_seconds: 30,
};

export interface LlmJsonAnswer {
  value: any;
  input_tokens: number;
  output_tokens: number;
}

/** The one place the tools reach the LLM: the framework's BDFLLMService on AWS Bedrock, as bde-oracle-service uses it. */
export class LlmClient {
  private static llm: BDFLLMService;

  /** Why the LLM cannot be used, or undefined when it can. */
  public static Unavailable(): string {
    if (Utils.IsNullOrEmpty(process.env.LLM_BEDROCK_REGION) || Utils.IsNullOrEmpty(process.env.LLM_BEDROCK_IAM_KEY) || Utils.IsNullOrEmpty(process.env.LLM_BEDROCK_IAM_SECRET)) {
      return "LLM_BEDROCK_REGION, LLM_BEDROCK_IAM_KEY and LLM_BEDROCK_IAM_SECRET are not all set";
    }
    return undefined;
  }

  /** One system prompt and one user message in, the JSON object in the model's answer out. Throws with a short reason on any failure. config: for a call that needs a longer answer than the tools' default. */
  public static async AskJson(system_prompt: string, user_message: string, config: IBDFLLMConfig = LLM_CONFIG): Promise<LlmJsonAnswer> {
    const unavailable = LlmClient.Unavailable();
    if (unavailable) {
      throw new Error(unavailable);
    }
    if (!LlmClient.llm) {
      const credential = { AWS_REGION: process.env.LLM_BEDROCK_REGION, IAM_KEY: process.env.LLM_BEDROCK_IAM_KEY, IAM_SECRET: process.env.LLM_BEDROCK_IAM_SECRET } as IBDFProviderConfig;
      LlmClient.llm = new BDFLLMService("AWS_BEDROCK", credential, LLM_CONFIG, undefined, false, false);
    }
    const answer = await LlmClient.llm.Chat({ role: ChatRole.USER, content: user_message }, [{ role: ChatRole.SYSTEM, content: system_prompt }], undefined, config);
    if (!Utils.IsNull(answer?.error) || Utils.IsNull(answer?.result)) {
      throw new Error(`the LLM call failed: ${answer?.error?.message || "no result"}`);
    }
    if (answer.result.stop_reason === StopReason.CONTENT_FILTERED || answer.result.stop_reason === StopReason.GUARDRAIL_INTERVENED) {
      throw new Error("the model declined the request");
    }
    if (answer.result.stop_reason === StopReason.MAX_TOKENS || answer.result.stop_reason === StopReason.LENGTH) {
      throw new Error("the model's answer was cut off");
    }
    const text = answer.result.generated_response || "";
    let value: any;
    try {
      value = JSON.parse(text.slice(text.indexOf("{"), text.lastIndexOf("}") + 1));
    } catch (error) {
      throw new Error("the model's answer was not JSON");
    }
    const metrics = answer.result.ai_model_usage_metrics;
    return {
      value: value,
      input_tokens: metrics?.input_tokens ?? metrics?.prompt_tokens ?? 0,
      output_tokens: metrics?.output_tokens ?? metrics?.completion_tokens ?? 0,
    };
  }
}
