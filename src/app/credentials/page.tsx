'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import {
  Key,
  Plus,
  Search,
  ArrowLeft,
  Check,
  X,
  Loader2,
  Trash2,
  Edit2,
  ExternalLink,
  Shield,
  AlertCircle,
} from 'lucide-react';
import {
  CREDENTIAL_TYPES,
  CREDENTIAL_CATEGORIES,
  getCredentialType,
  isCoreCredential,
  type CredentialType,
} from '@/lib/credentials';
import AddCredentialModal from '@/components/credentials/AddCredentialModal';

interface SavedCredential {
  id: string;
  type: string;
  name: string;
  isConfigured: boolean;
  lastUpdated?: string;
}

export default function CredentialsPage() {
  const router = useRouter();
  const [savedCredentials, setSavedCredentials] = useState<SavedCredential[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedCredentialType, setSelectedCredentialType] = useState<CredentialType | null>(null);
  const [editingCredential, setEditingCredential] = useState<SavedCredential | null>(null);

  const fetchCredentials = useCallback(async () => {
    setLoading(true);
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      router.push('/');
      return;
    }

    // Fetch core credentials from user_credentials table
    const { data: creds } = await supabase
      .from('user_credentials')
      .select('*')
      .eq('user_id', user.id)
      .single();

    const credentials: SavedCredential[] = [];

    // Check OpenRouter
    if (creds?.openrouter_api_key) {
      credentials.push({
        id: 'openrouter',
        type: 'openrouter',
        name: 'OpenRouter',
        isConfigured: true,
        lastUpdated: creds.updated_at,
      });
    }

    // Check AssemblyAI
    if (creds?.assemblyai_api_key) {
      credentials.push({
        id: 'assemblyai',
        type: 'assemblyai',
        name: 'AssemblyAI',
        isConfigured: true,
        lastUpdated: creds.updated_at,
      });
    }

    setSavedCredentials(credentials);
    setLoading(false);
  }, [router]);

  useEffect(() => {
    fetchCredentials();
  }, [fetchCredentials]);

  const handleAddCredential = (type: CredentialType) => {
    setSelectedCredentialType(type);
    setEditingCredential(null);
    setIsModalOpen(true);
  };

  const handleEditCredential = (credential: SavedCredential) => {
    const type = getCredentialType(credential.type);
    if (type) {
      setSelectedCredentialType(type);
      setEditingCredential(credential);
      setIsModalOpen(true);
    }
  };

  const handleDeleteCredential = async (credential: SavedCredential) => {
    if (!confirm('Are you sure you want to delete this credential?')) return;

    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const type = getCredentialType(credential.type);
    if (type?.dbColumn) {
      await supabase
        .from('user_credentials')
        .update({ [type.dbColumn]: null, updated_at: new Date().toISOString() })
        .eq('user_id', user.id);
    }

    fetchCredentials();
  };

  const handleModalClose = () => {
    setIsModalOpen(false);
    setSelectedCredentialType(null);
    setEditingCredential(null);
  };

  const handleCredentialSaved = () => {
    handleModalClose();
    fetchCredentials();
  };

  // Filter credential types based on search and category
  const filteredTypes = CREDENTIAL_TYPES.filter((type) => {
    const matchesSearch =
      searchQuery === '' ||
      type.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      type.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = !selectedCategory || type.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  // Group by category for display
  const groupedTypes = CREDENTIAL_CATEGORIES.map((category) => ({
    ...category,
    types: filteredTypes.filter((t) => t.category === category.id),
  })).filter((group) => group.types.length > 0);

  return (
    <div className="min-h-screen bg-canvas-bg">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-canvas-surface border-b border-canvas-border">
        <div className="max-w-6xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button
                onClick={() => router.push('/')}
                className="p-2 rounded-lg hover:bg-canvas-elevated text-canvas-text-muted hover:text-canvas-text transition-colors"
              >
                <ArrowLeft size={20} />
              </button>
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-canvas-accent/20">
                  <Key size={24} className="text-canvas-accent" />
                </div>
                <div>
                  <h1 className="text-xl font-bold text-canvas-text">Credentials</h1>
                  <p className="text-sm text-canvas-text-muted">
                    Manage your API keys and service connections
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 py-8">
        {/* Info Banner */}
        <div className="mb-8 p-4 bg-canvas-accent/5 border border-canvas-accent/20 rounded-xl flex items-start gap-3">
          <Shield size={20} className="text-canvas-accent flex-shrink-0 mt-0.5" />
          <div>
            <h3 className="font-medium text-canvas-text text-sm">Secure Credential Storage</h3>
            <p className="text-xs text-canvas-text-muted mt-1">
              Your credentials are encrypted and stored securely in your account. They are only used
              to authenticate with the respective services and are never shared.
            </p>
          </div>
        </div>

        {/* Saved Credentials Section */}
        {savedCredentials.length > 0 && (
          <div className="mb-10">
            <h2 className="text-lg font-semibold text-canvas-text mb-4 flex items-center gap-2">
              <Check size={18} className="text-green-500" />
              Configured Credentials
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {savedCredentials.map((credential) => {
                const type = getCredentialType(credential.type);
                if (!type) return null;
                const Icon = type.icon;

                return (
                  <div
                    key={credential.id}
                    className="group p-4 bg-canvas-surface border border-canvas-border rounded-xl hover:border-canvas-accent/30 transition-all"
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <div
                          className="p-2 rounded-lg"
                          style={{ backgroundColor: `${type.color}20`, color: type.color }}
                        >
                          <Icon size={18} />
                        </div>
                        <div>
                          <h3 className="font-medium text-canvas-text">{type.name}</h3>
                          <div className="flex items-center gap-1 text-xs text-green-500">
                            <Check size={12} />
                            <span>Connected</span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={() => handleEditCredential(credential)}
                          className="p-1.5 rounded-lg hover:bg-canvas-elevated text-canvas-text-muted hover:text-canvas-text transition-colors"
                          title="Edit"
                        >
                          <Edit2 size={14} />
                        </button>
                        <button
                          onClick={() => handleDeleteCredential(credential)}
                          className="p-1.5 rounded-lg hover:bg-red-500/10 text-canvas-text-muted hover:text-red-400 transition-colors"
                          title="Delete"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                    <p className="text-xs text-canvas-text-muted line-clamp-2">
                      {type.description}
                    </p>
                    {credential.lastUpdated && (
                      <p className="text-[10px] text-canvas-text-muted mt-2">
                        Last updated: {new Date(credential.lastUpdated).toLocaleDateString()}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Add New Credentials Section */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-canvas-text flex items-center gap-2">
              <Plus size={18} className="text-canvas-accent" />
              Add New Credential
            </h2>
          </div>

          {/* Search and Filter */}
          <div className="flex flex-wrap gap-3 mb-6">
            <div className="relative flex-1 min-w-[200px] max-w-md">
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-canvas-text-muted"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search credentials..."
                className="w-full pl-9 pr-4 py-2.5 bg-canvas-surface border border-canvas-border rounded-xl text-sm text-canvas-text placeholder:text-canvas-text-muted focus:outline-none focus:border-canvas-accent/50 focus:ring-2 focus:ring-canvas-accent/20 transition-all"
              />
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setSelectedCategory(null)}
                className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  !selectedCategory
                    ? 'bg-canvas-accent text-white'
                    : 'bg-canvas-surface border border-canvas-border text-canvas-text-muted hover:text-canvas-text'
                }`}
              >
                All
              </button>
              {CREDENTIAL_CATEGORIES.map((category) => {
                const Icon = category.icon;
                return (
                  <button
                    key={category.id}
                    onClick={() => setSelectedCategory(category.id)}
                    className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2 ${
                      selectedCategory === category.id
                        ? 'bg-canvas-accent text-white'
                        : 'bg-canvas-surface border border-canvas-border text-canvas-text-muted hover:text-canvas-text'
                    }`}
                  >
                    <Icon size={14} />
                    {category.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Credential Types Grid */}
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 size={24} className="animate-spin text-canvas-accent" />
            </div>
          ) : groupedTypes.length === 0 ? (
            <div className="text-center py-12">
              <AlertCircle size={32} className="mx-auto text-canvas-text-muted mb-3" />
              <p className="text-canvas-text-muted">No credentials found matching your search.</p>
            </div>
          ) : (
            <div className="space-y-8">
              {groupedTypes.map((group) => (
                <div key={group.id}>
                  <h3 className="text-sm font-medium text-canvas-text-muted uppercase tracking-wider mb-3 flex items-center gap-2">
                    <group.icon size={14} />
                    {group.label}
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {group.types.map((type) => {
                      const Icon = type.icon;
                      const isConfigured = savedCredentials.some((c) => c.type === type.id);

                      return (
                        <button
                          key={type.id}
                          onClick={() => handleAddCredential(type)}
                          className="group text-left p-4 bg-canvas-surface border border-canvas-border rounded-xl hover:border-canvas-accent/40 hover:shadow-lg hover:shadow-canvas-accent/5 transition-all"
                        >
                          <div className="flex items-start justify-between mb-3">
                            <div
                              className="p-2.5 rounded-lg transition-transform group-hover:scale-110"
                              style={{ backgroundColor: `${type.color}20`, color: type.color }}
                            >
                              <Icon size={20} />
                            </div>
                            {isConfigured ? (
                              <div className="flex items-center gap-1 px-2 py-1 bg-green-500/10 rounded-full text-xs text-green-500">
                                <Check size={12} />
                                <span>Configured</span>
                              </div>
                            ) : (
                              <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                                <Plus size={18} className="text-canvas-accent" />
                              </div>
                            )}
                          </div>
                          <h3 className="font-semibold text-canvas-text mb-1">{type.name}</h3>
                          <p className="text-xs text-canvas-text-muted line-clamp-2">
                            {type.description}
                          </p>
                          {type.fields[0]?.helpUrl && (
                            <div className="mt-3 flex items-center gap-1 text-xs text-canvas-accent">
                              <ExternalLink size={12} />
                              <span>Get API Key</span>
                            </div>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Add/Edit Credential Modal */}
      {selectedCredentialType && (
        <AddCredentialModal
          isOpen={isModalOpen}
          onClose={handleModalClose}
          credentialType={selectedCredentialType}
          existingCredential={editingCredential}
          onSaved={handleCredentialSaved}
        />
      )}
    </div>
  );
}
