'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import {
  X,
  Eye,
  EyeOff,
  Save,
  Loader2,
  CheckCircle,
  ExternalLink,
  AlertCircle,
  TestTube,
} from 'lucide-react';
import { type CredentialType, isCoreCredential } from '@/lib/credentials';

interface SavedCredential {
  id: string;
  type: string;
  name: string;
  isConfigured: boolean;
}

interface AddCredentialModalProps {
  isOpen: boolean;
  onClose: () => void;
  credentialType: CredentialType;
  existingCredential?: SavedCredential | null;
  onSaved: () => void;
}

export default function AddCredentialModal({
  isOpen,
  onClose,
  credentialType,
  existingCredential,
  onSaved,
}: AddCredentialModalProps) {
  const [formData, setFormData] = useState<Record<string, string>>({});
  const [showFields, setShowFields] = useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<{ success: boolean; message: string } | null>(null);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Reset form when modal opens or credential type changes
  useEffect(() => {
    if (isOpen) {
      setFormData({});
      setShowFields({});
      setSaved(false);
      setError(null);
      setTestResult(null);

      // If editing, load existing value
      if (existingCredential && isCoreCredential(credentialType.id)) {
        loadExistingCredential();
      }
    }
  }, [isOpen, credentialType.id, existingCredential]);

  const loadExistingCredential = async () => {
    setLoading(true);
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (user && credentialType.dbColumn) {
      const { data } = await supabase
        .from('user_credentials')
        .select(credentialType.dbColumn)
        .eq('user_id', user.id)
        .single();

      if (data && data[credentialType.dbColumn]) {
        setFormData({ api_key: data[credentialType.dbColumn] });
      }
    }
    setLoading(false);
  };

  const handleInputChange = (key: string, value: string) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
    setError(null);
    setTestResult(null);
  };

  const toggleShowField = (key: string) => {
    setShowFields((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const testCredential = async () => {
    setTesting(true);
    setTestResult(null);
    setError(null);

    try {
      const response = await fetch('/api/credentials/test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: credentialType.id,
          credentials: formData,
        }),
      });

      const result = await response.json();

      if (response.ok) {
        setTestResult({ success: true, message: result.message || 'Connection successful!' });
      } else {
        setTestResult({ success: false, message: result.error || 'Connection failed' });
      }
    } catch {
      setTestResult({ success: false, message: 'Failed to test connection' });
    } finally {
      setTesting(false);
    }
  };

  const handleSave = async () => {
    // Validate required fields
    for (const field of credentialType.fields) {
      if (field.required && !formData[field.key]?.trim()) {
        setError(`${field.label} is required`);
        return;
      }
    }

    setSaving(true);
    setError(null);

    try {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) {
        setError('Not authenticated');
        setSaving(false);
        return;
      }

      // For core credentials, save directly to user_credentials table
      if (isCoreCredential(credentialType.id) && credentialType.dbColumn) {
        const { error: updateError } = await supabase
          .from('user_credentials')
          .upsert({
            user_id: user.id,
            [credentialType.dbColumn]: formData.api_key || null,
            updated_at: new Date().toISOString(),
          });

        if (updateError) {
          setError(updateError.message);
          setSaving(false);
          return;
        }
      } else {
        // For other credentials, use the API
        const response = await fetch('/api/credentials', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            type: credentialType.id,
            credentials: formData,
          }),
        });

        if (!response.ok) {
          const result = await response.json();
          setError(result.error || 'Failed to save credentials');
          setSaving(false);
          return;
        }
      }

      setSaved(true);
      setTimeout(() => {
        onSaved();
      }, 1000);
    } catch {
      setError('Failed to save credentials');
    } finally {
      setSaving(false);
    }
  };

  if (!isOpen) return null;

  const Icon = credentialType.icon;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div
        className="bg-canvas-surface border border-canvas-border rounded-2xl w-full max-w-lg max-h-[90vh] overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-canvas-border">
          <div className="flex items-center gap-3">
            <div
              className="p-2.5 rounded-xl"
              style={{ backgroundColor: `${credentialType.color}20`, color: credentialType.color }}
            >
              <Icon size={24} />
            </div>
            <div>
              <h2 className="text-lg font-bold text-canvas-text">
                {existingCredential ? 'Edit' : 'Add'} {credentialType.name}
              </h2>
              <p className="text-sm text-canvas-text-muted">
                {existingCredential ? 'Update your credentials' : 'Configure your API credentials'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-canvas-elevated text-canvas-text-muted hover:text-canvas-text transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-5 overflow-y-auto max-h-[calc(90vh-200px)]">
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 size={24} className="animate-spin text-canvas-accent" />
            </div>
          ) : (
            <>
              {/* Error */}
              {error && (
                <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-sm flex items-center gap-2">
                  <AlertCircle size={16} />
                  {error}
                </div>
              )}

              {/* Success */}
              {saved && (
                <div className="p-3 bg-green-500/10 border border-green-500/20 rounded-xl text-green-400 text-sm flex items-center gap-2">
                  <CheckCircle size={16} />
                  Credentials saved successfully!
                </div>
              )}

              {/* Test Result */}
              {testResult && (
                <div
                  className={`p-3 rounded-xl text-sm flex items-center gap-2 ${
                    testResult.success
                      ? 'bg-green-500/10 border border-green-500/20 text-green-400'
                      : 'bg-red-500/10 border border-red-500/20 text-red-400'
                  }`}
                >
                  {testResult.success ? <CheckCircle size={16} /> : <AlertCircle size={16} />}
                  {testResult.message}
                </div>
              )}

              {/* Description */}
              <div className="p-4 bg-canvas-bg rounded-xl border border-canvas-border">
                <p className="text-sm text-canvas-text-muted">{credentialType.description}</p>
              </div>

              {/* Fields */}
              {credentialType.fields.map((field) => (
                <div key={field.key}>
                  <label className="block text-sm font-medium text-canvas-text mb-2">
                    {field.label}
                    {field.required && <span className="text-red-400 ml-1">*</span>}
                  </label>
                  <div className="relative">
                    <input
                      type={
                        field.type === 'password' && !showFields[field.key] ? 'password' : 'text'
                      }
                      value={formData[field.key] || ''}
                      onChange={(e) => handleInputChange(field.key, e.target.value)}
                      placeholder={field.placeholder}
                      className="w-full px-4 py-3 pr-12 bg-canvas-bg border border-canvas-border rounded-xl text-canvas-text placeholder:text-canvas-text-muted focus:outline-none focus:border-canvas-accent/50 focus:ring-2 focus:ring-canvas-accent/20 transition-all font-mono text-sm"
                    />
                    {field.type === 'password' && (
                      <button
                        type="button"
                        onClick={() => toggleShowField(field.key)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-canvas-text-muted hover:text-canvas-text transition-colors"
                      >
                        {showFields[field.key] ? <EyeOff size={18} /> : <Eye size={18} />}
                      </button>
                    )}
                  </div>
                  {field.helpText && (
                    <p className="text-xs text-canvas-text-muted mt-2 flex items-center gap-1">
                      {field.helpText}
                      {field.helpUrl && (
                        <a
                          href={field.helpUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-canvas-accent hover:underline inline-flex items-center gap-0.5 ml-1"
                        >
                          Get one here
                          <ExternalLink size={10} />
                        </a>
                      )}
                    </p>
                  )}
                </div>
              ))}
            </>
          )}
        </div>

        {/* Footer */}
        <div className="flex gap-3 p-6 border-t border-canvas-border bg-canvas-surface">
          <button
            onClick={onClose}
            className="px-4 py-2.5 bg-canvas-elevated text-canvas-text border border-canvas-border rounded-xl hover:bg-canvas-bg transition-colors text-sm font-medium"
          >
            Cancel
          </button>
          <button
            onClick={testCredential}
            disabled={testing || saving || loading || !formData[credentialType.fields[0]?.key]}
            className="px-4 py-2.5 bg-canvas-elevated text-canvas-text border border-canvas-border rounded-xl hover:bg-canvas-bg transition-colors text-sm font-medium disabled:opacity-50 flex items-center gap-2"
          >
            {testing ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              <TestTube size={16} />
            )}
            Test Connection
          </button>
          <button
            onClick={handleSave}
            disabled={saving || loading}
            className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 text-white rounded-xl font-medium disabled:opacity-50 transition-colors"
            style={{ backgroundColor: credentialType.color }}
          >
            {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
            {existingCredential ? 'Update' : 'Save'} Credentials
          </button>
        </div>
      </div>
    </div>
  );
}
