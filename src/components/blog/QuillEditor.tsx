'use client';

import { useEffect, useRef } from 'react';
import Quill from 'quill';
import { blogUploadApi } from '@/lib/blog-api';

interface QuillEditorProps {
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
}

export default function QuillEditor({ value, onChange, placeholder }: QuillEditorProps) {
  const editorRef = useRef<HTMLDivElement>(null);
  const quillRef = useRef<Quill | null>(null);

  useEffect(() => {
    if (!editorRef.current || quillRef.current) return;

    const quill = new Quill(editorRef.current, {
      theme: 'snow',
      placeholder: placeholder || 'Escribe aquí...',
      modules: {
        toolbar: {
          container: [
            [{ header: [1, 2, 3, false] }],
            ['bold', 'italic', 'underline', 'strike'],
            [{ list: 'ordered' }, { list: 'bullet' }],
            ['link', 'image'],
            ['clean'],
          ],
          handlers: {
            image: function () {
              const input = document.createElement('input');
              input.setAttribute('type', 'file');
              input.setAttribute('accept', 'image/*');
              input.click();

              input.onchange = async () => {
                const file = input.files?.[0];
                if (!file) return;

                try {
                  const res = await blogUploadApi.uploadImage(file);
                  const url = res.data.url;
                  const range = quill.getSelection(true);
                  quill.insertEmbed(range.index, 'image', url);
                  quill.setSelection(range.index + 1);
                } catch (err) {
                  console.error('Error subiendo imagen:', err);
                  alert('Error al subir la imagen. Intenta de nuevo.');
                }
              };
            },
          },
        },
      },
    });

    quill.on('text-change', () => {
      onChange(quill.root.innerHTML);
    });

    quillRef.current = quill;

    // Set initial value
    if (value) {
      quill.root.innerHTML = value;
    }

    return () => {
      quill.off('text-change');
    };
  }, []);

  // Update value from props without reinitializing
  useEffect(() => {
    const quill = quillRef.current;
    if (quill && value !== quill.root.innerHTML) {
      const selection = quill.getSelection();
      quill.root.innerHTML = value;
      if (selection) {
        try {
          quill.setSelection(selection);
        } catch {
          // ignore
        }
      }
    }
  }, [value]);

  return (
    <div className="quill-editor-wrapper">
      <div ref={editorRef} className="min-h-[300px] rounded-lg bg-white" />
    </div>
  );
}
