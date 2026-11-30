'use client';

import React from 'react';
import MarkdownRenderer from '@/components/MarkdownRenderer';

interface ArticleBodyClientProps {
  content: string;
}

export default function ArticleBodyClient({ content }: ArticleBodyClientProps) {
  return (
    <MarkdownRenderer content={content} style={{ fontSize: '1.08rem', lineHeight: '1.8' }} />
  );
}
