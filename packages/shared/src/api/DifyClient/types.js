// Enums
export const EventEnum = {
  MESSAGE: 'message',
  AGENT_MESSAGE: 'agent_message',
  AGENT_THOUGHT: 'agent_thought',
  MESSAGE_FILE: 'message_file',
  MESSAGE_END: 'message_end',
  TTS_MESSAGE: 'tts_message',
  TTS_MESSAGE_END: 'tts_message_end',
  MESSAGE_REPLACE: 'message_replace',
  ERROR: 'error',
  PING: 'ping',
  WORKFLOW_STARTED: 'workflow_started',
  WORKFLOW_FINISHED: 'workflow_finished',
  WORKFLOW_NODE_STARTED: 'node_started',
  WORKFLOW_NODE_FINISHED: 'node_finished'
};

// Types
export const IFileType = {
  DOCUMENT: 'document',
  IMAGE: 'image',
  AUDIO: 'audio',
  VIDEO: 'video',
  CUSTOM: 'custom'
};

// Message related types
export class MessageFileBelongsToEnum {
  static USER = 'user';
  static ASSISTANT = 'assistant';
}

// Event related types
export class IUsage {
  constructor(data = {}) {
    this.prompt_tokens = data.prompt_tokens || 0;
    this.prompt_unit_price = data.prompt_unit_price || '';
    this.prompt_price_unit = data.prompt_price_unit || '';
    this.prompt_price = data.prompt_price || '';
    this.completion_tokens = data.completion_tokens || 0;
    this.completion_unit_price = data.completion_unit_price || '';
    this.completion_price_unit = data.completion_price_unit || '';
    this.completion_price = data.completion_price || '';
    this.total_tokens = data.total_tokens || 0;
    this.total_price = data.total_price || '';
    this.currency = data.currency || '';
    this.latency = data.latency || 0;
  }
}

export class IRetrieverResource {
  constructor(data = {}) {
    this.id = data.id || '';
    this.message_id = data.message_id || '';
    this.position = data.position || 0;
    this.dataset_id = data.dataset_id || '';
    this.dataset_name = data.dataset_name || '';
    this.document_id = data.document_id || '';
    this.document_name = data.document_name || '';
    this.data_source_type = data.data_source_type || '';
    this.segment_id = data.segment_id || '';
    this.score = data.score || 0;
    this.hit_count = data.hit_count || 0;
    this.word_count = data.word_count || 0;
    this.segment_position = data.segment_position || 0;
    this.index_node_hash = data.index_node_hash || '';
    this.content = data.content || '';
    this.created_at = data.created_at || 0;
  }
}

// Base event class
export class IBaseEvent {
  constructor(data = {}) {
    this.event = data.event || '';
  }
}

// Specific event classes
export class IMessageEvent extends IBaseEvent {
  constructor(data = {}) {
    super(data);
    this.task_id = data.task_id || '';
    this.message_id = data.message_id || '';
    this.conversation_id = data.conversation_id || '';
    this.answer = data.answer || '';
    this.created_at = data.created_at || 0;
  }
}

export class IAgentMessageEvent extends IBaseEvent {
  constructor(data = {}) {
    super(data);
    this.task_id = data.task_id || '';
    this.message_id = data.message_id || '';
    this.conversation_id = data.conversation_id || '';
    this.answer = data.answer || '';
    this.created_at = data.created_at || 0;
  }
}

export class IAgentThoughtEvent extends IBaseEvent {
  constructor(data = {}) {
    super(data);
    this.id = data.id || '';
    this.task_id = data.task_id || '';
    this.message_id = data.message_id || '';
    this.position = data.position || 0;
    this.thought = data.thought || '';
    this.observation = data.observation || '';
    this.tool = data.tool || '';
    this.tool_input = data.tool_input || '';
    this.created_at = data.created_at || 0;
    this.message_files = data.message_files || [];
    this.file_id = data.file_id || '';
    this.conversation_id = data.conversation_id || '';
  }
}

export class IAgentThought {
  constructor(data = {}) {
    this.id = data.id || '';
    this.task_id = data.task_id || '';
    this.message_id = data.message_id || '';
    this.position = data.position || 0;
    this.thought = data.thought || '';
    this.observation = data.observation || '';
    this.tool = data.tool || '';
    this.tool_input = data.tool_input || '';
    this.created_at = data.created_at || 0;
    this.message_files = data.message_files || [];
    this.file_id = data.file_id || '';
    this.conversation_id = data.conversation_id || '';
  }
}

export class IMessageFileEvent extends IBaseEvent {
  constructor(data = {}) {
    super(data);
    this.id = data.id || '';
    this.type = data.type || '';
    this.belongs_to = data.belongs_to || '';
    this.url = data.url || '';
    this.conversation_id = data.conversation_id || '';
  }
}

export class IMessageEndEvent extends IBaseEvent {
  constructor(data = {}) {
    super(data);
    this.task_id = data.task_id || '';
    this.message_id = data.message_id || '';
    this.conversation_id = data.conversation_id || '';
    this.metadata = data.metadata || {};
    this.usage = new IUsage(data.usage || {});
    this.retriever_resources = (data.retriever_resources || []).map(item => new IRetrieverResource(item));
  }
}

export class ITTSMessageEvent extends IBaseEvent {
  constructor(data = {}) {
    super(data);
    this.task_id = data.task_id || '';
    this.message_id = data.message_id || '';
    this.audio = data.audio || '';
    this.created_at = data.created_at || 0;
  }
}

export class ITTSMessageEndEvent extends IBaseEvent {
  constructor(data = {}) {
    super(data);
    this.task_id = data.task_id || '';
    this.message_id = data.message_id || '';
    this.audio = data.audio || '';
    this.created_at = data.created_at || 0;
  }
}

export class IMessageReplaceEvent extends IBaseEvent {
  constructor(data = {}) {
    super(data);
    this.task_id = data.task_id || '';
    this.message_id = data.message_id || '';
    this.conversation_id = data.conversation_id || '';
    this.answer = data.answer || '';
    this.created_at = data.created_at || 0;
  }
}

export class IErrorEvent extends IBaseEvent {
  constructor(data = {}) {
    super(data);
    this.task_id = data.task_id || '';
    this.message_id = data.message_id || '';
    this.status = data.status || 0;
    this.code = data.code || '';
    this.message = data.message || '';
  }
}

export class IPingEvent extends IBaseEvent {
  constructor(data = {}) {
    super(data);
  }
}

export class IWorkflowStartedEvent extends IBaseEvent {
  constructor(data = {}) {
    super(data);
  }
}

export class IWorkflowFinishedEvent extends IBaseEvent {
  constructor(data = {}) {
    super(data);
  }
}

export class IWorkflowNodeStarted extends IBaseEvent {
  constructor(data = {}) {
    super(data);
  }
}

export class IWorkflowNodeFinished extends IBaseEvent {
  constructor(data = {}) {
    super(data);
  }
}