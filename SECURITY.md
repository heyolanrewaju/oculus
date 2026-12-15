# Security Policy

## Supported versions

Oculus is pre-1.0 software. Only the latest code on the `main` branch receives security fixes.

## Reporting a vulnerability

Please report security issues privately through GitHub's private vulnerability reporting on this repository: open the **Security** tab of [heyolanrewaju/oculus](https://github.com/heyolanrewaju/oculus) and choose **Report a vulnerability**.

Do not open a public issue, discussion, or pull request for a vulnerability. If private reporting is not available to you, open a minimal public issue asking a maintainer to enable a private channel, and do not include any vulnerability details in that issue.

Helpful reports include:

- The affected component or bot flow.
- Steps to reproduce and the impact you believe it has.
- Any suggested fix, if you have one.

Please do not include live credentials, bot tokens, database URLs, or personal chat data in your report.

## Scope

Security issues of interest include:

- Exposure or misuse of bot tokens, API keys, or database credentials.
- Authorization flaws that let one Telegram user read or modify another user's alerts, trackers, chains, or settings.
- Injection through token names, symbols, or other external metadata rendered in bot messages.
- Vulnerabilities in dependencies that are reachable through the bot.

General bugs and feature requests belong in [GitHub Issues](https://github.com/heyolanrewaju/oculus/issues).

## Handling secrets

`.env` and `dev.db` are gitignored and must never be committed. If you believe a credential has been committed or leaked, rotate it immediately with the provider, then report the exposure privately.
