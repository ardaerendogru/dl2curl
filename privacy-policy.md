# Privacy Policy — dl2curl

**Last updated:** 2026-03-10

## What data this extension collects

This extension captures HTTP request headers, cookies, and URLs **only** when
your browser initiates a file download. This data is used solely to generate
curl, wget, and aria2c commands.

## Where data is stored

All captured data is stored **locally on your device** using Chrome's
`chrome.storage.local` API. No data is ever transmitted to any external server,
third party, or analytics service.

## What data is NOT collected

- No browsing history
- No personal information
- No analytics or telemetry
- No data leaves your computer

## Permissions explained

| Permission    | Why it's needed                                           |
|---------------|-----------------------------------------------------------|
| `downloads`   | Detect when a download starts, pause/resume/cancel it     |
| `webRequest`  | Capture HTTP headers sent with the download request       |
| `cookies`     | Read cookies for the download URL to include in commands  |
| `storage`     | Save captured downloads and settings locally              |
| `<all_urls>`  | Monitor requests to any site (needed to capture headers)  |

## Data retention

Captured downloads are kept until you manually clear them or they exceed the
100-entry rolling limit, at which point the oldest entries are automatically
removed.

## Contact

If you have questions, open an issue at:
https://github.com/ardaerendogru/download-to-curl/issues

## Changes

This policy may be updated. Changes will be noted in the extension's changelog.