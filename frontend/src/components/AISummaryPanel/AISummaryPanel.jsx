/* AISummaryPanel Component — Chat-style AI investigation summary */
import { HiOutlineSparkles } from 'react-icons/hi2';
import './AISummaryPanel.css';

/**
 * Simple markdown-like renderer for the AI summary content.
 * Handles ##, ###, **bold**, `code`, numbered lists, and bullet lists.
 */
function renderContent(content) {
  const lines = content.split('\n');
  const elements = [];
  let listItems = [];
  let listType = null;

  const flushList = () => {
    if (listItems.length > 0) {
      const Tag = listType === 'ol' ? 'ol' : 'ul';
      elements.push(<Tag key={`list-${elements.length}`}>{listItems}</Tag>);
      listItems = [];
      listType = null;
    }
  };

  lines.forEach((line, i) => {
    const trimmed = line.trim();

    // Heading ##
    if (trimmed.startsWith('### ')) {
      flushList();
      elements.push(<h3 key={i}>{formatInline(trimmed.slice(4))}</h3>);
    } else if (trimmed.startsWith('## ')) {
      flushList();
      elements.push(<h2 key={i}>{formatInline(trimmed.slice(3))}</h2>);
    }
    // Numbered list
    else if (/^\d+\.\s/.test(trimmed)) {
      if (listType !== 'ol') { flushList(); listType = 'ol'; }
      listItems.push(<li key={i}>{formatInline(trimmed.replace(/^\d+\.\s/, ''))}</li>);
    }
    // Bullet list
    else if (trimmed.startsWith('- ')) {
      if (listType !== 'ul') { flushList(); listType = 'ul'; }
      listItems.push(<li key={i}>{formatInline(trimmed.slice(2))}</li>);
    }
    // Blank line
    else if (!trimmed) {
      flushList();
    }
    // Regular paragraph
    else {
      flushList();
      elements.push(<p key={i}>{formatInline(trimmed)}</p>);
    }
  });

  flushList();
  return elements;
}

/** Format inline markdown: **bold** and `code` */
function formatInline(text) {
  const parts = [];
  const regex = /(\*\*(.+?)\*\*|`(.+?)`)/g;
  let lastIndex = 0;
  let match;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index));
    }
    if (match[2]) {
      parts.push(<strong key={match.index}>{match[2]}</strong>);
    } else if (match[3]) {
      parts.push(<code key={match.index}>{match[3]}</code>);
    }
    lastIndex = regex.lastIndex;
  }

  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }

  return parts.length > 0 ? parts : text;
}

export default function AISummaryPanel({ messages = [] }) {
  return (
    <div className="ai-summary-panel">
      <div className="ai-summary-header">
        <div className="ai-summary-avatar">
          <HiOutlineSparkles />
        </div>
        <div className="ai-summary-header-text">
          <h3>AI Investigation Summary</h3>
          <span>Powered by AI Log Hunter</span>
        </div>
      </div>
      <div className="ai-summary-messages">
        {messages.map((msg, index) => (
          <div
            key={index}
            className="ai-summary-message"
            style={{ animationDelay: `${index * 0.15}s` }}
          >
            <div className="ai-summary-message-content">
              {renderContent(msg.content)}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
