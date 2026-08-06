# Grace Before Hustle V8.0.0

## Grace AI Core & Workspace Foundation

This release begins the V8 product architecture: one Grace Before Hustle account and one Grace AI foundation, organized into separate optional workspaces.

### Grace AI Core

- Streaming OpenAI Responses API output
- Separate conversation threads with rename, delete, and new-chat controls
- Responses API continuation using `previous_response_id`
- Local conversation history migration from the earlier Grace AI page
- User-controlled app context sharing
- User-approved Grace Memory with add and delete controls
- Saved Grace AI responses
- Workspace-specific prompts and safeguards
- Stop-response control and clearer connection errors
- Server-side API key, request validation, rate limiting, retries, and timeouts

### Workspaces

- Grace Life OS
- Creator Studio
- Property & Business HQ
- Grace Voice

Creator Studio is the next major feature build. Property & Business HQ and Grace Voice now have clear foundations without crowding the everyday dashboard.

### Important

Conversation history, Grace Memory, and saved responses are still stored locally on the current device. Accounts and cloud syncing will be added in a later release.

## Install

1. Extract the ZIP.
2. Double-click `INSTALL-INTO-GITHUB-V8.0.0.bat`.
3. Open GitHub Desktop.
4. Commit: `Grace Before Hustle V8.0.0 Grace AI core`
5. Push origin.
6. Wait for Vercel to show Ready.

## OpenAI setup

Keep the key server-side only:

```env
OPENAI_API_KEY=your_key_here
OPENAI_MODEL=gpt-5.5
```

Add the same variables in Vercel Project Settings → Environment Variables. Never place the real key in `.env.example`, browser code, or GitHub.
