// Custom TipTap JSON to HTML/Text converter for server-side use

export interface TipTapDocument {
  type: string;
  content?: any[];
}

export class TipTapService {
  /**
   * Convert TipTap JSON to HTML
   */
  static jsonToHTML(json: TipTapDocument | string): string {
    try {
      // Parse JSON if it's a string
      const document = typeof json === 'string' ? JSON.parse(json) : json;
      
      // Convert TipTap JSON to HTML using custom converter
      const html = this.convertNodeToHTML(document);
      
      return html;
    } catch (error) {
      console.error('Error converting TipTap JSON to HTML:', error);
      // Fallback: return the original content as plain text
      return typeof json === 'string' ? json : JSON.stringify(json);
    }
  }

  /**
   * Convert TipTap JSON to plain text
   */
  static jsonToText(json: TipTapDocument | string): string {
    try {
      // Parse JSON if it's a string
      const document = typeof json === 'string' ? JSON.parse(json) : json;
      
      // Convert TipTap JSON to plain text using custom converter
      const text = this.convertNodeToText(document);
      
      return text;
    } catch (error) {
      console.error('Error converting TipTap JSON to text:', error);
      // Fallback: return the original content as plain text
      return typeof json === 'string' ? json : JSON.stringify(json);
    }
  }

  /**
   * Convert a TipTap node to HTML
   */
  private static convertNodeToHTML(node: any): string {
    if (!node || typeof node !== 'object') {
      return '';
    }

    const { type, content, text, marks } = node;

    // Handle text nodes
    if (type === 'text') {
      let textContent = text || '';
      
      // Apply marks (formatting)
      if (marks && Array.isArray(marks)) {
        for (const mark of marks) {
          switch (mark.type) {
            case 'bold':
              textContent = `<strong>${textContent}</strong>`;
              break;
            case 'italic':
              textContent = `<em>${textContent}</em>`;
              break;
            case 'underline':
              textContent = `<u>${textContent}</u>`;
              break;
            case 'strike':
              textContent = `<s>${textContent}</s>`;
              break;
            case 'code':
              textContent = `<code>${textContent}</code>`;
              break;
          }
        }
      }
      
      return textContent;
    }

    // Handle container nodes
    if (content && Array.isArray(content)) {
      const childrenHTML = content.map(child => this.convertNodeToHTML(child)).join('');
      
      switch (type) {
        case 'doc':
          return childrenHTML;
        case 'paragraph':
          return `<p>${childrenHTML}</p>`;
        case 'heading':
          const level = node.attrs?.level || 1;
          return `<h${level}>${childrenHTML}</h${level}>`;
        case 'bulletList':
          return `<ul>${childrenHTML}</ul>`;
        case 'orderedList':
          return `<ol>${childrenHTML}</ol>`;
        case 'listItem':
          return `<li>${childrenHTML}</li>`;
        case 'blockquote':
          return `<blockquote>${childrenHTML}</blockquote>`;
        case 'codeBlock':
          return `<pre><code>${childrenHTML}</code></pre>`;
        case 'hardBreak':
          return '<br>';
        default:
          return childrenHTML;
      }
    }

    return '';
  }

  /**
   * Convert a TipTap node to plain text
   */
  private static convertNodeToText(node: any): string {
    if (!node || typeof node !== 'object') {
      return '';
    }

    const { type, content, text } = node;

    // Handle text nodes
    if (type === 'text') {
      return text || '';
    }

    // Handle container nodes
    if (content && Array.isArray(content)) {
      const childrenText = content.map(child => this.convertNodeToText(child)).join('');
      
      switch (type) {
        case 'doc':
          return childrenText;
        case 'paragraph':
          return childrenText + '\n\n';
        case 'heading':
          return childrenText + '\n\n';
        case 'bulletList':
        case 'orderedList':
          return childrenText;
        case 'listItem':
          return '• ' + childrenText + '\n';
        case 'blockquote':
          return '> ' + childrenText + '\n\n';
        case 'codeBlock':
          return childrenText + '\n\n';
        case 'hardBreak':
          return '\n';
        default:
          return childrenText;
      }
    }

    return '';
  }

  /**
   * Check if content is TipTap JSON format
   */
  static isTipTapJSON(content: any): boolean {
    if (typeof content === 'string') {
      try {
        const parsed = JSON.parse(content);
        return parsed && typeof parsed === 'object' && parsed.type === 'doc';
      } catch {
        return false;
      }
    }
    return content && typeof content === 'object' && content.type === 'doc';
  }

  /**
   * Safely convert content to HTML, handling both TipTap JSON and plain text
   */
  static toHTML(content: any): string {
    if (this.isTipTapJSON(content)) {
      return this.jsonToHTML(content);
    }
    // If it's plain text, wrap in paragraph tags
    return `<p>${String(content).replace(/\n/g, '<br>')}</p>`;
  }

  /**
   * Safely convert content to plain text, handling both TipTap JSON and plain text
   */
  static toText(content: any): string {
    if (this.isTipTapJSON(content)) {
      return this.jsonToText(content);
    }
    // If it's plain text, return as-is
    return String(content);
  }
}
