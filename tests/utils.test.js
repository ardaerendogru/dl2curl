import { describe, it, expect } from 'vitest';
import { shellEsc, formatSize, escHtml, escAttr } from '../popup/utils.js';

describe('shellEsc', () => {
  it('escapes single quotes', () => {
    expect(shellEsc("hello'world")).toBe("hello'\\''world");
  });

  it('handles multiple single quotes', () => {
    expect(shellEsc("it's a test's")).toBe("it'\\''s a test'\\''s");
  });

  it('returns unchanged string without quotes', () => {
    expect(shellEsc('normal text')).toBe('normal text');
  });

  it('handles empty string', () => {
    expect(shellEsc('')).toBe('');
  });
});

describe('formatSize', () => {
  it('formats bytes', () => {
    expect(formatSize(500)).toBe('500 B');
  });

  it('formats kilobytes', () => {
    expect(formatSize(1024)).toBe('1.0 KB');
    expect(formatSize(5120)).toBe('5.0 KB');
  });

  it('formats megabytes', () => {
    expect(formatSize(1048576)).toBe('1.0 MB');
    expect(formatSize(5242880)).toBe('5.0 MB');
  });

  it('formats gigabytes', () => {
    expect(formatSize(1073741824)).toBe('1.00 GB');
    expect(formatSize(5368709120)).toBe('5.00 GB');
  });
});

describe('escHtml', () => {
  it('escapes ampersand', () => {
    expect(escHtml('a & b')).toBe('a &amp; b');
  });

  it('escapes less than', () => {
    expect(escHtml('a < b')).toBe('a &lt; b');
  });

  it('escapes greater than', () => {
    expect(escHtml('a > b')).toBe('a &gt; b');
  });

  it('escapes quotes', () => {
    expect(escHtml('say "hello"')).toBe('say &quot;hello&quot;');
  });

  it('handles empty string', () => {
    expect(escHtml('')).toBe('');
  });

  it('handles null', () => {
    expect(escHtml(null)).toBe('');
  });
});

describe('escAttr', () => {
  it('escapes ampersand', () => {
    expect(escAttr('a & b')).toBe('a &amp; b');
  });

  it('escapes quotes', () => {
    expect(escAttr('say "hello"')).toBe('say &quot;hello&quot;');
  });

  it('escapes angle brackets', () => {
    expect(escAttr('<script>')).toBe('&lt;script&gt;');
  });
});
