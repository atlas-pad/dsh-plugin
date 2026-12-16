export interface AtlasSkillDefinition {
  name: string;
  description: string;
  whenToUse?: string;
  content: string;
  path: string;
  source: string;
  provider: string;
  invocation: {
    modelInvocable: boolean;
    userInvocable: boolean;
  };
}

export interface DshSkillContext {
  skills?: {
    register?: (skill: AtlasSkillDefinition) => (() => void) | void;
  };
  logger?: {
    warn?: (message: string) => void;
  };
}

export interface DshAtlasPluginConfig {
  skillPath?: string;
}

export const name: string;
export const inject: readonly string[];

export function apply(
  ctx: DshSkillContext,
  config?: DshAtlasPluginConfig,
): (() => void) | void;
