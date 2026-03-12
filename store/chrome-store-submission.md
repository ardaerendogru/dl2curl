# Chrome Web Store Submission Guide

## Account Tab

1. Enter your contact email
2. Click verify
3. Check email and click verification link

---

## Privacy Practices Tab

### Single Purpose Description

```
dl2curl intercepts browser downloads and generates command-line commands (curl, wget, aria2c) that include the full HTTP headers, cookies, and authentication tokens needed to download the same file from a terminal.
```

---

### Permission Justifications

#### downloads

```
This permission is required to detect when a user initiates a file download. The extension pauses downloads temporarily so users can copy the command-line equivalent before the file downloads in the browser. It also enables the resume and cancel functionality for paused downloads. Without this permission, the extension cannot intercept downloads at all.
```

#### webRequest

```
This permission is required to capture the HTTP request headers (Authorization, User-Agent, Referer, Content-Type, etc.) that the browser sends with each download request. These headers are essential for generating working curl/wget/aria2c commands, especially for authenticated downloads from services like Dropbox, Google Drive, or private APIs. The headers are only captured for download URLs, not general browsing.
```

#### cookies

```
This permission is required to read cookies associated with the download URL. Many file downloads require authentication, and the cookies contain session tokens needed to authorize the download. By including cookies in the generated command-line commands, users can successfully download authenticated files from their terminal. Cookies are only read for URLs where a download is occurring.
```

#### storage

```
This permission is required to store the user's download history and extension settings locally on their device. The history allows users to access previously captured downloads and copy their commands later. Settings include user preferences like intercept mode (pause vs silent) and header inclusion options. All data remains on the user's device and is never transmitted externally.
```

#### Host Permission

```
Host permissions are required because downloads can originate from any website, and the extension must capture request headers from any domain to generate working command-line commands. Users download files from various sources (Dropbox, Google Drive, GitHub, private servers, etc.), and restricting to specific domains would make the extension unusable for most use cases. The extension only accesses request data for actual file downloads, not general browsing.
```

---

### Remote Code

Select: **No, I am not using Remote code**

---

### Data Usage

**Uncheck ALL of these** (the extension collects none):

- [ ] Personally identifiable information
- [ ] Health information
- [ ] Financial and payment information
- [ ] Authentication information
- [ ] Personal communications
- [ ] Location
- [ ] Web history
- [ ] User activity
- [ ] Website content

---

### Certifications

**Check ALL THREE:**

- [x] I do not sell or transfer user data to third parties, outside of the approved use cases
- [x] I do not use or transfer user data for purposes that are unrelated to my item's single purpose
- [x] I do not use or transfer user data to determine creditworthiness or for lending purposes

---

### Privacy Policy URL

```
https://github.com/ardaerendogru/dl2curl/blob/main/privacy-policy.md
```

---

## Store Listing Tab

### Name

```
dl2curl
```

### Short Description (132 chars max)

```
Intercept downloads and instantly generate curl, wget, and aria2c commands with full headers and cookies.
```

### Detailed Description

See `store/description.txt`

### Category

```
Developer Tools
```

### Screenshots

Upload from `screenshots/` folder:
1. 1-empty-state.png
2. 2-download-collapsed.png
3. 3-download-expanded.png

---

## Final Steps

1. Click **Save Draft**
2. Click **Submit for review**
3. Wait 24-48 hours for approval
