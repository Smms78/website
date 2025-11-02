'use client';

import dynamic from 'next/dynamic';
import { useMemo } from 'react';

// Dynamically import ReactQuill to avoid SSR issues
const ReactQuill = dynamic(() => import('react-quill'), { ssr: false });
import 'react-quill/dist/quill.snow.css';

interface RichTextEditorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
}

export default function RichTextEditor({ value, onChange, placeholder, className = '' }: RichTextEditorProps) {
  const modules = useMemo(() => ({
    toolbar: [
      [{ 'header': [1, 2, 3, false] }],
      ['bold', 'italic', 'underline', 'strike'],
      [{ 'list': 'ordered'}, { 'list': 'bullet' }],
      [{ 'color': [] }, { 'background': [] }],
      ['link', 'image'],
      ['blockquote', 'code-block'],
      [{ 'align': [] }],
      ['clean']
    ],
  }), []);

  const formats = [
    'header',
    'bold', 'italic', 'underline', 'strike',
    'list', 'bullet',
    'color', 'background',
    'link', 'image',
    'blockquote', 'code-block',
    'align'
  ];

  return (
    <div className={className}>
      <style jsx global>{`
        .ql-container {
          direction: rtl;
          text-align: right;
          font-size: 16px;
          min-height: 200px;
        }
        .ql-editor {
          direction: rtl;
          text-align: right;
          min-height: 200px;
        }
        .ql-toolbar {
          direction: rtl;
          text-align: right;
        }
        .ql-snow .ql-tooltip {
          direction: rtl;
        }
        .ql-snow .ql-picker-label {
          direction: rtl;
        }
        .ql-snow .ql-stroke {
          stroke: currentColor;
        }
        .ql-snow .ql-fill {
          fill: currentColor;
        }
      `}</style>
      <ReactQuill
        theme="snow"
        value={value}
        onChange={onChange}
        modules={modules}
        formats={formats}
        placeholder={placeholder}
        className="rich-editor"
      />
    </div>
  );
}

