import { Key, Mic, Bot, Cloud, Database, Zap } from 'lucide-react';

export interface CredentialField {
  key: string;
  label: string;
  type: 'text' | 'password' | 'url';
  placeholder: string;
  required: boolean;
  helpText?: string;
  helpUrl?: string;
}

export interface CredentialType {
  id: string;
  name: string;
  description: string;
  icon: typeof Key;
  color: string;
  category: 'ai' | 'media' | 'storage' | 'other';
  fields: CredentialField[];
  dbColumn?: string; // Maps to user_credentials table column
}

export const CREDENTIAL_TYPES: CredentialType[] = [
  {
    id: 'openrouter',
    name: 'OpenRouter',
    description: 'Access 100+ AI models including GPT-4, Claude, Llama, and more',
    icon: Bot,
    color: '#6366f1',
    category: 'ai',
    dbColumn: 'openrouter_api_key',
    fields: [
      {
        key: 'api_key',
        label: 'API Key',
        type: 'password',
        placeholder: 'sk-or-v1-...',
        required: true,
        helpText: 'Get your API key from OpenRouter',
        helpUrl: 'https://openrouter.ai/keys',
      },
    ],
  },
  {
    id: 'assemblyai',
    name: 'AssemblyAI',
    description: 'Transcribe audio and video with AI-powered speech recognition',
    icon: Mic,
    color: '#8b5cf6',
    category: 'media',
    dbColumn: 'assemblyai_api_key',
    fields: [
      {
        key: 'api_key',
        label: 'API Key',
        type: 'password',
        placeholder: 'Enter your AssemblyAI API key...',
        required: true,
        helpText: 'Free tier: 100 hours/month',
        helpUrl: 'https://www.assemblyai.com/dashboard/signup',
      },
    ],
  },
  {
    id: 'openai',
    name: 'OpenAI',
    description: 'Direct access to OpenAI GPT models and embeddings',
    icon: Zap,
    color: '#10b981',
    category: 'ai',
    fields: [
      {
        key: 'api_key',
        label: 'API Key',
        type: 'password',
        placeholder: 'sk-...',
        required: true,
        helpText: 'Get your API key from OpenAI',
        helpUrl: 'https://platform.openai.com/api-keys',
      },
    ],
  },
  {
    id: 'anthropic',
    name: 'Anthropic',
    description: 'Direct access to Claude models',
    icon: Bot,
    color: '#d97706',
    category: 'ai',
    fields: [
      {
        key: 'api_key',
        label: 'API Key',
        type: 'password',
        placeholder: 'sk-ant-...',
        required: true,
        helpText: 'Get your API key from Anthropic Console',
        helpUrl: 'https://console.anthropic.com/settings/keys',
      },
    ],
  },
  {
    id: 'supabase',
    name: 'Supabase',
    description: 'Connect to Supabase for database and storage',
    icon: Database,
    color: '#22c55e',
    category: 'storage',
    fields: [
      {
        key: 'url',
        label: 'Project URL',
        type: 'url',
        placeholder: 'https://xxxxx.supabase.co',
        required: true,
      },
      {
        key: 'anon_key',
        label: 'Anon Key',
        type: 'password',
        placeholder: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
        required: true,
        helpText: 'Found in Project Settings > API',
        helpUrl: 'https://supabase.com/dashboard',
      },
    ],
  },
  {
    id: 'aws_s3',
    name: 'AWS S3',
    description: 'Store and retrieve files from Amazon S3',
    icon: Cloud,
    color: '#f59e0b',
    category: 'storage',
    fields: [
      {
        key: 'access_key_id',
        label: 'Access Key ID',
        type: 'text',
        placeholder: 'AKIAIOSFODNN7EXAMPLE',
        required: true,
      },
      {
        key: 'secret_access_key',
        label: 'Secret Access Key',
        type: 'password',
        placeholder: 'wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY',
        required: true,
      },
      {
        key: 'region',
        label: 'Region',
        type: 'text',
        placeholder: 'us-east-1',
        required: true,
      },
    ],
  },
];

export const CREDENTIAL_CATEGORIES = [
  { id: 'ai', label: 'AI & Language Models', icon: Bot },
  { id: 'media', label: 'Media & Transcription', icon: Mic },
  { id: 'storage', label: 'Storage & Database', icon: Database },
  { id: 'other', label: 'Other', icon: Zap },
] as const;

export function getCredentialType(id: string): CredentialType | undefined {
  return CREDENTIAL_TYPES.find((type) => type.id === id);
}

export function getCredentialsByCategory(category: string): CredentialType[] {
  return CREDENTIAL_TYPES.filter((type) => type.category === category);
}

// Core credentials that are stored in user_credentials table
export const CORE_CREDENTIALS = ['openrouter', 'assemblyai'];

// Check if a credential type is a core credential
export function isCoreCredential(id: string): boolean {
  return CORE_CREDENTIALS.includes(id);
}
