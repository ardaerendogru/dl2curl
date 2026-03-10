import { describe, it, expect } from 'vitest';
import { generateCurl, generateWget, generateAria2 } from '../popup/commands.js';

const mockDownload = {
  url: 'https://example.com/file.zip',
  filename: 'file.zip',
  method: 'GET',
  headers: [
    { name: 'Authorization', value: 'Bearer token123' },
    { name: 'User-Agent', value: 'TestAgent/1.0' }
  ],
  cookies: [{ name: 'session', value: 'abc123' }],
  referrer: 'https://example.com/'
};

const mockDownloadNoHeaders = {
  url: 'https://example.com/download',
  filename: 'download',
  method: 'GET',
  headers: [],
  cookies: [],
  referrer: ''
};

describe('generateCurl', () => {
  it('includes URL', () => {
    const cmd = generateCurl(mockDownload, false);
    expect(cmd).toContain("'https://example.com/file.zip'");
  });

  it('includes filename with -o flag', () => {
    const cmd = generateCurl(mockDownload, false);
    expect(cmd).toContain("-o 'file.zip'");
  });

  it('includes Authorization header', () => {
    const cmd = generateCurl(mockDownload, false);
    expect(cmd).toContain("'Authorization: Bearer token123'");
  });

  it('includes cookie with -b flag', () => {
    const cmd = generateCurl(mockDownload, false);
    expect(cmd).toContain("-b 'session=abc123'");
  });

  it('uses -O -J when no filename', () => {
    const cmd = generateCurl(mockDownloadNoHeaders, false);
    expect(cmd).toContain('-O -J');
  });

  it('includes -X for non-GET methods', () => {
    const postDownload = { ...mockDownload, method: 'POST' };
    const cmd = generateCurl(postDownload, false);
    expect(cmd).toContain('-X POST');
  });
});

describe('generateWget', () => {
  it('includes URL', () => {
    const cmd = generateWget(mockDownload, false);
    expect(cmd).toContain("'https://example.com/file.zip'");
  });

  it('includes content-disposition flag', () => {
    const cmd = generateWget(mockDownload, false);
    expect(cmd).toContain('wget --content-disposition');
  });

  it('includes Authorization header', () => {
    const cmd = generateWget(mockDownload, false);
    expect(cmd).toContain("'Authorization: Bearer token123'");
  });

  it('includes Cookie header', () => {
    const cmd = generateWget(mockDownload, false);
    expect(cmd).toContain("'Cookie: session=abc123'");
  });
});

describe('generateAria2', () => {
  it('includes URL', () => {
    const cmd = generateAria2(mockDownload, false);
    expect(cmd).toContain("'https://example.com/file.zip'");
  });

  it('includes connection flags', () => {
    const cmd = generateAria2(mockDownload, false);
    expect(cmd).toContain('-x 16 -s 16 --file-allocation=none');
  });

  it('includes Authorization header', () => {
    const cmd = generateAria2(mockDownload, false);
    expect(cmd).toContain("'Authorization: Bearer token123'");
  });

  it('includes filename with -o flag', () => {
    const cmd = generateAria2(mockDownload, false);
    expect(cmd).toContain("-o 'file.zip'");
  });
});

describe('shell escaping in commands', () => {
  it('escapes single quotes in URL', () => {
    const download = { ...mockDownload, url: "https://example.com/file's name.zip" };
    const cmd = generateCurl(download, false);
    expect(cmd).toContain("'https://example.com/file'\\''s name.zip'");
  });

  it('escapes single quotes in filename', () => {
    const download = { ...mockDownload, filename: "user's file.zip" };
    const cmd = generateCurl(download, false);
    expect(cmd).toContain("-o 'user'\\''s file.zip'");
  });
});
