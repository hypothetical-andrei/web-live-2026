# Deeper understanding — SPA and REST security

Optional follow-up reading for the current lecture:

- [OWASP Authorization](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html) — per-request checks, least privilege and relationships between users and resources.
- [OWASP Password Storage](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html) — choosing a maintained KDF and tuning its work cost.
- [NIST password guidance](https://pages.nist.gov/800-63-4/sp800-63b.html#passwordver) — length, compromised-password screening and support for password managers.
- [OWASP MFA](https://cheatsheetseries.owasp.org/cheatsheets/Multifactor_Authentication_Cheat_Sheet.html) — factors, enrollment, recovery and phishing considerations.
- [MDN CORS](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CORS) — browser response sharing, exact origins and preflight; compare with API authentication.
- [OWASP CSRF](https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html) and [XSS prevention](https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html) — different trust boundaries, including in SPAs.
- [OWASP Logging](https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html) — useful audit fields, sensitive data exclusions and protection of logs.
- [ZAP getting started](https://www.zaproxy.org/getting-started/) and [contexts](https://www.zaproxy.org/docs/desktop/start/features/contexts/) — proxy inspection and explicitly scoped testing.

- [OAuth 2.0 framework](https://www.rfc-editor.org/rfc/rfc6749.html), [PKCE](https://www.rfc-editor.org/rfc/rfc7636.html), and [OAuth security practice](https://datatracker.ietf.org/doc/html/rfc9700) — delegated API access and the modern public-client code flow. Read older grant descriptions in the light of the current security guidance.
- [OpenID Connect Core](https://openid.net/specs/openid-connect-core-1_0.html) — login identity, ID tokens and their distinction from API access tokens.
- [OTPAuth](https://github.com/hectorm/otpauth) and [RFC 6238](https://www.rfc-editor.org/rfc/rfc6238.html) — provisioning and time-based authenticator verification used in Example 04.
