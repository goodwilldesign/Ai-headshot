import { Sparkles, Star } from 'lucide-react';
import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import type { Preset } from '../types';

interface Template {
  id: string;
  name: string;
  description: string;
  preset: Preset;
  wardrobe: string;
  dress_color: string;
  pose: string;
  framing: string;
  is_recommended: boolean;
  category: string;
}

interface QuickStartTemplatesProps {
  onTemplateSelect: (template: Template) => void;
  disabled?: boolean;
}

export function QuickStartTemplates({ onTemplateSelect, disabled }: QuickStartTemplatesProps) {
  const [templates, setTemplates] = useState<Template[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTemplate, setSelectedTemplate] = useState<string | null>(null);

  useEffect(() => {
    loadTemplates();
  }, []);

  const loadTemplates = async () => {
    try {
      const { data, error } = await supabase
        .from('configuration_templates')
        .select('*')
        .eq('is_recommended', true)
        .order('sort_order');

      if (error) throw error;

      setTemplates(data || []);
    } catch (error) {
      console.error('Error loading templates:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleTemplateClick = (template: Template) => {
    setSelectedTemplate(template.id);
    onTemplateSelect(template);
  };

  if (loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <div key={i} className="h-32 bg-gray-100 rounded-xl animate-pulse" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-semibold text-gray-800">Quick Start Templates</h3>
          <p className="text-xs text-gray-500 mt-0.5">Choose a pre-configured style or customize below</p>
        </div>
        <Sparkles className="w-5 h-5 text-blue-500" />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {templates.map((template) => (
          <button
            key={template.id}
            onClick={() => handleTemplateClick(template)}
            disabled={disabled}
            className={`
              group relative p-4 rounded-xl border-2 transition-all duration-200 text-left
              ${selectedTemplate === template.id
                ? 'border-blue-500 bg-blue-50 shadow-md'
                : 'border-gray-200 bg-white hover:border-blue-300 hover:shadow-sm'
              }
              ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
            `}
          >
            <div className="flex items-start justify-between mb-2">
              <div className="flex-1">
                <h4 className="text-sm font-semibold text-gray-800 group-hover:text-blue-600 transition-colors">
                  {template.name}
                </h4>
                <p className="text-xs text-gray-500 mt-1 line-clamp-2">
                  {template.description}
                </p>
              </div>
              {selectedTemplate === template.id && (
                <Star className="w-4 h-4 text-blue-500 fill-blue-500 flex-shrink-0 ml-2" />
              )}
            </div>

            <div className="flex flex-wrap gap-1.5 mt-3">
              <span className="px-2 py-0.5 bg-gray-100 text-gray-700 rounded text-[10px] font-medium">
                {template.preset.replace(/_/g, ' ')}
              </span>
              <span className="px-2 py-0.5 bg-blue-100 text-blue-700 rounded text-[10px] font-medium">
                {template.wardrobe.replace(/_/g, ' ')}
              </span>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
