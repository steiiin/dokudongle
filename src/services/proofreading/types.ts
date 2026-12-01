export type ProofreadingMode = 'app' | 'system'
export type ProofreadingAction = 'auto' | 'suggest'
export type ProofreadingKind = 'spelling' | 'grammar' | 'typography'

export interface ProofreadingIssue {
  start: number
  end: number
  original: string
  replacements: string[]
  ruleId: string
  message: string
  kind: ProofreadingKind
  action: ProofreadingAction
}

export interface ProofreadingSegment {
  start: number
  end: number
  text: string
  complete: boolean
  startsSentence: boolean
}

export interface ProofreadingPolicyContext {
  segmentComplete: boolean
  medicalWords?: ReadonlySet<string>
  userWords?: ReadonlySet<string>
  startsSentence?: boolean
  atSegmentStart?: boolean
  protocolFragment?: boolean
}

export interface ProofreadingRequest {
  sessionId: string
  revision: number
  generation: number
  segments: ProofreadingSegment[]
}

export interface ProofreadingResult extends ProofreadingRequest {
  issues: ProofreadingIssue[]
}

export interface ProofreadingEngine {
  initialize(): Promise<void>
  check(request: ProofreadingRequest): Promise<ProofreadingResult>
  dispose(): void
}

export interface EngineMatch {
  range: { start: number; end: number }
  rule_id: string
  message: string
  suggestions: { value: string }[]
  issue_type: string
  match_type: string
  category_id: string
  picky?: boolean
}
